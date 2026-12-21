// Kotodama RPG: datos de encargos (misiones secundarias), mazmorras opcionales y equipo.
// Pedido de Mario 2026-12-20: encargos (llevar cosas, buscar, vencer malos opcionales en mazmorras)
// con recompensas que ayudan a mejorar, y equipo simple: 3 armas y 3 armaduras por héroe que se
// consiguen en tiendas o mazmorras según avanza la historia, más el arma definitiva de su clase.
// Las clases y poderes viven en rpg-clases.js (window.KRPGX); aquí solo se leen si existen.
(function () {
  // ------------------------------------------------------------------ lugares (ids comunes con el mapa)
  // ch = índice del capítulo de rpg-historia.js en que se llega al lugar
  const LUGARES = {
    hoshimura: { n: 'Hoshimura', kan: '灯', ch: 0, c: '#e8a23a' },
    bosque: { n: 'Bosque de cedros', kan: '杉', ch: 1, c: '#5a8a4a' },
    kurama: { n: 'Monte Kurama', kan: '鞍', ch: 2, c: '#3a5a6a' },
    rio: { n: 'Río Kamo', kan: '川', ch: 3, c: '#3a8ac8' },
    inari: { n: 'Fushimi Inari', kan: '稲', ch: 4, c: '#e0482a' },
    gion: { n: 'Gion, Kioto', kan: '祇', ch: 5, c: '#c84a7a' },
    asakusa: { n: 'Asakusa', kan: '浅', ch: 6, c: '#c8302a' },
    ryugu: { n: 'Ryūgū-jō', kan: '竜', ch: 7, c: '#1f8fd8' },
    zojoji: { n: 'Zōjō-ji', kan: '増', ch: 8, c: '#9ab0d8' },
    aokigahara: { n: 'Bosque de Aokigahara', kan: '樹', ch: 9, c: '#3a6a3a' },
    fuji: { n: 'Monte Fuji', kan: '富', ch: 10, c: '#8a9ad8' },
    izumo: { n: 'Izumo', kan: '雲', ch: 11, c: '#6a3a8a' }
  };

  // ------------------------------------------------------------------ clase de cada héroe
  // Copia de respaldo de rpg-clases.js por si ese archivo no está cargado.
  const CLASE = { kaito: 'espada', zumian: 'guardian', ino: 'lanza', tengu: 'monje', kappa: 'sanador', kodama: 'sanador', kitsune: 'mago', geisha: 'danza', neko: 'ninja', raijin: 'trueno', ryu: 'invocador', komaa: 'guardian', komaun: 'guardian', fenix: 'sacerdote' };
  const ARMA_DEF = { espada: 'Kusanagi, la Espada del Cielo', guardian: 'Mawashi de Diamante', lanza: 'Tonbokiri, la lanza que corta libélulas', monje: 'Shakujō de las Nubes', sanador: 'Cuenco del Río Eterno', mago: 'Joya de las Nueve Colas', danza: 'Abanicos de Cerezo Eterno', ninja: 'Kunai de Luna Nueva', trueno: 'Taiko del Rey Trueno', invocador: 'Perla Ryūgū', sacerdote: 'Pluma del Sol' };
  // icono de pixel de cada arma y armadura: forma (k) por héroe
  // st: estadística que sube el arma (atk físico o mag mágico)
  const FORMA = {
    kaito: { w: 'katana', a: 'do', st: 'atk' }, zumian: { w: 'puno', a: 'mawashi', st: 'atk' }, ino: { w: 'yari', a: 'peto', st: 'atk' },
    tengu: { w: 'shakujo', a: 'tunica', st: 'atk' }, kappa: { w: 'cuenco', a: 'caparazon', st: 'mag' }, kodama: { w: 'rama', a: 'hojas', st: 'mag' },
    kitsune: { w: 'varita', a: 'kimono', st: 'mag' }, geisha: { w: 'abanico', a: 'kimono', st: 'mag' }, neko: { w: 'kunai', a: 'sombra', st: 'atk' },
    raijin: { w: 'taiko', a: 'tunica', st: 'mag' }, ryu: { w: 'perla', a: 'escamas', st: 'mag' }, komaa: { w: 'zarpa', a: 'melena', st: 'atk' },
    komaun: { w: 'escudo', a: 'melena', st: 'atk' }, fenix: { w: 'pluma', a: 'plumaje', st: 'mag' }
  };
  // nombres: [arma 1, arma 2, arma 3], [armadura 1, 2, 3]
  const NOMBRES = {
    kaito: [['Katana de Hoshimura', 'Katana de acero azul', 'Katana del Viento de Kurama'], ['Dō de cuero lacado', 'Armadura roja de Asakusa', 'Ōyoroi del Dragón Rojo']],
    zumian: [['Vendas de algodón', 'Guanteletes de roble', 'Puños de Roca del Fuji'], ['Mawashi azul', 'Mawashi de seda', 'Keshō-mawashi dorado']],
    ino: [['Yari de bambú', 'Yari de hierro', 'Lanza Colmillo de Jabalí'], ['Peto de cuero', 'Coraza de escamas', 'Armadura del Guardián del Monte']],
    tengu: [['Shakujō de roble', 'Shakujō de hierro', 'Shakujō de los Cuervos'], ['Ropa de yamabushi', 'Capa de plumas negras', 'Manto del Rey Tengu']],
    kappa: [['Cucharón del río', 'Cuenco de sauce', 'Cuenco de la Corriente'], ['Caparazón joven', 'Caparazón de jade', 'Caparazón del Río Antiguo']],
    kodama: [['Rama de sakura', 'Rama de ciprés', 'Rama del Árbol que Canta'], ['Manto de musgo', 'Manto de hojas nuevas', 'Corteza del Bosque Eterno']],
    kitsune: [['Varita de bambú', 'Varita de zorro plateado', 'Varita del Fuego Fatuo'], ['Kimono de otoño', 'Kimono de zorro plateado', 'Kimono de Mil Luces']],
    geisha: [['Abanicos de papel', 'Tessen de hierro', 'Abanicos de los Cerezos'], ['Yukata de flores', 'Furisode de seda', 'Kimono de Danza Imperial']],
    neko: [['Kunai gastado', 'Kunai de acero', 'Kunai del Gato Negro'], ['Ropa de sombra', 'Shinobi shōzoku', 'Manto de Mil Sombras']],
    raijin: [['Baquetas de roble', 'Taiko de cobre', 'Taiko de las Nubes'], ['Faja de nubes', 'Manto de tormenta', 'Armadura del Cielo Tronante']],
    ryu: [['Perla de río', 'Perla de coral', 'Perla de la Marea Alta'], ['Escamas de plata', 'Escamas de coral', 'Escamas del Rey del Mar']],
    komaa: [['Zarpas de piedra', 'Zarpas de bronce', 'Zarpas del Santuario'], ['Melena de piedra', 'Collar de bronce', 'Melena de Guardián Dorado']],
    komaun: [['Escudo de piedra', 'Escudo de bronce', 'Escudo del Santuario'], ['Melena de granito', 'Collar de hierro', 'Melena de Guardián Plateado']],
    fenix: [['Pluma roja', 'Pluma de brasa', 'Pluma del Mediodía'], ['Plumaje de chispa', 'Plumaje de llama', 'Plumaje del Sol Naciente']]
  };
  // efectos especiales (el motor de pelea los lee de K.rpgM.bonus(h).fx)
  const FX = {
    aro: { n: 'Aro amable', d: 'El aro del botón A da un poco más de tiempo para el golpe perfecto' },
    carga: { n: 'Carga rápida', d: 'Cada golpe o defensa perfecta carga más el combo' },
    vel: { n: 'Pies ligeros', d: '+3 de rapidez: actúa antes' },
    cura: { n: 'Manos tibias', d: 'Las curas de este héroe curan 15 % más' },
    reflejo: { n: 'Reflejo', d: 'La defensa perfecta devuelve parte del golpe' },
    vida: { n: 'Segundo aliento', d: 'Una vez por pelea se queda con 1 de vida en vez de caer' },
    leyenda: { n: 'Leyenda', d: 'Aro amable, carga rápida y +10 % a sus 4 poderes definitivos' }
  };
  // perfil de cada pieza por nivel (1 tienda temprana, 2 tienda de la capital, 3 mazmorra o encargo, 4 definitiva)
  const ARMA_T = [null, { v: 4, p: 150 }, { v: 9, p: 900 }, { v: 15, fx: 'carga' }, { v: 25, fx: 'leyenda' }];
  const ARMA_FX3 = { kaito: 'carga', zumian: 'reflejo', ino: 'carga', tengu: 'vel', kappa: 'cura', kodama: 'cura', kitsune: 'aro', geisha: 'vel', neko: 'vel', raijin: 'carga', ryu: 'aro', komaa: 'reflejo', komaun: 'reflejo', fenix: 'cura' };
  const ARMOR_T = [null, { d: 3, hp: 10, p: 120 }, { d: 7, hp: 25, p: 800 }, { d: 12, hp: 45, fx: 'vida' }];
  const ARMOR_FX3 = { kaito: 'vida', zumian: 'vida', ino: 'vida', tengu: 'aro', kappa: 'aro', kodama: 'vida', kitsune: 'vida', geisha: 'aro', neko: 'aro', raijin: 'vida', ryu: 'vida', komaa: 'aro', komaun: 'vida', fenix: 'aro' };

  const EQUIPO = {};
  Object.keys(FORMA).forEach(h => {
    const F = FORMA[h], N = NOMBRES[h], cl = CLASE[h];
    [1, 2, 3].forEach(t => {
      const A = ARMA_T[t], id = `${h}_w${t}`;
      EQUIPO[id] = { id, h, slot: 'w', t, k: F.w, n: N[0][t - 1], b: { [F.st]: A.v }, fx: t === 3 ? ARMA_FX3[h] : null, p: A.p || 0 };
      const B = ARMOR_T[t], ia = `${h}_a${t}`;
      EQUIPO[ia] = { id: ia, h, slot: 'a', t, k: F.a, n: N[1][t - 1], b: { def: B.d, hp: B.hp }, fx: t === 3 ? ARMOR_FX3[h] : null, p: B.p || 0 };
    });
    const id = `${h}_wX`; const X = ARMA_T[4];
    EQUIPO[id] = { id, h, slot: 'w', t: 4, k: F.w, n: ARMA_DEF[cl], b: { [F.st]: X.v, spd: 2, hp: 20 }, fx: 'leyenda', forja: 1 };
  });

  // objetos de encargo (no se equipan) y materiales
  const COSAS = {
    farol: { n: 'Linterna de papel', k: 'farol', d: 'Linterna roja del festival de Hoshimura.' },
    dango: { n: 'Dango de tres colores', k: 'dango', d: 'Rosa, blanco y verde: primavera, invierno y verano.' },
    lena: { n: 'Leña de cedro', k: 'lena', d: 'Huele a bosque.' },
    pluma: { n: 'Pluma negra de cuervo', k: 'plumanegra', d: 'Cae de los cuervos de Kurama.' },
    pepino: { n: 'Pepino fresco', k: 'pepino', d: 'El bocado favorito de los kappa.' },
    inarizushi: { n: 'Inarizushi', k: 'inarizushi', d: 'Arroz en tofu frito dulce: ofrenda para los zorros de Inari.' },
    te: { n: 'Hojas de té de Uji', k: 'te', d: 'El té más famoso de Kioto.' },
    kanzashi: { n: 'Kanzashi de plata', k: 'kanzashi', d: 'Horquilla de pelo de una maiko.' },
    cuerda: { n: 'Cuerda de cáñamo', k: 'cuerda', d: 'Para tensar el parche del tambor.' },
    tamatebako: { n: 'Tamatebako', k: 'caja', d: 'Caja de laca con cordón rojo. ¡No la abras!' },
    lana: { n: 'Lana tibia', k: 'lana', d: 'Para tejer una bufanda.' },
    placa: { n: 'Placa con un nombre', k: 'placa', d: 'Una tablilla ema con un nombre casi borrado.' },
    sello: { n: 'Sello de la cima', k: 'sellito', d: 'El sello del santuario en la cima del Fuji.' },
    tamahagane: { n: 'Tamahagane', k: 'tamahagane', d: 'Acero de leyenda. Tetsu, el herrero, forja con él armas definitivas.', mat: 1 },
    llave: { n: 'Llave de bronce', k: 'llave', d: 'Abre una puerta secreta de una mazmorra.' }
  };

  // ------------------------------------------------------------------ gente que da o recibe encargos
  // look: pelo/ropa para su retrato en pixel; x,y = lugar sugerido en la ciudad (0..1)
  const GENTE = {
    tetsu: { n: 'Tetsu, el herrero', p: 'hoshimura', look: { piel: '#e8b48a', pelo: '#3a3036', ropa: '#5a4a3a', gorro: 'hachimaki', barba: 1 }, x: .72, y: .55, forja: 1 },
    ume: { n: 'Señora Ume', p: 'hoshimura', look: { piel: '#f0c4a0', pelo: '#d8d8e0', ropa: '#d48aa0', gorro: 'mono' }, x: .35, y: .45 },
    haru: { n: 'Haru', p: 'hoshimura', look: { piel: '#f3c49c', pelo: '#2a2230', ropa: '#3a7ac8', nino: 1 }, x: .5, y: .7 },
    sabu: { n: 'Sabu, el leñador', p: 'bosque', look: { piel: '#d8a07a', pelo: '#2a2230', ropa: '#6a7a3a', gorro: 'kasa' }, x: .3, y: .6 },
    gen: { n: 'Gen, monje de la montaña', p: 'kurama', look: { piel: '#e8b48a', pelo: null, ropa: '#e8e0d0', gorro: 'tokin' }, x: .6, y: .5 },
    koji: { n: 'Kōji, el barquero', p: 'rio', look: { piel: '#d8a07a', pelo: '#3a3036', ropa: '#3a5a8a', gorro: 'kasa' }, x: .45, y: .65 },
    akane: { n: 'Akane, la miko', p: 'inari', look: { piel: '#f3c49c', pelo: '#2a2230', ropa: '#e8e8f0', gorro: 'miko' }, x: .55, y: .45 },
    okami: { n: 'Okami-san de la casa de té', p: 'gion', look: { piel: '#f0c4a0', pelo: '#2a2230', ropa: '#6a3a5a', gorro: 'mono' }, x: .3, y: .5 },
    momo: { n: 'Momo, la maiko', p: 'gion', look: { piel: '#fff4ee', pelo: '#1a1420', ropa: '#e0488a', gorro: 'maiko' }, x: .65, y: .6 },
    daichi: { n: 'Daichi, el tamborilero', p: 'asakusa', look: { piel: '#d8a07a', pelo: '#2a2230', ropa: '#2a2a4a', gorro: 'hachimaki' }, x: .4, y: .55 },
    kame: { n: 'Kame, la tortuga', p: 'ryugu', look: { piel: '#8ac86a', pelo: null, ropa: '#6a5a3a', gorro: 'tortuga' }, x: .3, y: .65 },
    otohime: { n: 'Princesa Otohime', p: 'ryugu', look: { piel: '#fff0e8', pelo: '#1a1420', ropa: '#e86a8a', gorro: 'corona' }, x: .62, y: .4 },
    jokei: { n: 'Jōkei, el campanero', p: 'zojoji', look: { piel: '#e8b48a', pelo: null, ropa: '#3a3a4a', gorro: 'calvo' }, x: .55, y: .45 },
    yuki: { n: 'Abuela Yuki', p: 'zojoji', look: { piel: '#f0c4a0', pelo: '#e8e8f0', ropa: '#8a6a9a', gorro: 'mono' }, x: .3, y: .6 },
    mori: { n: 'Mori, el guardabosques', p: 'aokigahara', look: { piel: '#d8a07a', pelo: '#3a3036', ropa: '#3a5a3a', gorro: 'kasa' }, x: .5, y: .55 },
    fumiko: { n: 'Fumiko, la guía', p: 'fuji', look: { piel: '#f0c4a0', pelo: '#3a2a20', ropa: '#c84a2a', gorro: 'hachimaki' }, x: .5, y: .6 }
  };

  // ------------------------------------------------------------------ malos opcionales (jefes de mazmorra y encargos)
  // m: figura sugerida para el motor de pelea (los sprites de pixel los hace el hilo de peleas)
  const MALOS = {
    tsuchigumo: { n: 'Tsuchigumo, la Araña de Tierra', kan: '蜘', lv: 6, b: { hp: 260, atk: 22, def: 13, mag: 12, spd: 10 }, m: 'c:tsuchigumo', c: '#6a4a3a', lines: ['Mis hilos atrapan los nombres…', '¡Nadie sale de mi cueva!'] },
    omukade: { n: 'Ōmukade, el Ciempiés Gigante', kan: '蜈', lv: 9, b: { hp: 320, atk: 25, def: 15, mag: 10, spd: 12 }, m: 'c:omukade', c: '#a83a2a', lines: ['Cien patas, cien golpes.', '¡Chk-chk-chk!'] },
    namazu: { n: 'Namazu, el Pez Gato del Terremoto', kan: '鯰', lv: 12, b: { hp: 380, atk: 26, def: 17, mag: 20, spd: 9 }, m: 'c:namazu', c: '#5a6a7a', lines: ['Cuando me muevo, tiembla la tierra.', '¡Glub! ¡Retumba!'] },
    kagami: { n: 'Kagami, el Zorro de Nueve Espejos', kan: '鏡', lv: 14, b: { hp: 360, atk: 22, def: 14, mag: 30, spd: 16 }, m: 'kitsune', tint: '#c0f0ff', c: '#8ad0e8', lines: ['¿Cuál de mis nueve caras es la verdadera?', 'Llueve con sol: hoy se casa un zorro.'] },
    nue: { n: 'Nue, la Quimera del Trueno', kan: '鵺', lv: 18, b: { hp: 460, atk: 30, def: 18, mag: 28, spd: 14 }, m: 'c:nue', c: '#4a3a6a', lines: ['Cabeza de mono, cuerpo de tanuki, cola de serpiente…', '¡Hyoo, hyoo! ¡Trueno!'] },
    umibozu: { n: 'Umibōzu, el Monje del Mar Profundo', kan: '海', lv: 20, b: { hp: 540, atk: 30, def: 20, mag: 30, spd: 10 }, m: 'c:umibozu', c: '#1a2a4a', lines: ['Dame un cucharón… y hundiré tu barca.', 'El mar de noche no tiene fondo.'] },
    yukionna: { n: 'Yuki-onna, la Dama de la Nieve', kan: '雪', lv: 22, b: { hp: 520, atk: 26, def: 18, mag: 36, spd: 15 }, m: 'geisha', tint: '#d8f0ff', c: '#bfe0ff', lines: ['Qué frío tan bonito, ¿verdad?', 'Mi aliento duerme a los valientes.'] },
    orochi: { n: 'Yamata no Orochi, la Serpiente de Ocho Cabezas', kan: '蛇', lv: 32, b: { hp: 1100, atk: 38, def: 26, mag: 38, spd: 13 }, m: 'c:orochi', c: '#5a2a3a', lines: ['Ocho cabezas, ocho valles, ocho colinas.', '¿Traen sake? No… traen valor.'] },
    bandido: { n: 'Bandido del callejón', kan: '盗', lv: 11, b: { hp: 200, atk: 23, def: 12, spd: 17 }, m: 'neko', tint: 'kage', c: '#4a4a5a', lines: ['¡Esta horquilla vale una fortuna!'] }
  };

  // ------------------------------------------------------------------ mazmorras opcionales
  // salas en orden: pelea (f: enemigos de rpg-historia.js), cofre (it), fuente (cura), secreto (pide llave), jefe
  // pw: poderes definitivos que da el jefe (los nombres viven en KRPGX.HEROES[h].pw[id])
  // pal: colores de la cueva para el escenario de pixel art
  const MAZMORRAS = {
    cedro: { n: 'Raíces del Cedro Viejo', kan: '根', p: 'bosque', ch: 1, lv: 5, x: .22, y: .38, jefe: 'tsuchigumo', pw: [], rew: { ryo: 400, it: ['tamahagane'] },
      pal: { fondo: '#0f1a12', roca: '#3a4a32', luz: '#c8ff8a', piso: '#4a3a2a', bicho: 'luciernaga' },
      salas: [{ k: 'pelea', f: ['brote', 'brote'] }, { k: 'cofre', it: 'ino_w2' }, { k: 'pelea', f: ['hongo', 'brote', 'hongo'] }, { k: 'fuente' }, { k: 'secreto', it: 'zumian_a2' }, { k: 'pelea', f: ['roca', 'hongo'] }, { k: 'jefe' }] },
    cuervos: { n: 'Nido de los Cuervos', kan: '烏', p: 'kurama', ch: 2, lv: 8, x: .6, y: .22, jefe: 'omukade', pw: [], rew: { ryo: 600, it: ['tamahagane', 'tengu_a3'] },
      pal: { fondo: '#10141e', roca: '#2e3646', luz: '#9fb0ff', piso: '#3a3a44', bicho: 'pluma' },
      salas: [{ k: 'pelea', f: ['zumbi', 'zumbi'] }, { k: 'cofre', it: 'kaito_w2' }, { k: 'pelea', f: ['tengu_il', 'zumbi'] }, { k: 'secreto', it: 'tengu_w3' }, { k: 'fuente' }, { k: 'pelea', f: ['tengu_il', 'tengu_il'] }, { k: 'jefe' }] },
    manantial: { n: 'Cascada del Manantial', kan: '泉', p: 'rio', ch: 3, lv: 11, x: .78, y: .3, jefe: 'namazu', pw: [], rew: { ryo: 800, it: ['tamahagane', 'kappa_w3'] },
      pal: { fondo: '#0a1a2a', roca: '#2a4a5a', luz: '#8ae0ff', piso: '#3a5a6a', bicho: 'gota' },
      salas: [{ k: 'pelea', f: ['lodo', 'lodo'] }, { k: 'cofre', it: 'kappa_a2' }, { k: 'pelea', f: ['koral', 'lodo'] }, { k: 'fuente' }, { k: 'pelea', f: ['nessi', 'lodo'] }, { k: 'secreto', it: 'ino_w3' }, { k: 'jefe' }] },
    lluvia: { n: 'Sendero de la Lluvia con Sol', kan: '狐', p: 'inari', ch: 4, lv: 13, x: .7, y: .25, jefe: 'kagami', pw: [], rew: { ryo: 1000, it: ['tamahagane', 'kitsune_a3'] },
      pal: { fondo: '#1a0e0a', roca: '#5a2a1a', luz: '#ffb060', piso: '#6a4a3a', bicho: 'lluvia', torii: 1 },
      salas: [{ k: 'pelea', f: ['kitsu_il', 'chispa'] }, { k: 'cofre', it: 'kitsune_w3' }, { k: 'pelea', f: ['kitsu_il', 'kitsu_il'] }, { k: 'fuente' }, { k: 'secreto', it: 'komaa_w3' }, { k: 'pelea', f: ['linci', 'kitsu_il'] }, { k: 'jefe' }] },
    trueno: { n: 'Teatro bajo la Puerta del Trueno', kan: '雷', p: 'asakusa', ch: 6, lv: 17, x: .25, y: .3, jefe: 'nue', pw: [], rew: { ryo: 1400, it: ['tamahagane', 'zumian_w3'] },
      pal: { fondo: '#140a18', roca: '#3a2a3a', luz: '#ffd25a', piso: '#5a3a2a', bicho: 'chispa', telon: 1 },
      salas: [{ k: 'pelea', f: ['chispa', 'chispa', 'galo'] }, { k: 'cofre', it: 'raijin_a3' }, { k: 'pelea', f: ['galo', 'pegi'] }, { k: 'secreto', it: 'geisha_a3' }, { k: 'fuente' }, { k: 'pelea', f: ['pegi', 'chispa', 'galo'] }, { k: 'cofre', it: 'neko_w3' }, { k: 'jefe' }] },
    marea: { n: 'Gruta de la Noche Marina', kan: '潮', p: 'ryugu', ch: 7, lv: 19, x: .78, y: .5, jefe: 'umibozu', pw: [], rew: { ryo: 1600, it: ['tamahagane', 'ryu_a3'] },
      pal: { fondo: '#04102a', roca: '#123a5a', luz: '#5af0e0', piso: '#2a4a6a', bicho: 'burbuja', coral: 1 },
      salas: [{ k: 'pelea', f: ['koral', 'nessi'] }, { k: 'cofre', it: 'ryu_w3' }, { k: 'pelea', f: ['nessi', 'nessi'] }, { k: 'fuente' }, { k: 'secreto', it: 'kappa_a3' }, { k: 'pelea', f: ['koral', 'koral', 'nessi'] }, { k: 'jefe' }] },
    cerezo: { n: 'Castillo del Cerezo de Invierno', kan: '桜', p: 'zojoji', ch: 8, lv: 21, x: .2, y: .3, jefe: 'yukionna', pw: [], rew: { ryo: 1800, it: ['tamahagane', 'komaun_a3'] },
      pal: { fondo: '#0e1426', roca: '#4a5a7a', luz: '#ffd0e8', piso: '#8a9ab8', bicho: 'nieve', sakura: 1 },
      salas: [{ k: 'pelea', f: ['trolli', 'sinnombre'] }, { k: 'cofre', it: 'kodama_w3' }, { k: 'pelea', f: ['sinnombre2', 'sinnombre', 'linci'] }, { k: 'fuente' }, { k: 'secreto', it: 'komaun_w3' }, { k: 'pelea', f: ['trolli', 'trolli'] }, { k: 'cofre', it: 'kaito_w3' }, { k: 'jefe' }] },
    orochi: { n: 'Cueva de Orochi', kan: '蛇', p: 'izumo', ch: 11, lv: 30, x: .5, y: .3, jefe: 'orochi', post: 1, pw: [], rew: { ryo: 4000, it: ['tamahagane', 'tamahagane'] },
      pal: { fondo: '#12060e', roca: '#3a1a2a', luz: '#ff5a5a', piso: '#4a2a2a', bicho: 'brasa' },
      salas: [{ k: 'pelea', f: ['trolli', 'nessi', 'pegi'] }, { k: 'cofre', it: 'fenix_w3' }, { k: 'pelea', f: ['jagu', 'linci', 'galo'] }, { k: 'fuente' }, { k: 'secreto', it: 'fenix_a3' }, { k: 'pelea', f: ['trolli', 'trolli', 'nessi'] }, { k: 'cofre', it: 'komaa_a3' }, { k: 'fuente' }, { k: 'jefe' }] }
  };

  // ------------------------------------------------------------------ encargos
  // pasos: ir (lugar), hablar (persona), buscar (cosa, n, lugar: se recoge en el mapa o en peleas de ese lugar),
  //        llevar (cosa a persona), vencer (malo o enemigos de un lugar, n), mazmorra (id: vencer a su jefe)
  // rew: ryo, xp, it (equipo o cosas), om (omamori de rpg-historia.js)
  const ENCARGOS = [
    // ---------- Hoshimura (cap. 1)
    { id: 'farol', de: 'haru', ch: 0, t: 'Las linternas que se volaron', d: '¡El viento se llevó mis tres linternas! Las hice con el abuelo. ¿Me ayudas a encontrarlas antes del festival?',
      pasos: [{ k: 'buscar', it: 'farol', n: 3, p: 'hoshimura' }, { k: 'hablar', a: 'haru' }], rew: { ryo: 60, xp: 30, om: 'fuerza1' },
      fin: '¡Están todas! El abuelo dice que cada linterna lleva un deseo. El mío es que ganes.' },
    { id: 'dango', de: 'ume', ch: 0, t: 'Dango para el herrero', d: '¿Le llevas estos dango a Tetsu? Cuando se pone a trabajar en la fragua, ¡se le olvida hasta comer!',
      pasos: [{ k: 'llevar', it: 'dango', a: 'tetsu' }], dar: ['dango'], rew: { ryo: 50, xp: 20, it: ['kaito_a1'] },
      fin: '¡Todavía están calientes! Toma, este dō me protegía el pecho cuando tenía tu edad. Ahora te cuidará a ti.' },
    // ---------- Bosque de cedros (cap. 2)
    { id: 'lena', de: 'sabu', ch: 1, t: 'Leña antes de la nieve', d: 'Los brotes de sombra no dejan a Sabu cortar leña. Vence a cuatro y tráele leña.',
      pasos: [{ k: 'vencer', f: 'brote', n: 4, p: 'bosque' }, { k: 'buscar', it: 'lena', n: 2, p: 'bosque' }, { k: 'hablar', a: 'sabu' }], rew: { ryo: 140, xp: 80, it: ['zumian_w2'] },
      fin: 'Con esta leña nadie en Hoshimura pasará frío. Ten estos guanteletes: los usaba mi hermano luchador.' },
    { id: 'raices', de: 'sabu', ch: 1, t: 'Algo vive bajo el cedro', d: 'Bajo el cedro más viejo hay una cueva. Sabu oye un tejer… tejer… como de araña gigante.',
      pasos: [{ k: 'mazmorra', m: 'cedro' }, { k: 'hablar', a: 'sabu' }], rew: { ryo: 200, xp: 150, om: 'mamori1' },
      fin: '¿¡La Tsuchigumo!? ¡Eres el más valiente del bosque!' },
    // ---------- Monte Kurama (cap. 3)
    { id: 'plumas', de: 'gen', ch: 2, t: 'Plumas para el abanico', d: 'Gen hace abanicos sagrados con plumas de cuervo. Los cuervos de ilusión se las quedaron.',
      pasos: [{ k: 'buscar', it: 'pluma', n: 5, p: 'kurama' }, { k: 'hablar', a: 'gen' }], rew: { ryo: 220, xp: 120, it: ['tengu_w2'] },
      fin: 'Cinco plumas, cinco vientos. Este shakujō es para el maestro tengu.' },
    { id: 'nido', de: 'gen', ch: 2, t: 'El nido del ciempiés', d: 'Algo con cien patas se comió el nido de los cuervos de Kurama.',
      pasos: [{ k: 'mazmorra', m: 'cuervos' }], rew: { ryo: 300, xp: 200 }, fin: 'Los cuervos ya vuelven a cantar. Kurama te lo agradece.' },
    // ---------- Río Kamo (cap. 4)
    { id: 'pepinos', de: 'koji', ch: 3, t: 'Pepinos para el kappa', d: 'Un kappa del río no deja pasar las barcas. Dicen que si le das pepinos se vuelve amable.',
      pasos: [{ k: 'buscar', it: 'pepino', n: 3, p: 'rio' }, { k: 'llevar', it: 'pepino', a: 'koji' }], rew: { ryo: 260, xp: 160, it: ['kappa_w2'] },
      fin: '¡Funcionó! El kappa se inclinó… y se le cayó el agua de la cabeza. Ahora es nuestro amigo.' },
    { id: 'namazu', de: 'koji', ch: 3, t: 'Cuando tiembla el río', d: 'Bajo la cascada vive Namazu, el pez gato que hace temblar la tierra.',
      pasos: [{ k: 'mazmorra', m: 'manantial' }], rew: { ryo: 300, xp: 220, it: ['kaito_a2'] }, fin: 'El agua ya está quieta. ¡Hasta los peces sonríen!' },
    // ---------- Fushimi Inari (cap. 5)
    { id: 'ofrenda', de: 'akane', ch: 4, t: 'Ofrendas para los zorros', d: 'Los zorros de piedra de Inari protegen el santuario. Llévales inarizushi en las tres puertas.',
      pasos: [{ k: 'llevar', it: 'inarizushi', a: 'akane', n: 3 }], dar: ['inarizushi', 'inarizushi', 'inarizushi'], rew: { ryo: 320, xp: 200, it: ['ino_a3'] },
      fin: 'Los zorros movieron la cola… de piedra. Inari te bendice.' },
    { id: 'kitsunebi', de: 'akane', ch: 4, t: 'Llueve con sol', d: 'Cuando llueve con sol, en Japón dicen que se casa un zorro. Hoy la boda se volvió una trampa.',
      pasos: [{ k: 'mazmorra', m: 'lluvia' }], rew: { ryo: 400, xp: 260 }, fin: 'La lluvia se fue y queda un arcoíris sobre los torii.' },
    // ---------- Gion (cap. 6)
    { id: 'te', de: 'okami', ch: 5, t: 'Té de Uji', d: 'La casa de té se quedó sin té de Uji. Los zorros de espejo asustan a los mercaderes.',
      pasos: [{ k: 'buscar', it: 'te', n: 4, p: 'gion' }, { k: 'llevar', it: 'te', a: 'okami', n: 4 }], rew: { ryo: 420, xp: 260, it: ['geisha_a2'] },
      fin: 'Siéntate. El primer té es para ti. Y este furisode, para la maiko de tu equipo.' },
    { id: 'kanzashi', de: 'momo', ch: 5, t: 'La horquilla robada', d: 'Un bandido robó el kanzashi de plata de Momo y huyó por los callejones.',
      pasos: [{ k: 'vencer', f: 'bandido', n: 1, p: 'gion' }, { k: 'llevar', it: 'kanzashi', a: 'momo' }], dar: [], gana: { bandido: 'kanzashi' }, rew: { ryo: 380, xp: 280, it: ['geisha_w3'] },
      fin: '¡Mi kanzashi! Toma estos abanicos: con ellos bailé por primera vez.' },
    // ---------- Asakusa (cap. 7)
    { id: 'taiko', de: 'daichi', ch: 6, t: 'Un tambor sin voz', d: 'El gran taiko del festival tiene el parche flojo. Daichi necesita cuerda de cáñamo.',
      pasos: [{ k: 'buscar', it: 'cuerda', n: 3, p: 'asakusa' }, { k: 'llevar', it: 'cuerda', a: 'daichi', n: 3 }], rew: { ryo: 500, xp: 320, it: ['raijin_w3'] },
      fin: '¡DON! ¡DON! ¡Ahora sí suena! Este taiko es para tu dios del trueno.' },
    { id: 'kaminari', de: 'daichi', ch: 6, t: 'Ruido bajo la puerta', d: 'Bajo la Puerta del Trueno hay un teatro viejo. Por las noches se oye «hyoo, hyoo».',
      pasos: [{ k: 'mazmorra', m: 'trueno' }], rew: { ryo: 500, xp: 360, it: ['neko_a2'] }, fin: '¿Un Nue? ¡Y tú lo venciste! Asakusa te debe una.' },
    // ---------- Ryūgū-jō (cap. 8)
    { id: 'urashima', de: 'kame', ch: 7, t: 'La caja de Urashima', d: 'Kame guarda una caja tamatebako que alguien dejó hace cien años. Hay que devolverla a la princesa sin abrirla.',
      pasos: [{ k: 'llevar', it: 'tamatebako', a: 'otohime' }], dar: ['tamatebako'], rew: { ryo: 560, xp: 380, it: ['ryu_w2', 'ryu_a2'] },
      fin: 'Otohime: «No la abriste. Eres más sabio que Urashima Tarō». ' },
    { id: 'noche', de: 'otohime', ch: 7, t: 'El monje del mar profundo', d: 'Un monje gigante de sombra hunde las barcas que pasan de noche.',
      pasos: [{ k: 'mazmorra', m: 'marea' }], rew: { ryo: 600, xp: 420, it: ['fenix_a2'] }, fin: 'El mar vuelve a brillar. Gracias, guardianes de los nombres.' },
    // ---------- Zōjō-ji (cap. 9)
    { id: 'campana', de: 'jokei', ch: 8, t: 'La campana de Año Nuevo', d: 'En Año Nuevo la campana suena 108 veces. Pero su cuerda se rompió con el frío.',
      pasos: [{ k: 'vencer', f: 'trolli', n: 3, p: 'zojoji' }, { k: 'buscar', it: 'cuerda', n: 2, p: 'zojoji' }, { k: 'llevar', it: 'cuerda', a: 'jokei', n: 2 }], rew: { ryo: 700, xp: 460, it: ['neko_a3'] },
      fin: 'Gooong… 108 campanadas: una por cada preocupación que se va.' },
    { id: 'bufanda', de: 'yuki', ch: 8, t: 'Una bufanda para el viaje', d: 'La abuela Yuki quiere tejer una bufanda para el más grande de tu equipo.',
      pasos: [{ k: 'buscar', it: 'lana', n: 3, p: 'zojoji' }, { k: 'llevar', it: 'lana', a: 'yuki', n: 3 }], rew: { ryo: 500, xp: 400, it: ['zumian_a3'] },
      fin: 'Listo. Y un keshō-mawashi dorado que guardaba mi esposo, que era luchador.' },
    { id: 'invierno', de: 'jokei', ch: 8, t: 'Cerezos en la nieve', d: 'Hay un castillo donde los cerezos florecen en invierno. La Dama de la Nieve no deja entrar a nadie.',
      pasos: [{ k: 'mazmorra', m: 'cerezo' }], rew: { ryo: 800, xp: 500 }, fin: 'Pétalos sobre la nieve… qué bonito final para una pelea.' },
    // ---------- Aokigahara (cap. 10)
    { id: 'nombres', de: 'mori', ch: 9, t: 'Los nombres del bosque', d: 'El Silencio borró los nombres de las placas ema del bosque. Encuéntralas para que Mori las vuelva a pintar.',
      pasos: [{ k: 'buscar', it: 'placa', n: 5, p: 'aokigahara' }, { k: 'llevar', it: 'placa', a: 'mori', n: 5 }], rew: { ryo: 900, xp: 600, it: ['kodama_a3', 'tamahagane'] },
      fin: 'Cada nombre que vuelve es una persona que alguien recuerda.' },
    // ---------- Monte Fuji (cap. 11)
    { id: 'cima', de: 'fumiko', ch: 10, t: 'El sello de la cima', d: 'Los que suben el Fuji piden un sello en su libro. Fumiko quiere el de la cima para su hija.',
      pasos: [{ k: 'vencer', f: 'pegi', n: 3, p: 'fuji' }, { k: 'buscar', it: 'sello', n: 1, p: 'fuji' }, { k: 'llevar', it: 'sello', a: 'fumiko' }], rew: { ryo: 1000, xp: 700, it: ['kaito_a3', 'tamahagane'] },
      fin: 'Mi hija va a sonreír. Este ōyoroi rojo era de un samurái que también subió aquí.' },
    { id: 'orochi', de: 'tetsu', ch: 11, post: 1, t: 'La serpiente de ocho cabezas', d: 'Tetsu cuenta que en Izumo duerme Orochi, y que en su cola hay acero de leyenda.',
      pasos: [{ k: 'mazmorra', m: 'orochi' }, { k: 'hablar', a: 'tetsu' }], rew: { ryo: 3000, xp: 1500, it: ['tamahagane'] },
      fin: 'Tetsu: «Como Susanoo en la leyenda. Ahora sí, hijo: forjemos lo mejor».' }
  ];

  // Cartas de viaje. Usan los hallazgos persistentes del mapa, incluso si se
  // descubrieron antes de recibir la carta. El orden de las pistas es libre.
  const pista = (p, sec, texto, scene = p) => ({ k: 'rastro', p, sec, texto, scene });
  const cueva = (m, texto) => ({ k: 'rastro', m, texto, p: MAZMORRAS[m].p });
  const carta = (de, ch, lv, id, t, d, pasos, rew, fin) => {
    ENCARGOS.push({ id: 'carta-' + id, ruta: true, de, ch, lv, t, d, pasos, rew, fin });
  };
  carta('haru', 0, 1, 'musgo', 'El guardián de musgo',
    'Haru deja una bolita de arroz para el jizō que cuida a los niños. Hoy solo encontró musgo. ¿Se habrá ido de paseo?',
    [pista('hoshimura', 'jizo-hoshi', 'Reza ante el jizō oculto al oeste de la aldea.'),
      pista('hoshimura', 'cofre-casa-hoshi', 'Abre el cofre detrás de la casa del este.')],
    { ryo: 40, xp: 20, om: 'kaze1' }, '¡Ahí está! Desde ese rincón puede vernos volver de la escuela.');
  carta('sabu', 1, 6, 'nudos', 'Nudos de papel',
    'Una hoja escrita se enredó en las raíces del cedro. Sabu quiso rescatarla, pero la tela de una araña le atrapó el hacha.',
    [pista('bosque', 'pag-19', 'Recoge la página 19 al sur de los cedros.', 'mundo'),
      cueva('cedro', 'Vence a Tsuchigumo en las Raíces del Cedro Viejo.')],
    { ryo: 110, xp: 55, it: ['ino_a2'] }, 'Tuve que cortar el hilo con los dientes. ¡Ahora tengo bigotes de araña!');
  carta('gen', 2, 7, 'tinta', 'El cuervo calígrafo',
    'Gen oyó raspar un pincel entre los cedros. Al amanecer faltaban una página y su tintero. Una pluma negra quedó en la ventana.',
    [pista('kurama', 'pag-1', 'Busca la página 1 al norte del templo de Kurama.'),
      pista('kurama', 'cofre-cuervo', 'Abre el cofre del cuervo entre los cedros del este.')],
    { ryo: 140, xp: 60, om: 'chie1' }, 'El cuervo escribió 山, montaña. Luego se firmó con las dos patas.');
  carta('koji', 3, 8, 'meandro', 'Dos orillas de tinta',
    'Kōji vio dos papeles navegar como barquitos. Si el agua borra las letras, nadie sabrá para quién eran.',
    [pista('rio', 'pag-9', 'Recoge la página 9 al sureste del puente.', 'mundo'),
      pista('rio', 'pag-22', 'Busca la página 22 más al sur, junto al recodo.', 'mundo')],
    { ryo: 160, xp: 85, it: ['kappa_a2'] }, '¡Secas y a salvo! En el reverso dibujé un mapa para el camino de vuelta.');
  carta('akane', 4, 13, 'huellas', 'Huellas al revés',
    'Un zorro de piedra mira en dirección contraria a los demás. Akane cree que quiere enseñarle un atajo.',
    [pista('inari', 'zorro-espalda', 'Deja una ofrenda al zorro del sur de Inari.'),
      pista('inari', 'pag-20', 'Sigue los torii hacia el norte y busca la página 20.')],
    { ryo: 220, xp: 95, it: ['kitsune_w2'] }, '¡Era un atajo hasta la cocina! Este zorro siempre piensa en tofu.');
  carta('momo', 5, 15, 'sombra', 'Sombras en la pagoda',
    'Al ensayar su danza, Momo vio una sombra que se adelantaba a sus pasos. Alguien vigila la pagoda desde el callejón.',
    [pista('gion', 'pag-4', 'Recoge la página 4 en el extremo norte de Gion.'),
      pista('gion', 'callejon-gion', 'Vence a los bandidos detrás de la pagoda.')],
    { ryo: 270, xp: 135, it: ['geisha_w2'] }, 'Al fin puedo ensayar tranquila. El primer baile lleva tu nombre.');
  carta('daichi', 6, 22, 'compas', 'El quinto golpe',
    'Daichi toca cuatro golpes y desde el sótano le contestan cinco. El techo del templo empieza a temblar.',
    [pista('asakusa', 'sotano-tambor', 'Supera las tres salas del sótano de Asakusa.'),
      pista('asakusa', 'pag-17', 'Busca la página 17 al oeste del tambor.')],
    { ryo: 360, xp: 180, om: 'fuerza2' }, 'Probé a tocar cinco veces. Esta vez me respondió el público.');
  carta('kame', 7, 20, 'laca', 'El viaje de la tortuga',
    'Kame dejó un cofre de laca en tierra firme. Para recordar dónde, busca el último papel que llevó la marea hasta Gion.',
    [pista('gion', 'pag-24', 'Busca la página 24 tras Gion, en el mapa del mundo.', 'mundo'),
      pista('asakusa', 'cofre-ryugu', 'Abre el cofre detrás de una columna del salón de Sensō-ji.', 'hondo-asakusa'),
      cueva('marea', 'Vence a Umibōzu en la Gruta de la Noche Marina.')],
    { ryo: 410, xp: 220, it: ['ryu_w2'] }, 'Guardaba un puñado de arena. Después de cien años, aún huele a mi playa.');
  carta('yuki', 8, 22, 'gorro', 'El gorro de los viajeros',
    'Cada invierno, Yuki teje un gorro rojo para un pequeño viajero de piedra. Esta mañana la nieve lo cubrió por completo.',
    [pista('zojoji', 'jizo-nieve', 'Sacude la nieve del jizō tras el campanario.'),
      pista('zojoji', 'pag-12', 'Recoge la página 12 en el salón de Zōjō-ji.', 'hondo-zojoji')],
    { ryo: 370, xp: 185, om: 'mamori3' }, 'Le queda un poco grande. Bueno, así también le abriga las orejas.');
  carta('mori', 9, 31, 'anillos', 'El árbol de las voces',
    'Mori contó los anillos de un tronco hueco. Al llegar a cien, una voz desde dentro susurró «ciento uno».',
    [pista('aokigahara', 'pag-13', 'Busca la página 13 al norte de Aokigahara.', 'mundo'),
      pista('aokigahara', 'arbol-recuerda', 'Libera las tres salas del árbol al este del bosque.', 'mundo')],
    { ryo: 520, xp: 260, it: ['tamahagane'] }, 'Cada anillo guarda una voz. ¡Este año escuché la tuya!');
  carta('fumiko', 10, 37, 'hielo', 'Una luz bajo el hielo',
    'Fumiko sigue un brillo azul que aparece al amanecer bajo la nieve. Necesita una pista para encontrar la entrada antes del deshielo.',
    [pista('fuji', 'pag-23', 'Recoge la página 23 al oeste del Fuji.', 'mundo'),
      pista('fuji', 'cueva-fuji', 'Despeja la cueva de hielo tras la montaña.', 'mundo')],
    { ryo: 650, xp: 320, om: 'chie3' }, 'Era el sol de la mañana, atrapado en el hielo como una canica.');
  carta('tetsu', 12, 32, 'fragua', 'La fragua de las ocho voces',
    'Tetsu quiere forjar una campana que suene desde Izumo hasta Kurama. Necesita acero de la serpiente y el eco de un pozo seco.',
    [cueva('orochi', 'Vence a Yamata no Orochi en la cueva de Izumo.'),
      pista('kurama', 'pozo-kurama', 'Supera el pozo tras Kurama en el mapa del mundo.', 'mundo')],
    { ryo: 1100, xp: 500, it: ['tamahagane'] }, 'Ocho notas en un golpe. Cuando la oigas, sabrás que la fragua sigue encendida.');




  // ------------------------------------------------------------------ completar el mundo
  // Habilidades de campo: abren caminos del mapa. Se ganan al salvar el templo de cada lugar
  // (cuando la historia pasa de ese capítulo: P.rpg.ch > ch). Así el jugador ve antes el obstáculo
  // y luego vuelve con la habilidad (diseño de «candado antes que llave»).
  const HABILIDADES = {
    roca: { n: 'Empujón Rompe-rocas', kan: '岩', h: 'zumian', ch: 2, d: 'Zumian parte rocas grandes que tapan caminos.', p: 'bosque' },
    viento: { n: 'Salto del Viento', kan: '風', h: 'tengu', ch: 3, d: 'Kurogane lleva al equipo sobre grietas y abismos.', p: 'kurama' },
    barca: { n: 'Barca de Kōji', kan: '舟', h: null, ch: 4, d: 'Cruza ríos y lagos sin puente.', p: 'rio' },
    luz: { n: 'Fuego Zorro', kan: '灯', h: 'kitsune', ch: 5, d: 'Hoshi ilumina cuevas oscuras y muestra caminos escondidos.', p: 'inari' },
    buceo: { n: 'Burbuja de Ryūjin', kan: '泡', h: 'ryu', ch: 7, d: 'Bucea bajo el mar hasta Ryūgū-jō y las grutas marinas.', p: 'asakusa' },
    nube: { n: 'Nube Shiun', kan: '雲', h: null, ch: 11, d: 'La nube morada de los sabios sube al cielo sobre el Fuji, donde espera el Silencio.', p: 'fuji' },
    volar: { n: 'Viaje en nube', kan: '飛', h: null, ch: 99, post: 1, d: 'Después del final, la Nube Shiun te lleva al instante a cualquier lugar del mapa.' }
  };
  // Templos que hay que salvar, en orden: cada uno devuelve una palabra al mundo (la del capítulo)
  // y despierta al espíritu que da una habilidad para llegar al siguiente.
  const TEMPLOS = [
    ['hoshimura', 'Santuario de las Linternas'], ['bosque', 'Altar del Cedro'], ['kurama', 'Templo de Kurama'], ['rio', 'Santuario del Río'],
    ['inari', 'Gran Santuario de Inari'], ['gion', 'Santuario Yasaka'], ['asakusa', 'Templo Sensō-ji'], ['ryugu', 'Palacio Ryūgū-jō'],
    ['zojoji', 'Templo Zōjō-ji'], ['aokigahara', 'Altar del Bosque que Recuerda'], ['fuji', 'Santuario de la Cima'], ['cielo', 'El cielo del Silencio']
  ].map(([p, n], i) => ({ id: p, p, n, ch: i }));

  // Santuario propio de cada héroe: 4 pisos, el guardián de cada piso (su sombra) da uno de sus
  // 4 poderes definitivos. La entrada pide una habilidad; el piso 4 pide la Nube Shiun (volver al final).
  // lv: nivel recomendado de cada piso (rápido el 1.º, cada vez más exigente).
  const SANT = {
    kaito: ['kurama', 'viento', 'Santuario de la Hoja', 10], zumian: ['asakusa', 'viento', 'Dohyō de los Dioses', 13], ino: ['bosque', 'roca', 'Cueva del Jabalí de Piedra', 8],
    tengu: ['kurama', 'viento', 'Pico de los Cuervos Sabios', 36], kappa: ['rio', 'barca', 'Estanque del Primer Kappa', 12], kodama: ['aokigahara', 'luz', 'Raíz del Árbol Madre', 22],
    kitsune: ['inari', 'luz', 'Madriguera de las Nueve Colas', 14], geisha: ['gion', 'barca', 'Teatro de la Luna', 15], neko: ['asakusa', 'luz', 'Callejón de los Mil Gatos', 16],
    raijin: ['zojoji', 'viento', 'Tambores sobre las Nubes', 20], ryu: ['ryugu', 'buceo', 'Abismo del Dragón', 19], komaa: ['inari', 'roca', 'Puerta de Piedra A', 15],
    komaun: ['zojoji', 'roca', 'Puerta de Piedra Un', 20], fenix: ['fuji', 'luz', 'Nido del Sol', 24]
  };
  const SANTUARIOS = {};
  const FOES_SANT = { bosque: ['brote', 'hongo', 'roca'], kurama: ['zumbi', 'tengu_il', 'jagu'], rio: ['lodo', 'koral', 'nessi'], inari: ['kitsu_il', 'chispa', 'linci'], gion: ['kitsu_il', 'linci', 'galo'], asakusa: ['chispa', 'galo', 'pegi'], ryugu: ['koral', 'nessi', 'nessi'], zojoji: ['trolli', 'sinnombre', 'linci'], aokigahara: ['sinnombre2', 'linci', 'nessi'], fuji: ['pegi', 'trolli', 'galo'] };
  const PAL_SANT = { bosque: { fondo: '#101a10', roca: '#3a4a2a', luz: '#c8ff8a', piso: '#4a3a2a', bicho: 'luciernaga' }, kurama: { fondo: '#10141e', roca: '#2e3646', luz: '#9fb0ff', piso: '#3a3a44', bicho: 'pluma' }, rio: { fondo: '#0a1a2a', roca: '#2a4a5a', luz: '#8ae0ff', piso: '#3a5a6a', bicho: 'gota' }, inari: { fondo: '#1a0e0a', roca: '#5a2a1a', luz: '#ffb060', piso: '#6a4a3a', bicho: 'lluvia', torii: 1 }, gion: { fondo: '#160a18', roca: '#3a2440', luz: '#ffb0e0', piso: '#4a3a3a', bicho: 'nieve', sakura: 1 }, asakusa: { fondo: '#140a18', roca: '#3a2a3a', luz: '#ffd25a', piso: '#5a3a2a', bicho: 'chispa', telon: 1 }, ryugu: { fondo: '#04102a', roca: '#123a5a', luz: '#5af0e0', piso: '#2a4a6a', bicho: 'burbuja', coral: 1 }, zojoji: { fondo: '#0e1426', roca: '#4a5a7a', luz: '#e0f0ff', piso: '#8a9ab8', bicho: 'nieve' }, aokigahara: { fondo: '#08120a', roca: '#22382a', luz: '#a8ffb0', piso: '#2a3a22', bicho: 'luciernaga' }, fuji: { fondo: '#1a0a08', roca: '#4a2a20', luz: '#ffb04a', piso: '#5a3a2a', bicho: 'brasa' } };
  Object.entries(SANT).forEach(([h, [p, req, n, lv0]]) => { const F = FOES_SANT[p], L = [lv0, lv0 + 9, lv0 + 18, lv0 + 27].map(v => Math.min(50, v));
    SANTUARIOS[h] = { id: 's_' + h, h, n, p, req, kan: '聖', lv: L[0], pisos: L, sant: 1, pal: PAL_SANT[p],
      salas: [{ k: 'pelea', f: [F[0], F[1]] }, { k: 'pelea', f: [F[1], F[0]] }, { k: 'sello', i: 0 }, { k: 'fuente' },
        { k: 'pelea', f: [F[1], F[2]] }, { k: 'pelea', f: [F[2], F[0], F[1]] }, { k: 'sello', i: 1 }, { k: 'fuente' },
        { k: 'pelea', f: [F[2], F[2], F[1]] }, { k: 'sello', i: 2 }, { k: 'fuente' }, { k: 'pelea', f: [F[2], F[1], F[2]] }, { k: 'sello', i: 3, req: 'nube' }] }; });
  // mazmorras opcionales: qué habilidad pide su entrada
  const REQ_MZ = { cedro: 'roca', cuervos: 'viento', manantial: 'barca', lluvia: 'luz', trueno: 'luz', marea: 'buceo', cerezo: 'roca', orochi: 'volar' };

  // tiendas de equipo (herrero de cada ciudad): qué piezas vende según el nivel
  const TIENDAS = { hoshimura: { n: 'Herrería de Tetsu', t: [1] }, kurama: { n: 'Puesto del yamabushi', t: [1] }, gion: { n: 'Armería de Gion', t: [1, 2], solo: 'w' }, asakusa: { n: 'Armería de Asakusa', t: [1, 2], solo: 'a' }, zojoji: { n: 'Mercado de Zōjō-ji', t: [1, 2] }, fuji: { n: 'Refugio de la montaña', t: [2] } };
  // forja: Tetsu hace el arma definitiva con 1 tamahagane, ryō y nivel mínimo
  const FORJA = { tamahagane: 1, ryo: 2500, lv: 20 };

  Object.entries(REQ_MZ).forEach(([k, r]) => MAZMORRAS[k].req = r);
  window.KRPGM = { HABILIDADES, TEMPLOS, SANTUARIOS, LUGARES, CLASE, ARMA_DEF, FORMA, FX, EQUIPO, COSAS, GENTE, MALOS, MAZMORRAS, ENCARGOS, TIENDAS, FORJA };
})();
