// Kotodama RPG «El Nombre del Silencio»: historia, personajes, habilidades y lugares (los usa rpg.js).
// Historia original escrita para la familia (pedido de Mario, 2026-12-19): un monje sin nombre cuenta en tres noches
// cómo, de niño, fue el samurái Kaito; tragedia, crecimiento, punto álgido y desenlace agridulce.
// Pasos de escena: ver rpg.js (playScene). Texto entre *asteriscos* = palabra japonesa en cursiva.
(function () {
  const PC = window.K?.games?.FZK?.pjCut || (k => 'img/fiesta/pj-cut/' + (k === 'kodama' ? 'kodama-v2' : k) + '.webp');
  const PORT = { samurai: PC('samurai'), zumian: PC('zumian'), inoshishi: PC('inoshishi'), monje: PC('monje'), grulla: PC('grulla'), tengu: PC('tengu'), kappa: PC('kappa'), kitsune: PC('kitsune'), geisha: PC('geisha'), neko: PC('neko'), raijin: PC('raijin'), ryu: PC('ryu'), kodama: PC('kodama'), komaa: PC('komaa'), komaun: PC('komaun'), fenix: PC('fenix'), tanuki: PC('tanuki'), buda: PC('buda') };
  ['brote0', 'lodo0', 'hongo0', 'chispa0', 'roca0', 'zumbi0', 'reybrote0', 'mudoni0', 'olvidra0', 'ruidon0', 'enredo0'].forEach(k => { PORT['c:' + k] = 'img/arena/' + k + '.webp'; });

  // ---------------- héroes ----------------
  // b: estadísticas en nivel 1; sk: [habilidad, nivel en que se aprende]; pas: pasivas; ult: Kotodama; row 0 adelante / 1 atrás
  const HEROES = {
    kaito: { n: 'Kaito', m: 'samurai', c: '#e63946', kan: '侍', cls: 'Samurái', row: 0, b: { hp: 105, atk: 21, def: 11, mag: 8, spd: 13 }, sk: [['tajo', 1], ['iai', 1], ['cruz', 9], ['hojaviento', 17]], pas: [['contra', 1]], ult: 'kotonoha' },
    zumian: { n: 'Zumian', m: 'zumian', c: '#2b6be0', kan: '力', cls: 'Luchador de sumo', row: 0, b: { hp: 150, atk: 17, def: 16, mag: 6, spd: 8 }, sk: [['empuje', 1], ['shiko', 1], ['dohyo', 12]], pas: [['cubrir', 1]], ult: 'yokozuna' },
    ino: { n: 'Ino', m: 'inoshishi', c: '#a0632e', kan: '猪', cls: 'Jabalí guardián', row: 0, b: { hp: 125, atk: 23, def: 12, mag: 5, spd: 10 }, sk: [['embestida', 1], ['choto', 2], ['colmillo', 14]], pas: [['contra', 8]], ult: 'inomusha' },
    tengu: { n: 'Kurogane', m: 'tengu', c: '#3a3f5c', kan: '天', cls: 'Maestro tengu', row: 1, b: { hp: 98, atk: 21, def: 10, mag: 15, spd: 16 }, sk: [['pluma', 1], ['kurama', 1], ['torbellino', 8]], pas: [['esquiva', 1]], ult: 'tengutormenta' },
    kappa: { n: 'Kawatarō', m: 'kappa', c: '#3fae6a', kan: '河', cls: 'Sanador del río', row: 1, b: { hp: 112, atk: 13, def: 13, mag: 19, spd: 10 }, sk: [['chorro', 1], ['cura', 1], ['ola', 9], ['lluvia', 14]], pas: [], ult: 'granola' },
    kitsune: { n: 'Hoshi', m: 'kitsune', c: '#ff8a3d', kan: '狐', cls: 'Hechicera zorro', row: 1, b: { hp: 86, atk: 10, def: 8, mag: 24, spd: 15 }, sk: [['kitsunebi', 1], ['espejismo', 10], ['nuevecolas', 15]], pas: [['esquiva', 1]], ult: 'kyubi' },
    geisha: { n: 'Kiyo', m: 'geisha', c: '#e0488a', kan: '舞', cls: 'Maiko danzante', row: 1, b: { hp: 92, atk: 14, def: 9, mag: 20, spd: 14 }, sk: [['abanico', 1], ['sakura', 1], ['kanzashi', 13]], pas: [['esquiva', 1]], ult: 'danzacerezo' },
    neko: { n: 'Tama', m: 'neko', c: '#8a5cc8', kan: '猫', cls: 'Ladrona nekomata', row: 0, b: { hp: 94, atk: 23, def: 9, mag: 10, spd: 19 }, sk: [['garra', 1], ['sombra', 1], ['milgarras', 15]], pas: [['esquiva', 1], ['contra', 13]], ult: 'nekomata' },
    raijin: { n: 'Raijin', m: 'raijin', c: '#f2b51e', kan: '雷', cls: 'Dios del trueno', row: 1, b: { hp: 118, atk: 16, def: 12, mag: 23, spd: 11 }, sk: [['rayo', 1], ['trueno', 1], ['tormenta', 17]], pas: [], ult: 'raijintaiko' },
    ryu: { n: 'Ryūjin', m: 'ryu', c: '#1f8fd8', kan: '龍', cls: 'Dios dragón del mar', row: 1, b: { hp: 140, atk: 18, def: 15, mag: 22, spd: 12 }, sk: [['marea', 1], ['perla', 1], ['tsunami', 19]], pas: [], ult: 'ryugu' },
    kodama: { n: 'Kodama', m: 'kodama', c: '#8fd16a', kan: '木', cls: 'Espíritu del bosque', row: 1, b: { hp: 92, atk: 8, def: 10, mag: 21, spd: 13 }, sk: [['savia', 1], ['cura', 1], ['eco', 1]], pas: [], ult: 'bosque' },
    komaa: { n: 'A', m: 'komaa', c: '#d9a441', kan: '阿', cls: 'León guardián', row: 0, b: { hp: 140, atk: 19, def: 18, mag: 8, spd: 9 }, sk: [['rugido', 1], ['zarpa', 1]], pas: [['cubrir', 1]], ult: 'aun' },
    komaun: { n: 'Un', m: 'komaun', c: '#b98a3a', kan: '吽', cls: 'León guardián', row: 0, b: { hp: 140, atk: 20, def: 17, mag: 8, spd: 9 }, sk: [['zarpa', 1], ['escudo', 1]], pas: [['cubrir', 1], ['contra', 1]], ult: 'aun' },
    fenix: { n: 'Hōō', m: 'fenix', c: '#ff5a2a', kan: '鳳', cls: 'Fénix', row: 1, b: { hp: 120, atk: 16, def: 12, mag: 25, spd: 15 }, sk: [['alas', 1], ['renacer', 1]], pas: [], ult: 'hoo' }
  };
  // quién habla en las escenas (héroes, gente y enemigos)
  const WHO = Object.assign({}, HEROES, {
    monje: { n: 'El Monje', m: 'monje', c: '#c8a04a', kan: '僧' },
    grulla: { n: 'Grulla', m: 'grulla', c: '#d8d2c0', kan: '鶴', side: 1 },
    padre: { n: 'Tetsu, el herrero', m: 'shafu', c: '#7a5a3a', kan: '父' },
    hozan: { n: 'Maestro Hōzan', m: 'abuelo', c: '#6a7f9a', kan: '師' },
    ume: { n: 'Señora Ume', m: 'yukata', c: '#d48aa0', kan: '梅' },
    mono: { n: 'Saru', m: 'mono', c: '#a8743a', kan: '猿', small: 1 },
    mugon: { n: 'Mugon', m: 'monje', c: '#5b3f8c', kan: '無', tint: 'mugon', h: 1.75, aura: '#7a3cff', side: 1 },
    mugon2: { n: 'Ren', m: 'monje', c: '#8a7ab0', kan: '蓮', h: 1.75, side: 1 },
    silencio: { n: 'El Silencio', m: 'c:levi5', c: '#2a1840', kan: '黙', tint: 'kage', h: 4, aura: '#7a3cff', side: 1 },
    mudoni: { n: 'Mudoni', m: 'c:mudoni0', c: '#5a3a7a', kan: '鬼', h: 2.3, side: 1 },
    olvidra: { n: 'Olvidra', m: 'c:olvidra0', c: '#3a6a9a', kan: '忘', h: 2.3, side: 1 },
    ruidon: { n: 'Ruidón', m: 'c:ruidon0', c: '#7a5a3a', kan: '騒', h: 2.4, side: 1 },
    enredo: { n: 'Enredo', m: 'c:enredo0', c: '#c84a2a', kan: '絡', h: 2.3, side: 1 },
    reybrote: { n: 'Rey Brote', m: 'c:reybrote0', c: '#4a7a3a', kan: '芽', h: 2.2, side: 1 },
    sinnombre: { n: 'Aldeano sin nombre', m: 'yukata', c: '#5a5a6a', kan: '無', tint: 'kage', side: 1 },
    zumiank: { n: '¿Zumian?', m: 'zumian', c: '#3a3a5a', kan: '無', tint: 'kage', side: 1 },
    tanuki: { n: 'Tanuki', m: 'tanuki', c: '#a0703a', kan: '狸' }
  });
  WHO.kaito = Object.assign({}, HEROES.kaito); WHO.ino = Object.assign({}, HEROES.ino);

  // ---------------- habilidades ----------------
  // k: m cuerpo a cuerpo (corre), r a distancia/magia, heal, buff, revive. p: poder. area: row (fila), lane (columna), all.
  const SKILLS = {
    tajo: { n: 'Tajo', k: 'm', p: 1, fx: 'slash' },
    iai: { n: 'Corte Iai', k: 'm', p: 1.35, crit: .25, fx: 'slash', col: '#ffffff' },
    cruz: { n: 'Tajo Cruzado', k: 'm', p: .85, area: 'row', fx: 'slash', col: '#ffe0a0' },
    hojaviento: { n: 'Hoja de Viento', k: 'r', p: 1.15, area: 'lane', fx: 'wind', col: '#c8f0ff' },
    kotonoha: { n: 'Kotonoha: Corte de la Palabra', k: 'm', p: 1.5, area: 'all', fx: 'slash', col: '#ffd24a', crit: .3 },
    empuje: { n: 'Empujón de Sumo', k: 'm', p: 1.1, fx: 'impact', col: '#8fc0ff', stun: .3 },
    shiko: { n: 'Shiko', k: 'buff', self: 1, buf: ['def'], taunt: 1, tag: 'Shiko: ¡atácame a mí!', col: '#8fc0ff' },
    dohyo: { n: 'Dohyō-iri', k: 'm', p: .95, area: 'row', fx: 'impact', col: '#8fc0ff', stun: .25 },
    yokozuna: { n: 'Gran Yokozuna', k: 'm', p: 1.35, area: 'row', fx: 'impact', col: '#5aa0ff', stun: .6 },
    embestida: { n: 'Embestida', k: 'm', p: 1.1, fx: 'impact', col: '#ffb070' },
    choto: { n: 'Choto-mōshin', k: 'm', p: 1, area: 'lane', pierce: 1, fx: 'impact', col: '#ff9a50' },
    colmillo: { n: 'Colmillo de Hierro', k: 'm', p: 1.6, crit: .2, fx: 'claw', col: '#ffd0a0' },
    inomusha: { n: 'Inoshishi Musha', k: 'm', p: 1.6, area: 'lane', pierce: 1, fx: 'impact', col: '#ff7a2a' },
    pluma: { n: 'Lluvia de Plumas', k: 'r', p: .9, back: 1, fx: 'wind', col: '#c8d0ff' },
    kurama: { n: 'Espada de Kurama', k: 'm', p: 1.2, fx: 'slash', col: '#c8d0ff', crit: .2 },
    torbellino: { n: 'Torbellino', k: 'r', p: .65, area: 'all', fx: 'wind', col: '#d8e0ff', mag: 1 },
    tengutormenta: { n: 'Tormenta del Tengu', k: 'r', p: 1.1, area: 'all', fx: 'wind', col: '#b0c0ff', mag: 1 },
    chorro: { n: 'Chorro del Plato', k: 'r', p: 1, fx: 'water', col: '#6ad0ff', mag: 1 },
    cura: { n: 'Agua que Sana', k: 'heal', p: 1.5, col: '#7dffb0' },
    ola: { n: 'Ola del Río', k: 'r', p: .8, area: 'row', fx: 'water', col: '#4ab8ff', mag: 1 },
    lluvia: { n: 'Lluvia Mansa', k: 'heal', area: 'all', p: .8, col: '#7de8ff' },
    granola: { n: 'Gran Ola Sanadora', k: 'r', p: 1.1, area: 'all', fx: 'water', col: '#4ab8ff', mag: 1 },
    kitsunebi: { n: 'Kitsunebi', k: 'r', p: 1.05, fx: 'fire', col: '#7ad0ff', mag: 1 },
    espejismo: { n: 'Espejismo', k: 'r', p: .7, area: 'row', fx: 'fire', col: '#c890ff', mag: 1, stun: .2 },
    nuevecolas: { n: 'Nueve Colas', k: 'r', p: .7, area: 'all', fx: 'fire', col: '#ff9a4a', mag: 1 },
    kyubi: { n: 'Kyūbi: Fuego de Zorro', k: 'r', p: 1.2, area: 'all', fx: 'fire', col: '#5ab8ff', mag: 1 },
    abanico: { n: 'Danza del Abanico', k: 'buff', area: 'all', buf: ['atk'], tag: 'Ataque arriba', col: '#ff9ac8' },
    sakura: { n: 'Pétalos que Sanan', k: 'heal', p: 1.2, col: '#ffb0d8' },
    kanzashi: { n: 'Kanzashi', k: 'r', p: 1.1, fx: 'wind', col: '#ffd0e8', crit: .3 },
    danzacerezo: { n: 'Danza de los Cerezos', k: 'heal', area: 'all', p: 1.4, col: '#ffb0d8' },
    garra: { n: 'Garra Doble', k: 'm', p: .62, hits: 2, fx: 'claw', col: '#d8a0ff' },
    sombra: { n: 'Paso de Sombra', k: 'm', p: 1.05, pierce: 1, back: 1, fx: 'claw', col: '#b080ff' },
    milgarras: { n: 'Mil Zarpazos', k: 'm', p: .5, hits: 3, fx: 'claw', col: '#e0b0ff' },
    nekomata: { n: 'Nekomata: Dos Colas', k: 'm', p: .6, hits: 4, fx: 'claw', col: '#c070ff' },
    rayo: { n: 'Rayo', k: 'r', p: 1.25, fx: 'bolt', col: '#ffe680', mag: 1 },
    trueno: { n: 'Tambor del Trueno', k: 'r', p: .55, hits: 3, rand: 1, fx: 'bolt', col: '#fff0a0', mag: 1 },
    tormenta: { n: 'Gran Tormenta', k: 'r', p: .75, area: 'all', fx: 'bolt', col: '#ffe680', mag: 1 },
    raijintaiko: { n: 'Raijin Taiko', k: 'r', p: .7, hits: 6, rand: 1, fx: 'bolt', col: '#fff6c0', mag: 1 },
    marea: { n: 'Marea', k: 'r', p: .75, area: 'all', fx: 'water', col: '#3aa8ff', mag: 1 },
    perla: { n: 'Perla de la Marea', k: 'heal', area: 'all', p: .7, col: '#9ae8ff' },
    tsunami: { n: 'Tsunami', k: 'r', p: 1, area: 'all', fx: 'water', col: '#2a90ff', mag: 1 },
    ryugu: { n: 'Palacio de Ryūgū', k: 'r', p: 1.3, area: 'all', fx: 'water', col: '#6ae0ff', mag: 1 },
    savia: { n: 'Savia', k: 'r', p: .95, fx: 'wind', col: '#a8ff8a', mag: 1 },
    eco: { n: 'Eco del Nombre', k: 'revive', p: .45, col: '#ffe9a8' },
    bosque: { n: 'El Bosque Recuerda', k: 'heal', area: 'all', p: 1.8, col: '#a8ff8a' },
    rugido: { n: 'Rugido «A»', k: 'buff', self: 1, buf: ['def'], taunt: 1, tag: '¡Aquí estoy!', col: '#ffd27a' },
    zarpa: { n: 'Zarpa de Piedra', k: 'm', p: 1.15, fx: 'claw', col: '#ffe0a0' },
    escudo: { n: 'Silencio «Un»', k: 'buff', area: 'all', buf: ['def'], tag: 'Defensa arriba', col: '#ffe0a0' },
    aun: { n: 'A-Un: Principio y Fin', k: 'm', p: 1.3, area: 'all', fx: 'impact', col: '#ffd24a' },
    alas: { n: 'Alas de Fuego', k: 'r', p: .8, area: 'row', fx: 'fire', col: '#ff7a3a', mag: 1 },
    renacer: { n: 'Renacer', k: 'revive', p: .6, col: '#ffcf6a' },
    hoo: { n: 'Vuelo del Hōō', k: 'r', p: 1.25, area: 'all', fx: 'fire', col: '#ffb02a', mag: 1 },
    // enemigos
    mordisco: { n: 'Mordisco', k: 'm', p: 1, fx: 'claw', col: '#b080ff' },
    lodazal: { n: 'Lodazal', k: 'r', p: .95, fx: 'water', col: '#8a7a5a' },
    esporas: { n: 'Esporas', k: 'r', p: .55, area: 'row', fx: 'wind', col: '#c0a0ff' },
    chispazo: { n: 'Chispazo', k: 'r', p: 1.05, fx: 'fire', col: '#ff8a3a' },
    pedrada: { n: 'Pedrada', k: 'm', p: 1.15, fx: 'impact', col: '#c8b090' },
    picadura: { n: 'Picadura', k: 'm', p: .55, hits: 2, fx: 'claw', col: '#ffe060' },
    zarpazo: { n: 'Zarpazo', k: 'm', p: 1.1, fx: 'claw', col: '#b080ff' },
    raices: { n: 'Raíces de Sombra', k: 'r', p: .7, area: 'row', fx: 'wind', col: '#7aff7a' },
    olvido: { n: 'Ola del Olvido', k: 'r', p: .75, area: 'all', fx: 'water', col: '#5a7aff', silence: .2 },
    ruido: { n: 'Estruendo', k: 'm', p: .8, area: 'row', fx: 'impact', col: '#ffb070', stun: .3 },
    enredar: { n: 'Frase Enredada', k: 'r', p: .9, fx: 'fire', col: '#ff6a3a', silence: .35 },
    callar: { n: 'Mordaza del Oni', k: 'r', p: 1, fx: 'bolt', col: '#a070ff', silence: .45 },
    borrar: { n: 'Borrar el Nombre', k: 'r', p: 1.1, fx: 'bolt', col: '#7a3cff', silence: .4, mag: 1 },
    tinta: { n: 'Tinta Negra', k: 'r', p: .7, area: 'all', fx: 'water', col: '#6a3a9a', mag: 1 },
    vacio: { n: 'El Vacío', k: 'r', p: .8, area: 'all', fx: 'bolt', col: '#9a5aff', silence: .25, mag: 1 },
    sanasombra: { n: 'Sombra que Sana', k: 'heal', p: 1.2, col: '#b080ff' }
  };
  Object.keys(SKILLS).forEach(k => SKILLS[k].id = k);
  const PASSIVES = { cubrir: { n: 'Cubrir', d: 'Recibe el golpe dirigido a un compañero de atrás.' }, contra: { n: 'Contraataque', d: 'Puede devolver un golpe cuerpo a cuerpo.' }, esquiva: { n: 'Esquiva', d: 'A veces esquiva un ataque.' } };

  // ---------------- enemigos ----------------
  const FOES = {
    brote: { n: 'Brote de sombra', m: 'c:brote0', b: { hp: 70, atk: 15, def: 8, spd: 9 }, sk: ['mordisco'], h: 1.2 },
    lodo: { n: 'Lodito', m: 'c:lodo0', b: { hp: 78, atk: 14, def: 9, mag: 15, spd: 8 }, sk: ['lodazal'], h: 1.2 },
    hongo: { n: 'Hongo sombra', m: 'c:hongo0', b: { hp: 66, atk: 13, def: 8, mag: 15, spd: 10 }, sk: ['esporas', 'mordisco'], h: 1.2 },
    chispa: { n: 'Chispón', m: 'c:chispa0', b: { hp: 64, atk: 17, def: 7, mag: 17, spd: 12 }, sk: ['chispazo'], h: 1.2 },
    roca: { n: 'Rocalín', m: 'c:roca0', b: { hp: 90, atk: 15, def: 14, spd: 6 }, sk: ['pedrada'], h: 1.3 },
    zumbi: { n: 'Zumbido', m: 'c:zumbi0', b: { hp: 60, atk: 16, def: 7, spd: 16 }, sk: ['picadura'], h: 1.1 },
    jagu: { n: 'Jaguar sin nombre', m: 'c:jagu2', tint: 'kage', b: { hp: 80, atk: 19, def: 9, spd: 15 }, sk: ['zarpazo'], h: 1.4 },
    linci: { n: 'Lince sin nombre', m: 'c:linci2', tint: 'kage', b: { hp: 74, atk: 18, def: 8, spd: 17 }, sk: ['zarpazo', 'mordisco'], h: 1.3 },
    nessi: { n: 'Serpiente sin nombre', m: 'c:nessi2', tint: 'kage', b: { hp: 92, atk: 15, def: 11, mag: 17, spd: 9 }, sk: ['lodazal', 'olvido'], h: 1.6 },
    koral: { n: 'Coral sin nombre', m: 'c:koral2', tint: 'kage', b: { hp: 86, atk: 14, def: 13, mag: 16, spd: 9 }, sk: ['lodazal'], h: 1.4 },
    galo: { n: 'Gallo sin nombre', m: 'c:galo3', tint: 'kage', b: { hp: 76, atk: 18, def: 9, spd: 14 }, sk: ['picadura', 'zarpazo'], h: 1.4 },
    pegi: { n: 'Pegaso sin nombre', m: 'c:pegi3', tint: 'kage', b: { hp: 82, atk: 17, def: 10, mag: 16, spd: 15 }, sk: ['chispazo', 'zarpazo'], h: 1.6 },
    trolli: { n: 'Trol sin nombre', m: 'c:trolli3', tint: 'kage', b: { hp: 120, atk: 19, def: 14, spd: 6 }, sk: ['pedrada', 'ruido'], h: 1.8 },
    tengu_il: { n: 'Ilusión de cuervo', m: 'tengu', tint: '#9fb0ff', b: { hp: 72, atk: 17, def: 9, mag: 14, spd: 15 }, sk: ['zarpazo', 'esporas'], h: 1.45 },
    kitsu_il: { n: 'Zorro de espejo', m: 'kitsune', tint: '#ffc0f0', b: { hp: 70, atk: 12, def: 8, mag: 19, spd: 15 }, sk: ['chispazo'], h: 1.45 },
    tama: { weak: 'water', charge: { n: 'Mil Arañazos', p: 1.55 }, n: 'Tama, la ladrona', m: 'neko', b: { hp: 120, atk: 20, def: 10, spd: 19 }, sk: ['garra', 'sombra'], pas: ['esquiva'], h: 1.45, boss: 1, k: 1.8, lines: ['¡Miau! ¿Buscaban esto?', 'Nadie atrapa a Tama.'] },
    komaa_f: { weak: 'fire', charge: { n: 'Rugido A', p: 1.55 }, n: 'A, guardián', m: 'komaa', b: { hp: 120, atk: 19, def: 17, spd: 9 }, sk: ['zarpa', 'rugido'], pas: ['cubrir'], h: 1.6, boss: 1, k: 1.7, lines: ['«A»: el principio.', 'Muéstranos tu corazón.'] },
    komaun_f: { weak: 'bolt', charge: { n: 'Rugido Un', p: 1.55 }, n: 'Un, guardián', m: 'komaun', b: { hp: 120, atk: 20, def: 16, spd: 9 }, sk: ['zarpa', 'escudo'], pas: ['contra'], h: 1.6, boss: 1, k: 1.7, lines: ['«Un»: el final.', '…'] },
    sinnombre: { n: 'Aldeano sin nombre', m: 'yukata', tint: 'kage', b: { hp: 80, atk: 16, def: 10, spd: 10 }, sk: ['mordisco'], h: 1.45 },
    sinnombre2: { n: 'Leñador sin nombre', m: 'shafu', tint: 'kage', b: { hp: 95, atk: 18, def: 11, spd: 9 }, sk: ['pedrada'], h: 1.45 },
    zumiank: { weak: 'slash', charge: { n: 'Pisotón Sin Nombre', p: 1.55 }, n: '¿Zumian?', m: 'zumian', tint: 'kage', b: { hp: 140, atk: 17, def: 16, spd: 8 }, sk: ['empuje'], pas: ['cubrir'], h: 1.45, boss: 1, k: 1.5, lines: ['…', '¿Quién… eres?'] },
    reybrote: { weak: 'impact', charge: { n: 'Raíz Devoradora', p: 1.55 }, n: 'Rey Brote', m: 'c:reybrote0', b: { hp: 95, atk: 17, def: 11, mag: 16, spd: 9 }, sk: ['raices', 'mordisco'], boss: 1, k: 2.4, h: 2.3, lines: ['¡Mis raíces se comen los nombres!', 'Grrr…'] },
    olvidra: { weak: 'wind', charge: { n: 'Marea del Olvido', p: 1.55 }, n: 'Olvidra, la Bestia del Olvido', m: 'c:olvidra0', b: { hp: 100, atk: 17, def: 12, mag: 19, spd: 9 }, sk: ['olvido', 'lodazal', 'sanasombra'], boss: 1, k: 2.6, h: 2.4, lines: ['Olvidar es descansar…', 'Duerme. Olvida.', '¿Cómo te llamabas?'] },
    enredo: { weak: 'fire', charge: { n: 'Gran Maraña', p: 1.55 }, n: 'Enredo, el Dragón de las Frases', m: 'c:enredo0', b: { hp: 96, atk: 19, def: 11, mag: 20, spd: 12 }, sk: ['enredar', 'chispazo'], boss: 1, k: 2.6, h: 2.4, lines: ['Palabras, palabras… ¡revueltas!', 'Tu frase no tiene sentido.'] },
    ruidon: { weak: 'water', charge: { n: 'Estruendo', p: 1.55 }, n: 'Ruidón, el Gólem del Ruido', m: 'c:ruidon0', b: { hp: 120, atk: 21, def: 15, spd: 6 }, sk: ['ruido', 'pedrada'], boss: 1, k: 2.7, h: 2.6, lines: ['¡¡RUIDO!!', 'Nadie escucha a nadie.'] },
    mudoni: { weak: 'bolt', charge: { n: 'Grito Mudo', p: 1.55 }, n: 'Mudoni, el Oni del Silencio', m: 'c:mudoni0', b: { hp: 110, atk: 22, def: 13, mag: 20, spd: 10 }, sk: ['callar', 'zarpazo'], boss: 1, k: 2.8, h: 2.5, lines: ['Shhh.', 'Las palabras duelen. Cállate.'] },
    mugon: { weak: 'wind', charge: { n: 'Borrar el Mundo', p: 1.55 }, n: 'Mugon, el Sin Nombre', m: 'monje', tint: 'mugon', b: { hp: 120, atk: 22, def: 14, mag: 24, spd: 13 }, sk: ['borrar', 'tinta'], boss: 1, k: 3.2, h: 1.75, lines: ['Sin nombres no hay dolor.', 'Yo también tuve once años.', 'Tu padre ya no te recuerda. ¿Duele?'] },
    silencio: { weak: 'kotodama', charge: { n: 'Nada', p: 1.75 }, n: 'El Silencio', m: 'c:levi5', tint: 'kage', b: { hp: 140, atk: 23, def: 15, mag: 25, spd: 11 }, sk: ['vacio', 'tinta', 'borrar'], boss: 1, k: 4.2, h: 4, lines: ['…', '……', 'NADA TIENE NOMBRE.'] }
  };

  // ---------------- amuletos (tienda de Tanuki) ----------------
  const OMAMORI = {};
  [['fuerza', 'Fuerza', '力', '#e63946', 'atk', 'ataque'], ['mamori', 'Protección', '守', '#2b6be0', 'def', 'defensa'], ['inochi', 'Vida larga', '命', '#3fae6a', 'hp', 'vida'], ['kaze', 'Viento', '風', '#8fd0ff', 'spd', 'rapidez'], ['chie', 'Sabiduría', '智', '#8a5cc8', 'mag', 'magia']]
    .forEach(([id, n, kan, c, st, w]) => [[1, .1, 120], [2, .2, 480], [3, .3, 1400], [4, .42, 3600]].forEach(([t, v, cost]) => { const k = id + t; OMAMORI[k] = { id: k, n: `Omamori de ${n}${t > 1 ? ' ' + ['', 'I', 'II', 'III', 'IV'][t] : ''}`, kan, c, tier: t, cost, b: { [st]: v }, d: `+${Math.round(v * 100)}% ${w}` }; }));

  // ---------------- lugares (cielo, suelo y piezas del fondo) ----------------
  const PLACES = {
    templo: { sky: 'yuki', floor: '#eef0f6', parts: 'snow', props: [['templo', { z: -12 }], ['toro', { pts: [[-5, -5.5], [5, -5.5]] }], ['pine', { n: 22 }]] },
    fest: { sky: 'matsuri', floor: '#b9a382', parts: 'motes', props: ['puestos', 'farolitos', ['casas', { z: -13, n: 7 }], ['sakura', { n: 12, R0: 16 }], ['toro', { pts: [[-7, -5], [7, -5]] }]] },
    gris: { sky: 'kiri', floor: '#9a968c', dark: 1, P: { zen: '#3a3a4a', mid: '#6a6a7a', hor: '#9a98a8' }, props: [['casas', { z: -12, n: 7 }], ['pine', { n: 18 }]] },
    bosque: { sky: 'yuyake', floor: '#7a8a52', parts: 'motes', props: [['cedar', { n: 44, R0: 8 }], ['rocks', { n: 10 }]] },
    puente: { sky: 'aki', floor: '#8a9a5a', parts: 'momiji', props: [['maple', { n: 30 }], ['lago', { z: -10, w: 60, d: 6 }]] },
    kurama: { sky: 'kiri', floor: '#6f8a5a', props: [['cedar', { n: 50, R0: 9 }], ['templo', { z: -16, s: 1 }], ['toro', { pts: [[-6, -6], [6, -6]] }], ['niebla', { n: 10, f: 60 }]] },
    rio: { sky: 'natsu', floor: '#9ab86a', parts: 'motes', props: [['lago', { z: -8, w: 60, d: 7 }], 'bambu'] },
    inari: { sky: 'aki', floor: '#a8946a', parts: 'momiji', props: ['kurotorii', ['maple', { n: 26, R0: 12 }], ['toro', { pts: [[-8, -5], [8, -5]] }]] },
    gion: { sky: 'matsuri', floor: '#8a8478', parts: 'motes', props: [['casas', { z: -11, n: 8 }], 'farolitos', ['pagoda', { x: 11, z: -17 }]] },
    asakusa: { sky: 'kiri', floor: '#8a8478', dark: 1, P: { zen: '#1a1a2e', mid: '#3a3a5a', hor: '#6a6a8a', glow: '#8a8aff' }, parts: 'motes', props: [['puerta', { z: -10 }], ['pagoda', { x: -11, z: -16 }], 'farolitos'] },
    ryugu: { sky: 'natsu', floor: '#e8dcb8', parts: 'motes', P: { zen: '#03204a', mid: '#0a5a9a', hor: '#5ad0e8', glow: '#a8f0ff', cl: ['#9ae0ff', '#2a6aa8'] }, props: [['templo', { z: -13, roof: 0xc8202a }], ['pagoda', { x: 10, z: -15 }], ['rocks', { n: 14 }]] },
    zojoji: { sky: 'yuki', floor: '#f2f4f8', parts: 'snow', props: [['templo', { z: -13 }], ['pagoda', { x: -10, z: -16 }], ['pine', { n: 20 }], ['toro', { pts: [[-6, -5.5], [6, -5.5]] }]] },
    kodama: { sky: 'haru', floor: '#8fb36a', parts: 'petal', props: [['sakura', { n: 36, R0: 8 }], ['cedar', { n: 14, R0: 18 }]] },
    ladera: { sky: 'yuyake', floor: '#8a7a6a', fuji: 1, parts: 'motes', props: [['rocks', { n: 16 }], ['pine', { n: 14 }]] },
    cima: { sky: 'yuki', floor: '#e8eaf2', parts: 'snow', dark: 1, P: { zen: '#2a2440', mid: '#6a5a8a', hor: '#c8b8d8' }, props: [['torii', { z: -8, s: 2.2 }], ['rocks', { n: 12 }]] },
    silencio: { sky: 'matsuri', floor: '#3a3448', dark: 1, parts: 'motes', P: { zen: '#08040f', mid: '#2a1840', hor: '#5a3a7a', glow: '#b080ff' }, props: [['torii', { z: -9, s: 2.4, c: 0x2a2a3a }]] },
    alba: { sky: 'haru', floor: '#9ac27a', parts: 'petal', fuji: 1, props: [['casas', { z: -12, n: 7 }], ['sakura', { n: 20, R0: 12 }], 'farolitos'] }
  };

  // ---------------- palabras de cada capítulo ----------------
  const WORDS = {
    nakama: { es: 'Compañeros, amigos de verdad', ja: '仲間|nakama', en: 'friends', zh: '伙伴|huǒbàn', fr: 'amis', it: 'amici', pt: 'amigos', nota: 'Los que caminan contigo aunque el camino sea difícil.' },
    yuki: { es: 'Valor', ja: '勇気|yūki', en: 'courage', zh: '勇气|yǒngqì', fr: 'courage', it: 'coraggio', pt: 'coragem', nota: 'No es no tener miedo: es seguir con miedo.' },
    kotoba: { es: 'Palabra', ja: '言葉|kotoba', en: 'word', zh: '话语|huàyǔ', fr: 'mot', it: 'parola', pt: 'palavra', nota: 'Las hojas (ha) que brotan del decir (koto).' },
    mizu: { es: 'Agua', ja: '水|mizu', en: 'water', zh: '水|shuǐ', fr: 'eau', it: 'acqua', pt: 'água', nota: 'El agua recuerda el camino al mar.' },
    shinrai: { es: 'Confianza', ja: '信頼|shinrai', en: 'trust', zh: '信任|xìnrèn', fr: 'confiance', it: 'fiducia', pt: 'confiança', nota: 'Se rompe en un instante y se repara despacio.' },
    kioku: { es: 'Memoria', ja: '記憶|kioku', en: 'memory', zh: '记忆|jìyì', fr: 'mémoire', it: 'memoria', pt: 'memória', nota: 'Lo que fuimos vive en lo que recordamos.' },
    yurusu: { es: 'Perdonar', ja: '許す|yurusu', en: 'to forgive', zh: '原谅|yuánliàng', fr: 'pardonner', it: 'perdonare', pt: 'perdoar', nota: 'Soltar la piedra que llevabas para lanzarla.' },
    nintai: { es: 'Paciencia', ja: '忍耐|nintai', en: 'patience', zh: '耐心|nàixīn', fr: 'patience', it: 'pazienza', pt: 'paciência', nota: 'La marea no corre, y siempre llega.' },
    namae: { es: 'Nombre', ja: '名前|namae', en: 'name', zh: '名字|míngzi', fr: 'nom', it: 'nome', pt: 'nome', nota: 'La primera palabra que alguien dice con amor por ti.' },
    kokoro: { es: 'Corazón', ja: '心|kokoro', en: 'heart', zh: '心|xīn', fr: 'cœur', it: 'cuore', pt: 'coração', nota: 'En japonés, también es la mente y el espíritu.' },
    kibo: { es: 'Esperanza', ja: '希望|kibō', en: 'hope', zh: '希望|xīwàng', fr: 'espoir', it: 'speranza', pt: 'esperança', nota: 'Una linterna pequeña en una noche grande.' },
    kotodama: { es: 'El espíritu que vive en las palabras', ja: '言霊|kotodama', en: 'the spirit of words', zh: '言灵|yánlíng', fr: "l'esprit des mots", it: "lo spirito delle parole", pt: 'o espírito das palavras', nota: 'Lo que dices con el corazón puede cambiar el mundo.' }
  };

  const NIGHTS = [
    { id: 1, kan: '一', t: 'Primera noche: La chispa', sub: 'Un pueblo sin nombre y un niño con una espada sin filo' },
    { id: 2, kan: '二', t: 'Segunda noche: La ceniza', sub: 'Amigos, secretos y el precio de una palabra' },
    { id: 3, kan: '三', t: 'Tercera noche: El nombre', sub: 'Lo que se pierde, lo que se recuerda' }
  ];

  // ---------------- la historia ----------------
  // Cada capítulo: beats = momentos en orden (escena o batalla); paths = senderos para entrenar.
  const F = (k, lv, r = 0, c = 1) => [k, lv, r, c];
  const CHAPTERS = [
    // ===================== PRIMERA NOCHE =====================
    { t: 'Linternas de Hoshimura', place: 'Hoshimura', place0: 'fest', kan: '灯', c: '#e8a23a', lv: 2, night: 1, word: 'nakama',
      sum: 'Kaito, hijo del herrero, prefiere la espada a las palabras. Esta noche es el festival de las linternas.',
      beats: [
        { t: 'Prólogo: el templo en la nieve', scene: [
          ['set', 'templo'], ['cast', [['monje', 1.4, 0, -.7], ['grulla', -2.6, .3, .9]]], ['cam', 'wide'],
          ['video', 'intro'], ['title', 'El Nombre del Silencio', 'Kotodama'],
          ['narr', 'Hay un templo en la ladera del Fuji donde la nieve cae tan despacio que parece pensar antes de tocar el suelo.'],
          ['narr', 'Ahí vive un monje que escribe goshuin para los viajeros. Nadie sabe su nombre. Nadie se lo ha preguntado en muchos años.'],
          ['move', 'grulla', -1.2, .4, 1.6],
          ['say', 'grulla', 'Disculpe la hora, maestro. Soy una grulla de papel: recojo historias verdaderas antes de que se borren.'],
          ['say', 'grulla', 'En los pueblos cuentan que hubo un niño que derrotó al Silencio. Algunos dicen que ese niño se hizo monje.'],
          ['say', 'monje', 'Los pueblos cuentan muchas cosas. Casi todas son mentira, y las mejores son mentiras hermosas.'],
          ['say', 'grulla', 'Yo no vine por una mentira hermosa. Vine por la verdad.', 'focus'],
          ['say', 'monje', '…La verdad es más larga y menos bonita. Necesitaré tres noches. Ni una más.'],
          ['say', 'monje', 'Siéntate junto al fuego. Empezaré por el final de mi infancia, que fue una noche de linternas.'],
          ['wait', 400]] },
        { t: 'El festival de las linternas', scene: [
          ['set', 'fest'], ['cast', [['kaito', -1.6, .2], ['zumian', .1, .8, -.3], ['ino', 1.7, .1, -.7], ['hozan', 3.4, -1.2, -1.1]]], ['cam', 'wide'],
          ['narr', 'Hoshimura era un pueblo pequeño, con un río, un templo y un herrero que hacía las mejores espadas de la provincia. Ese herrero era mi padre.'],
          ['say', 'zumian', '¡Kaito! ¡Ino! Ya prendieron las linternas del puente. ¡Y hay *takoyaki*!', 'happy'], ['act', 'zumian', 'jump'],
          ['say', 'ino', 'Comiste tres platos de *dango* hace diez minutos, Zumian.'],
          ['say', 'zumian', 'Un luchador de sumo necesita fuerza. Y la fuerza se hace con *takoyaki*. Es ciencia.'],
          ['say', 'kaito', 'Yo no vine por comida. Mi padre dijo que hoy terminaría mi espada. ¡Mi primera espada de verdad!', 'happy'],
          ['say', 'hozan', 'Kaito. ¿Otra vez faltaste a la clase de palabras?'],
          ['say', 'kaito', 'Maestro Hōzan… las palabras no detienen a un bandido. Una espada sí.'],
          ['say', 'hozan', 'Cada cosa en este mundo tiene un nombre verdadero. El río, el viento, tú. Quien dice un nombre con el corazón puede despertar su espíritu. Eso es el *kotodama*.'],
          ['say', 'hozan', 'La espada corta lo que tiene enfrente. La palabra llega hasta donde la espada no alcanza.'],
          ['say', 'kaito', '…Sí, maestro.', 'sad'],
          ['narr', 'No le creí. Tenía once años y pensaba que el mundo se arreglaba a golpes. Tardé mucho en aprender lo contrario.'],
          ['word', 'nakama'],
          ['say', 'ino', '¡Shh! ¿Oyeron eso? Algo se mueve detrás de los puestos…', 'focus'],
          ['fx', 'kage', 'ino']] },
        { t: 'Sombras entre los puestos', battle: { place: 'fest', t: 'Sombras entre los puestos', foes: [F('brote', 1, 0, 0), F('brote', 1, 0, 2)],
          intro: [['say', 'kaito', '¿Ino? ¿Zumian? …Se quedaron atrás, en el puesto de dango.', 'focus'], ['say', 'kaito', 'Está bien. Puedo solo. Soy hijo de herrero.', 'angry']],
          events: [{ round: 2, scene: [['say', 'zumian', '¡Kaito! ¡No te vayas a pelear sin mí! ¡Shiko! ¡Pisotón para espantar malos espíritus!']], join: [['zumian', 0, 0]] }] } },
        { t: 'La noche sin sonido', scene: [
          ['set', 'fest'], ['cast', [['kaito', -2.4, .4], ['zumian', -1.2, 1, .4], ['ino', -3.2, -.4, .6], ['padre', 1, -.2, -1.2], ['hozan', 2.6, .8, -1], ['ume', 3.8, -1, -.9]]], ['cam', 'wide'],
          ['join', 'zumian'], ['say', 'padre', '¡Kaito! ¿Estás bien? Esas cosas salieron del bosque…'],
          ['video', 'hoshimura'], ['narr', 'Entonces se apagó el sonido. No el ruido: el sonido. Los tambores siguieron golpeando y no se oía nada. La gente abría la boca y no salía nada.'],
          ['fx', 'gong'], ['cast', [['kaito', -2.4, .4], ['zumian', -1.2, 1, .4], ['ino', -3.2, -.4, .6], ['padre', 0, .2, 1.2], ['hozan', 2.4, 1, -1], ['ume', 3.8, -1, -.9], ['mugon', 4.6, 0, -1.4]]],
          ['fx', 'kage', 'mugon'], ['cam', 'low', 4],
          ['say', 'mugon', 'Hoshimura. Un nombre pequeño. Pesa tan poco.'],
          ['say', 'hozan', '…Ren. Eras tú. Tú eras mi mejor alumno.', 'sad'],
          ['say', 'mugon', 'Ese nombre ya no existe, maestro. Yo me lo quité. Ahora soy Mugon: el que no tiene palabras.'],
          ['say', 'mugon', 'Duerme, Hoshimura. Olvida que fuiste.'],
          ['fx', 'piedra', 'ume'], ['say', 'kaito', '¡Señora Ume! ¡Se está volviendo de piedra!', 'shock'],
          ['say', 'padre', 'Kaito, escúchame. Tu espada no está terminada. No tiene filo todavía… pero tiene nombre. Se llama *Kotonoha*.'],
          ['say', 'padre', 'Una hoja que no corta tiene que aprender a hablar. Prométeme que…'],
          ['fx', 'kage', 'padre'],
          ['say', 'padre', '…¿Quién eres tú, niño? ¿Por qué lloras?', 'sad'],
          ['say', 'kaito', 'Papá… soy yo. ¡Soy Kaito! ¡PAPÁ!', 'cry'],
          ['fx', 'piedra', 'padre'],
          ['narr', 'Mi padre me miró como se mira a un desconocido. Luego dejó de mirar. Esa fue la última vez que vi sus ojos.'],
          ['say', 'hozan', '¡Ino, Zumian! Llévenselo. Yo detendré la puerta del templo. ¡Corran y no miren atrás!', 'angry'],
          ['say', 'ino', '¡Kaito, vámonos! ¡Ahora!']] },
        { t: 'Huir de Hoshimura', battle: { place: 'gris', t: 'Huir de Hoshimura', foes: [F('brote', 2, 0, 0), F('zumbi', 2, 0, 2), F('chispa', 2, 1, 1)],
          intro: [['say', 'zumian', '¡Están por todos lados! ¿Dónde está Ino?', 'wow']],
          events: [{ round: 2, scene: [['say', 'ino', '¡Aquí! Fui por mi lanza. Un jabalí guardián nunca deja atrás a su manada.'], ['say', 'kaito', '¡Ino!', 'happy']], join: [['ino', 0, 2]] }] },
          after: [['set', 'bosque'], ['cast', [['kaito', -1.4, .3], ['zumian', 0, .9, -.4], ['ino', 1.3, -.1, -.8]]], ['cam', 'wide'], ['join', 'ino'],
            ['narr', 'Corrimos hasta que el pueblo fue una mancha gris detrás de los árboles. Cuando miré atrás, no lo encontré. No porque estuviera lejos.'],
            ['say', 'ino', 'Kaito… ¿cómo se llamaba nuestro pueblo?', 'sad'],
            ['say', 'kaito', 'Se llamaba… se llamaba…', 'cry'],
            ['narr', 'Lo había borrado. Hasta de nosotros. Solo me quedó una espada sin filo y una palabra que no entendía: *Kotonoha*.']] }
      ],
      paths: [{ t: 'Linternas apagadas', foes: [F('brote', 2), F('lodo', 2, 1, 0), F('brote', 1, 0, 2)] }, { t: 'El puente del festival', foes: [F('chispa', 3), F('zumbi', 2, 0, 0), F('hongo', 2, 1, 2)] }] },

    { t: 'El camino de ceniza', place: 'Bosque de cedros', place0: 'bosque', kan: '灰', c: '#a86a4a', lv: 4, night: 1, word: 'yuki',
      sum: 'Tres niños solos en el bosque. Kaito solo piensa en una cosa: venganza.',
      beats: [
        { t: 'Tres niños en el bosque', scene: [
          ['set', 'bosque'], ['cast', [['kaito', -2, .2], ['zumian', -.2, 1, .2], ['ino', 1.6, -.2, -.7]]], ['cam', 'wide'],
          ['say', 'kaito', 'Voy a encontrarlo. A ese Mugon. Y le voy a quitar todo lo que nos quitó.', 'angry'],
          ['say', 'ino', '¿Con qué? ¿Con una espada que no corta?'],
          ['say', 'kaito', '¡Con lo que sea, Ino! ¡Tú no viste a tu padre volverse piedra!', 'angry'],
          ['say', 'ino', '…No. Yo no tengo padre que ver, Kaito. Nunca lo tuve. Los jabalíes guardianes nacemos en el monte y nos cuidamos solos.', 'sad'],
          ['say', 'zumian', 'Bueno, bueno. Nadie piensa bien con hambre. Tengo tres *onigiri*. Bueno… dos. Uno se me cayó. Bueno, me lo comí.', 'happy'],
          ['narr', 'Zumian siempre hacía eso: cuando todo se rompía, sacaba comida y un chiste malo. Tardé años en entender que era su manera de ser valiente.'],
          ['say', 'zumian', 'En el establo de sumo me decían que era demasiado pequeño para luchar. ¿Saben qué hice? Cien *shiko* cada mañana. Mil. Hasta que dejaron de decirlo.'],
          ['say', 'zumian', 'No sé cómo se encuentra a un tipo sin nombre. Pero sé que se empieza dando un paso.'],
          ['word', 'yuki']] },
        { t: 'Bosque de cedros', battle: { place: 'bosque', t: 'Bosque de cedros', foes: [F('hongo', 3, 0, 0), F('jagu', 3, 0, 2), F('hongo', 3, 1, 1)] } },
        { t: 'El viajero del camino', scene: [
          ['set', 'puente'], ['cast', [['kaito', -2.2, .3], ['zumian', -.9, .9, .3], ['ino', -3.2, -.4, .5], ['mono', 2, 0, -1]]], ['cam', 'wide'],
          ['say', 'mono', '¡Uh, uh! ¿Niños solos en el camino de ceniza? ¿Acaso buscan morir o buscan al Sin Nombre?'],
          ['say', 'kaito', '¿Sabes dónde está?', 'focus'],
          ['say', 'mono', 'Nadie sabe dónde está. Pero en el monte Kurama vive un tengu cuervo que enseñó la espada al gran Yoshitsune. Dicen que ese tengu conoció a Mugon antes de que perdiera el nombre.'],
          ['say', 'mono', 'Eso sí: el puente está lleno de sombras. Yo que ustedes iría con cuidado. ¡Uh, uh!'],
          ['move', 'mono', 6, -1, 4]] },
        { t: 'Emboscada en el puente', battle: { place: 'puente', t: 'Emboscada en el puente', foes: [F('roca', 3, 0, 1), F('chispa', 3, 1, 0), F('zumbi', 4, 0, 2), F('brote', 3, 1, 2)] } },
        { t: 'El Rey Brote', battle: { place: 'bosque', t: 'El Rey Brote', boss: 1, foes: [F('reybrote', 5, 0, 1), F('brote', 4, 1, 0), F('brote', 4, 1, 2)],
          intro: [['say', 'reybrote', '¡Grrr! ¡Niños con nombre! ¡Qué rico huelen sus nombres!'], ['say', 'kaito', '¡Ino, Zumian! ¡Yo voy primero!', 'angry']],
          events: [{ at: .5, scene: [['say', 'ino', '¡Kaito, no te adelantes solo! ¡Somos un equipo!'], ['say', 'kaito', '¡No necesito ayuda!', 'angry']] }] },
          after: [['set', 'bosque'], ['cast', [['kaito', -1.6, .3], ['zumian', 0, .9, -.4], ['ino', 1.2, 0, -.9]]], ['cam', 'wide'],
            ['say', 'ino', 'Te lanzaste solo contra esa cosa. Si Zumian no te cubre, te habría tragado.', 'angry'],
            ['say', 'kaito', 'Le habría ganado.'],
            ['say', 'ino', 'La venganza no te deja ver, Kaito. Ni a él ni a nosotros.'],
            ['narr', 'Ino tenía razón, y por eso me enojé más. Esa noche no le hablé. Fue la primera de muchas noches en que fui un tonto.']] }
      ],
      paths: [{ t: 'Cedros oscuros', foes: [F('hongo', 4), F('jagu', 4, 0, 0), F('lodo', 3, 1, 1)] }, { t: 'Orillas de ceniza', foes: [F('roca', 5), F('chispa', 4, 1, 0), F('chispa', 4, 1, 2)] }, { t: 'Nido de zumbidos', foes: [F('zumbi', 5, 0, 0), F('zumbi', 5, 0, 2), F('zumbi', 4, 1, 1)] }] },

    { t: 'Las alas de Kurama', place: 'Monte Kurama', place0: 'kurama', kan: '翼', c: '#5a6aa8', lv: 6, night: 1, word: 'kotoba',
      sum: 'En la niebla del monte Kurama vive Kurogane, un maestro tengu que conoció a Mugon.',
      beats: [
        { t: 'Mil escalones de niebla', scene: [
          ['set', 'kurama'], ['cast', [['kaito', -2.6, .3], ['zumian', -1.4, 1, .3], ['ino', -3.4, -.4, .5], ['tengu', 2.4, -.4, -1.3]]], ['cam', 'wide'],
          ['say', 'tengu', 'Tres niños, mil escalones y ni uno solo se quejó. Bueno, el gordito se quejó un poco.'],
          ['say', 'zumian', '¡No soy gordito! Soy… ¡denso!'],
          ['say', 'kaito', 'Maestro Kurogane. Quiero aprender a pelear. Quiero derrotar a Mugon.', 'focus'],
          ['say', 'tengu', '¿Con esa espada? A ver. Muéstramela.'],
          ['say', 'tengu', 'Ja. No tiene filo. Tu padre te dio una espada que no corta. Qué hombre tan sabio.'],
          ['say', 'kaito', '¡No se burle de mi padre!', 'angry'],
          ['say', 'tengu', 'No me burlo. Lo admiro. Pero primero veamos si mereces que te enseñe. ¡Peleen contra mis sombras!'],
          ['fx', 'kage', 'tengu']] },
        { t: 'La prueba del cuervo', battle: { place: 'kurama', t: 'La prueba del cuervo', foes: [F('tengu_il', 5, 0, 0), F('tengu_il', 5, 0, 2), F('tengu_il', 6, 1, 1)] } },
        { t: 'La palabra y la espada', scene: [
          ['set', 'kurama'], ['cast', [['kaito', -2, .3], ['zumian', -.8, 1, .3], ['ino', -3, -.4, .5], ['tengu', 1.8, -.2, -1.2]]], ['cam', 'wide'],
          ['say', 'tengu', 'Pelean como tres piedras que ruedan juntas por casualidad. Pero ruedan. Eso ya es algo.'],
          ['say', 'tengu', 'Conocí a Mugon cuando se llamaba Ren. Era el alumno más brillante de Hōzan. Podía hablar con el viento y el viento le contestaba.'],
          ['say', 'kaito', '¿Y qué le pasó?'],
          ['say', 'tengu', 'Eso no me toca contarlo a mí. Te toca descubrirlo. Ahora escucha bien, porque solo lo diré una vez.'],
          ['say', 'tengu', 'La espada corta. Pero la palabra sana… o destruye. Mugon destruye con palabras. Tú tendrás que aprender a sanar con ellas.'],
          ['say', 'tengu', 'Cuando ustedes pelean juntos, se junta un poder entre ustedes: el *kotodama*. Cuando esté lleno, uno de ustedes podrá decir su palabra verdadera.'],
          ['fx', 'kanji', 'kaito', '言', '#ffcf4a'],
          ['word', 'kotoba'],
          ['say', 'tengu', 'Probémoslo. Esta vez el poder ya está lleno. Toca el sello dorado de *kotodama* cuando quieras usarlo.']] },
        { t: 'Primer Kotodama', battle: { place: 'kurama', t: 'Primer Kotodama', tutorialK: 1, foes: [F('hongo', 5, 0, 0), F('roca', 6, 0, 1), F('zumbi', 6, 1, 2)],
          intro: [['say', 'tengu', 'Abajo, a la derecha: el sello 言霊. Tócalo y elige quién lo usa.']] } },
        { t: 'El cuervo se une', scene: [
          ['set', 'kurama'], ['cast', [['kaito', -1.8, .3], ['zumian', -.6, 1, .3], ['ino', -2.8, -.4, .5], ['tengu', 1.4, -.1, -1.2]]], ['cam', 'wide'],
          ['say', 'tengu', 'Bien. Muy bien. Hace cien años que no bajaba de esta montaña. Mis alas se están oxidando.'],
          ['say', 'tengu', 'Iré con ustedes. No por ti, Kaito. Por Ren. Alguien tiene que recordarle quién fue.'],
          ['join', 'tengu'],
          ['say', 'tengu', 'Primera parada: el río del Kappa. Dicen que una bestia se comió su nombre y que el agua ya no recuerda hacia dónde correr.']] }
      ],
      paths: [{ t: 'Escalones de niebla', foes: [F('tengu_il', 6), F('hongo', 6, 1, 0), F('hongo', 6, 1, 2)] }, { t: 'Raíces de Kurama', foes: [F('linci', 7), F('jagu', 6, 0, 0), F('roca', 6, 1, 1)] }, { t: 'Duelo de plumas', foes: [F('tengu_il', 7, 0, 0), F('tengu_il', 7, 0, 2), F('zumbi', 7, 1, 1)] }] },

    { t: 'El río sin nombre', place: 'Río Kamo', place0: 'rio', kan: '川', c: '#3a9ad8', lv: 8, night: 1, word: 'mizu',
      sum: 'El río se quedó quieto: olvidó hacia dónde correr. Un kappa llora en la orilla.',
      beats: [
        { t: 'Un kappa llorando', scene: [
          ['set', 'rio'], ['cast', [['kaito', -2.6, .3], ['zumian', -1.4, 1, .3], ['ino', -3.4, -.4, .5], ['tengu', -2, -1.2, .5], ['kappa', 2, 0, -1.3]]], ['cam', 'wide'],
          ['say', 'kappa', 'Snif… snif… mi río… mi río ya no canta.', 'cry'],
          ['say', 'zumian', 'Oye, amigo. Toma, un pepino. Dicen que a los kappa les encantan.'],
          ['say', 'kappa', '¿Un pepino? …Gracias. Me llamo Kawatarō. Cuido este río desde hace trescientos años.'],
          ['say', 'kappa', 'Hace tres lunas vino una bestia enorme. Olvidra. Se tragó el nombre del río y el agua se quedó quieta. Los peces olvidaron nadar. Las ranas olvidaron cantar.'],
          ['say', 'kaito', 'Nosotros también perdimos el nombre de nuestro pueblo. Lo vamos a recuperar. El tuyo también.'],
          ['narr', 'Fue la primera vez que dije «nosotros» sin darme cuenta. Ino lo notó. No dijo nada, pero sonrió.'],
          ['word', 'mizu']] },
        { t: 'Lodo en la orilla', battle: { place: 'rio', t: 'Lodo en la orilla', foes: [F('lodo', 7, 0, 0), F('nessi', 7, 1, 1), F('lodo', 7, 0, 2)] } },
        { t: 'Olvidra, la Bestia del Olvido', battle: { place: 'rio', t: 'Olvidra', sub: 'La Bestia del Olvido', boss: 1, foes: [F('olvidra', 9, 0, 1), F('lodo', 8, 1, 0), F('nessi', 8, 1, 2)], guest: [['kappa', 8, 1, 2]],
          intro: [['say', 'olvidra', 'Ahhh… niños cansados. ¿No quieren descansar? Olvidar es descansar.'], ['say', 'kappa', '¡Te ayudo! ¡Mi agua sana!']],
          events: [{ at: .5, scene: [['say', 'olvidra', 'Duerme… olvida a tu padre. Olvida su voz. ¿No dolería menos?'], ['say', 'kaito', '…Sí. Dolería menos.', 'sad'], ['say', 'kaito', 'Pero entonces ya no sería mío. ¡No!', 'angry']], k100: 1 }] },
          after: [['set', 'rio'], ['cast', [['kaito', -2, .3], ['zumian', -.8, 1, .3], ['ino', -3, -.4, .5], ['tengu', -1.6, -1.2, .5], ['kappa', 1.6, 0, -1.2]]], ['cam', 'wide'],
            ['say', 'tengu', 'Dilo, Kawatarō. Di el nombre de tu río. Con el corazón.'],
            ['say', 'kappa', '…Kamo. ¡Kamogawa! ¡Río de los patos salvajes!', 'happy'],
            ['fx', 'luz', 'kappa'],
            ['narr', 'Y el agua se acordó. Primero un murmullo, luego un canto. Los peces saltaron como si despertaran de un sueño largo.'],
            ['say', 'kappa', 'Iré con ustedes. Mi agua cura heridas. Y un kappa nunca olvida un favor… ni un pepino.'],
            ['join', 'kappa']] },
        { t: 'Fin de la primera noche', scene: [
          ['set', 'templo'], ['cast', [['monje', 1.4, 0, -.7], ['grulla', -1.2, .4, .9]]], ['cam', 'wide'],
          ['say', 'monje', 'Y esa fue la primera noche. Un río que volvió a cantar. Un niño que empezaba a decir «nosotros».'],
          ['say', 'grulla', '¿Y el pueblo? ¿Recuperaron el nombre de su pueblo?'],
          ['say', 'monje', 'Todavía no. Las cosas que más queremos son las que más tardan en volver.'],
          ['say', 'monje', 'Ve a dormir, grulla. Mañana te contaré sobre una zorra que mentía, una bailarina que espiaba… y sobre el día en que aprendí a perdonar.'],
          ['fx', 'gong']] }
      ],
      paths: [{ t: 'Juncos callados', foes: [F('lodo', 8), F('nessi', 8, 1, 0), F('lodo', 7, 0, 2)] }, { t: 'Bambú sin viento', foes: [F('linci', 8, 0, 0), F('jagu', 8, 0, 2), F('hongo', 8, 1, 1)] }, { t: 'Charcas del olvido', foes: [F('nessi', 9), F('nessi', 8, 1, 0), F('lodo', 9, 1, 2)] }] },

    // ===================== SEGUNDA NOCHE =====================
    { t: 'Mil puertas', place: 'Fushimi Inari', place0: 'inari', kan: '狐', c: '#ff7a3a', lv: 10, night: 2, word: 'shinrai',
      sum: 'Los torii rojos no terminan nunca. Alguien los está haciendo caminar en círculos.',
      beats: [
        { t: 'Segunda noche', scene: [
          ['set', 'templo'], ['cast', [['monje', 1.4, 0, -.7], ['grulla', -1.2, .4, .9]]], ['cam', 'wide'],
          ['say', 'grulla', 'Volví, maestro. Traje té. Dijo que hoy habría una zorra mentirosa.'],
          ['say', 'monje', 'Hoshi. Sí. Era la criatura más mentirosa y más leal que he conocido. Las dos cosas a la vez.']] },
        { t: 'Los torii que no terminan', scene: [
          ['set', 'inari'], ['cast', [['kaito', -2.4, .3], ['zumian', -1.2, 1, .3], ['ino', -3.2, -.4, .5], ['tengu', -2, -1.2, .5], ['kappa', -.6, -1, .4], ['kitsune', 2.6, 0, -1.2]]], ['cam', 'wide'],
          ['say', 'ino', 'Ya pasamos este torii. Tiene la misma mancha. Llevamos una hora dando vueltas.'],
          ['say', 'kitsune', 'Jijiji. ¿Perdidos, viajeros? Yo conozco el camino. Solo cuesta… mmm… un nombre.'],
          ['say', 'tengu', 'Una kitsune. No le crean nada.'],
          ['say', 'kitsune', '¡Qué grosero! Me llamo Hoshi. Soy mensajera del gran Inari. Bueno, lo era. Bueno… ¡peleen con mis reflejos y hablamos!'],
          ['fx', 'kage', 'kitsune']] },
        { t: 'Zorros de espejo', battle: { place: 'inari', t: 'Zorros de espejo', foes: [F('kitsu_il', 9, 0, 0), F('kitsu_il', 9, 0, 2), F('kitsu_il', 10, 1, 1)] } },
        { t: 'Una zorra con una sola cola', scene: [
          ['set', 'inari'], ['cast', [['kaito', -2, .3], ['zumian', -.8, 1, .3], ['ino', -3, -.4, .5], ['kitsune', 1.8, 0, -1.2]]], ['cam', 'wide'],
          ['say', 'kitsune', 'Está bien, está bien. Ganaron. Les diré la verdad… casi toda.'],
          ['say', 'kitsune', 'Una kitsune gana una cola por cada cien años de sabiduría. Yo tenía tres. Ahora tengo una. Las otras… las perdí.'],
          ['say', 'kaito', '¿Cómo se pierde una cola?'],
          ['say', 'kitsune', 'Apostándola. Jugando. Fui tonta. No importa. ¡Los acompaño! Conozco atajos por todo Kioto.', 'happy'],
          ['say', 'ino', '…Está mintiendo. Lo huelo.'],
          ['say', 'zumian', 'Todos mentimos un poquito cuando algo nos duele, Ino. Dale una oportunidad.'],
          ['join', 'kitsune'], ['word', 'shinrai']] },
        { t: 'Zumbido en las puertas', battle: { place: 'inari', t: 'Zumbido en las puertas', foes: [F('zumbi', 10, 0, 0), F('zumbi', 10, 0, 2), F('chispa', 10, 1, 1), F('pegi', 10, 1, 0)] },
          after: [['set', 'inari'], ['cast', [['kaito', -2, .3], ['kitsune', 1.4, 0, -1.2], ['ino', -.6, -.5, .5]]], ['cam', 'wide'],
            ['say', 'kitsune', '…Hay algo que no les dije.', 'sad'],
            ['say', 'kitsune', 'Hace un año vino un monje triste. Me preguntó cómo se borra un nombre. Le dije el secreto de los zorros a cambio de dos colas.'],
            ['say', 'kitsune', 'Yo le enseñé a Mugon a borrar. Todo lo que le pasó a tu pueblo… empezó conmigo.', 'cry'],
            ['say', 'kaito', '…', 'angry'],
            ['say', 'ino', 'Kaito.'],
            ['say', 'kaito', 'Lo sé, Ino. Lo sé. …No te voy a perdonar hoy, Hoshi. Pero tampoco te voy a dejar sola en el camino.'],
            ['narr', 'No era perdón todavía. Pero era la primera vez que mi enojo me dejaba un espacio para pensar.']] }
      ],
      paths: [{ t: 'Torii del zorro', foes: [F('kitsu_il', 10), F('kitsu_il', 10, 1, 0), F('zumbi', 10, 0, 2)] }, { t: 'Arces del santuario', foes: [F('galo', 11), F('linci', 10, 0, 0), F('chispa', 10, 1, 2)] }, { t: 'Cumbre de Inari', foes: [F('pegi', 11, 1, 1), F('jagu', 11, 0, 0), F('jagu', 11, 0, 2)] }] },

    { t: 'Gion de noche', place: 'Gion, Kioto', place0: 'gion', kan: '舞', c: '#e0488a', lv: 12, night: 2, word: 'kioku',
      sum: 'Una maiko que espía y una gata ladrona saben quién fue Mugon antes de perder su nombre.',
      beats: [
        { t: 'Linternas de Gion', scene: [
          ['set', 'gion'], ['cast', [['kaito', -2.4, .3], ['zumian', -1.2, 1, .3], ['ino', -3.2, -.4, .5], ['kitsune', -.6, -1, .4], ['geisha', 2.4, -.2, -1.2]]], ['cam', 'wide'],
          ['say', 'geisha', 'Buenas noches. Ustedes deben ser los niños que derrotaron a Olvidra. En Gion las noticias corren más rápido que las *geta*.'],
          ['say', 'geisha', 'Me llamo Kiyo. De día bailo. De noche escucho. Y escuché que alguien les robó algo hace un rato.'],
          ['say', 'zumian', '¡Mis *onigiri*! ¡Mi bolsa no está!', 'shock'],
          ['say', 'geisha', 'Tama, la nekomata. Roba todo lo que brilla y lo que huele rico. Está en los tejados.']] },
        { t: 'Ladrona en los tejados', battle: { place: 'gion', t: 'Ladrona en los tejados', foes: [F('tama', 11, 0, 1), F('zumbi', 11, 1, 0), F('zumbi', 11, 1, 2)] },
          after: [['set', 'gion'], ['cast', [['kaito', -2, .3], ['zumian', -.8, 1, .3], ['neko', 1.6, 0, -1.2], ['geisha', 3, -.8, -1.2]]], ['cam', 'wide'],
            ['say', 'neko', 'Bah. Tómala. Tus *onigiri* estaban aplastados de todos modos.'],
            ['say', 'zumian', 'Si tenías hambre, solo tenías que pedirlo. Toma, el de salmón es el mejor.', 'happy'],
            ['say', 'neko', '…¿Me lo regalas? Nadie me regala nada. Los gatos de dos colas asustan a la gente.'],
            ['say', 'neko', 'Está bien. Iré con ustedes. Pero solo porque el gordito cocina bien.'],
            ['join', 'neko']] },
        { t: 'La historia de Ren', scene: [
          ['set', 'gion'], ['cast', [['kaito', -2.2, .3], ['ino', -3, -.4, .5], ['tengu', -1, -1.2, .4], ['geisha', 1.6, 0, -1.2]]], ['cam', 'wide'],
          ['say', 'geisha', 'Les contaré una historia. Las maiko aprendemos a contar historias con el abanico. Pero esta la contaré con la voz.'],
          ['video', 'sora'], ['say', 'geisha', 'Ren era monje del templo de Hōzan. Se casó joven, y tuvo una hija. Se llamaba Sora: «cielo». Reía tan fuerte que los pájaros se callaban para escucharla.'],
          ['say', 'geisha', 'Un invierno, Sora enfermó de fiebre. Ren le pidió a Hōzan que usara el *kotodama* para salvarla. Hōzan lloró, pero le dijo la verdad: ninguna palabra puede deshacer la muerte.'],
          ['say', 'geisha', 'Sora murió en primavera. Y Ren, para que dejara de dolerle, hizo lo más terrible que puede hacer un hombre que ama las palabras…'],
          ['say', 'geisha', 'Se borró a sí mismo el nombre de su hija. Y cuando ya no pudo recordarla, quiso que nadie tuviera que recordar nada. Que el mundo entero dejara de doler.'],
          ['say', 'kaito', '…Él solo quería que dejara de doler.', 'sad'],
          ['narr', 'Esa noche entendí algo horrible: yo también lo había pensado. En la orilla del río, con Olvidra. Yo también quise olvidar a mi padre para que dejara de doler.'],
          ['say', 'geisha', 'Mi abanico es de ustedes. Quiero ver a alguien vencer al Silencio sin volverse silencio.'],
          ['join', 'geisha'], ['word', 'kioku']] },
        { t: 'Enredo, el Dragón de las Frases', battle: { place: 'gion', t: 'Enredo', sub: 'El Dragón de las Frases', boss: 1, foes: [F('enredo', 13, 0, 1), F('chispa', 12, 1, 0), F('chispa', 12, 1, 2), F('galo', 12, 0, 0)],
          intro: [['say', 'enredo', '¡Frases revueltas, palabras perdidas! ¿Cómo van a decir su kotodama si no saben ni hablar?'], ['say', 'geisha', 'Cuidado: si te enreda, te quedarás callado unos turnos.']] },
          after: [['set', 'gion'], ['cast', [['kaito', -1.6, .3], ['geisha', .4, -.2, -1.2], ['ino', -2.6, -.4, .5]]], ['cam', 'wide'],
            ['narr', 'Cuando Enredo cayó, de su boca salió una hoja de papel negro, suave como ceniza. Tenía un dibujo de niña: una casa, un sol, dos personas de la mano.'],
            ['say', 'geisha', 'Aquí dice algo… «Papá, no olvides mi nombre».', 'sad'],
            ['say', 'kaito', 'Es de Sora. Mugon usa sus páginas para crear a sus bestias… y ni siquiera sabe lo que está destruyendo.'],
            ['narr', 'Guardé esa hoja en mi kimono, junto a mi corazón. No sabía por qué. Ahora sé que fue lo más importante que hice en toda la historia.']] }
      ],
      paths: [{ t: 'Callejón de Hanamikoji', foes: [F('galo', 12), F('zumbi', 12, 0, 0), F('chispa', 12, 1, 2)] }, { t: 'Tejados de Gion', foes: [F('linci', 13), F('pegi', 12, 1, 0), F('linci', 12, 0, 2)] }, { t: 'Pagoda de Yasaka', foes: [F('trolli', 13), F('chispa', 13, 1, 0), F('chispa', 13, 1, 2)] }] },

    { t: 'El tambor roto', place: 'Asakusa', place0: 'asakusa', kan: '雷', c: '#f2b51e', lv: 14, night: 2, word: 'yurusu',
      sum: 'Ruidón rompió el tambor de Raijin, y las tormentas ya no obedecen a nadie.',
      beats: [
        { t: 'La puerta del trueno', scene: [
          ['set', 'asakusa'], ['cast', [['kaito', -2.4, .3], ['zumian', -1.2, 1, .3], ['ino', -3.2, -.4, .5], ['tengu', -2, -1.2, .5], ['raijin', 2.4, -.2, -1.2]]], ['cam', 'wide'], ['fx', 'gong'],
          ['say', 'raijin', '¡¡MI TAMBOR!! ¡Un gólem de piedra lo rompió y ahora los rayos caen donde quieren!', 'angry'],
          ['say', 'raijin', 'Si encuentran a esa bestia, ¡aplástenla! ¡Y tráiganme los pedazos de mi tambor!'],
          ['say', 'tengu', 'Raijin siempre fue gritón. Pero tiene razón: con el cielo así, Mugon puede caminar entre las tormentas sin que nadie lo vea.']] },
        { t: 'Tormenta en Kaminarimon', battle: { place: 'asakusa', t: 'Tormenta en Kaminarimon', foes: [F('zumbi', 13, 0, 0), F('chispa', 13, 1, 1), F('pegi', 14, 1, 0), F('galo', 13, 0, 2)] } },
        { t: 'Ruidón, el Gólem del Ruido', battle: { place: 'asakusa', t: 'Ruidón', sub: 'El Gólem del Ruido', boss: 1, foes: [F('ruidon', 15, 0, 1), F('roca', 14, 0, 0), F('roca', 14, 0, 2)],
          intro: [['say', 'ruidon', '¡¡¡RUIDO!!! ¡¡NADIE ESCUCHA A NADIE!!'], ['say', 'zumian', '¡Mis orejas!']] },
          after: [['set', 'asakusa'], ['cast', [['kaito', -1.8, .3], ['tengu', -3, -.8, .5], ['raijin', 1.8, -.2, -1.2]]], ['cam', 'wide'],
            ['narr', 'Dentro de Ruidón estaba la piel del tambor de Raijin. Todavía vibraba. Kurogane me miró en silencio.'],
            ['say', 'tengu', 'Con esa piel podrías llamar a los rayos tú mismo, Kaito. Con eso podrías alcanzar a Mugon antes que nadie.'],
            ['say', 'kaito', '…', 'focus'],
            ['say', 'kaito', 'No es mía. Raijin, toma. Es tu tambor. Perdón por la tardanza.'],
            ['say', 'raijin', '…¿Me lo devuelves? ¿Así nada más? Ja. JAJAJA. ¡Me caes bien, niño!', 'happy'],
            ['say', 'tengu', 'Era una prueba, Kaito. La pasaste. Hace un mes te habrías quedado con el tambor.'],
            ['join', 'raijin'], ['word', 'yurusu']] },
        { t: 'La sombra de Mugon', scene: [
          ['set', 'asakusa'], ['cast', [['kaito', -2.4, .3], ['zumian', -1.2, 1, .3], ['ino', -3.2, -.4, .5], ['tengu', -1, -1, .6], ['kitsune', -.4, .2, .4], ['mugon', 3.2, 0, -1.4]]], ['fx', 'kage', 'mugon'], ['cam', 'low', 3],
          ['say', 'mugon', 'Kurogane. Viejo cuervo. Hace cuánto.'],
          ['say', 'tengu', 'Ren. Mírate. Eras el que mejor hablaba con el viento.'],
          ['say', 'mugon', 'El viento no dice nada. Nadie dice nada. Solo ruido que duele.'],
          ['say', 'mugon', 'Y tú, niño. Hoshimura. ¿Todavía recuerdas la cara de tu padre?'],
          ['say', 'kaito', '¡No digas el nombre de mi pueblo con esa boca!', 'angry']] },
        { t: 'El último vuelo del cuervo', battle: { place: 'asakusa', t: 'Mugon', sub: 'Primer encuentro', boss: 1, foes: [F('mugon', 22, 0, 1)],
          events: [{ round: 2, end: 'win', scene: [
            ['say', 'mugon', 'Basta. Kurogane: te borro.'],
            ['fx', 'kage', 'tengu'], ['say', 'tengu', '¡Kaito! ¡Escúchame! ¡Tu espada no corta porque tiene que aprender a HABLAR!', 'angry'],
            ['say', 'tengu', 'Ren no es un monstruo… es un padre que se perdió. No lo olvides… nunca…', 'sad'],
            ['fx', 'luz', 'tengu'], ['hide', 'tengu'],
            ['say', 'kaito', '¡MAESTRO! ¡KUROGANE!', 'cry'],
            ['say', 'mugon', 'Ya no tiene nombre. Ya no duele. ¿Ves? Es un regalo.'],
            ['fx', 'kage', 'mugon'], ['hide', 'mugon']] }] },
          after: [['video', 'kurogane'], ['leave', 'tengu'], ['set', 'asakusa'], ['cast', [['kaito', -1.4, .3, .2], ['ino', -2.6, -.4, .6], ['zumian', -.2, 1, -.2]]], ['cam', 'low', -1.4],
            ['narr', 'Kurogane se deshizo en plumas negras que el viento se llevó. No quedó ni su nombre: cuando quise decirlo, sentí un hueco en la lengua.'],
            ['narr', 'Pero recordaba su voz. Recordaba su risa de cuervo. Y entendí que un nombre se puede robar… pero lo que alguien te enseñó, no.']] },
        { t: 'Fin de la segunda noche', scene: [
          ['set', 'templo'], ['cast', [['monje', 1.4, 0, -.7], ['grulla', -1.2, .4, .9]]], ['cam', 'wide'],
          ['say', 'grulla', 'Maestro… está llorando.'],
          ['say', 'monje', 'Es el humo del fuego. Siempre es el humo del fuego.', 'sad'],
          ['say', 'monje', 'Mañana es la última noche. Te contaré lo que pasó en el fondo del mar, en la nieve, y en la cima de esta montaña. Y te diré por qué nadie recuerda mi nombre.'],
          ['fx', 'gong']] }
      ],
      paths: [{ t: 'Calle Nakamise', foes: [F('galo', 14), F('chispa', 14, 1, 0), F('zumbi', 14, 0, 2)] }, { t: 'Tormenta sin dueño', foes: [F('pegi', 15, 1, 1), F('pegi', 14, 1, 0), F('trolli', 14, 0, 1)] }, { t: 'Puerta Hōzōmon', foes: [F('roca', 15), F('roca', 15, 0, 0), F('chispa', 15, 1, 1)] }] },

    // ===================== TERCERA NOCHE =====================
    { t: 'El palacio bajo el mar', place: 'Ryūgū-jō', place0: 'ryugu', kan: '龍', c: '#1f8fd8', lv: 16, night: 3, word: 'nintai',
      sum: 'Sin su maestro, Kaito quiere rendirse. Ryūjin, el dios dragón, lo espera en el fondo del mar.',
      beats: [
        { t: 'Tercera noche', scene: [
          ['set', 'templo'], ['cast', [['monje', 1.4, 0, -.7], ['grulla', -1.2, .4, .9]]], ['cam', 'wide'],
          ['say', 'monje', 'Después de perder a Kurogane quise volver. No sabía a dónde, porque mi casa ya no tenía nombre. Solo quería dejar de caminar.'],
          ['say', 'monje', 'Y fue Ino, el terco, el impaciente, quien me sostuvo.']] },
        { t: 'El que se queda', scene: [
          ['set', 'rio'], ['cast', [['kaito', -1.6, .3, .2], ['ino', -.2, .1, -.6], ['zumian', 1.2, 1, -.6], ['kappa', 2.6, -.6, -1]]], ['cam', 'wide'],
          ['say', 'kaito', 'Ya no puedo, Ino. Kurogane era más fuerte que todos nosotros y Mugon lo borró con una palabra.', 'sad'],
          ['say', 'ino', '¿Sabes por qué los jabalíes corren derecho, sin girar? No es porque seamos tontos. Es porque si giramos, nos damos cuenta de que tenemos miedo.'],
          ['say', 'ino', 'Yo tengo miedo, Kaito. Todo el tiempo. Pero tú me enseñaste algo en el río: dijiste «nosotros». Bueno. Nosotros seguimos.'],
          ['say', 'kappa', 'Y yo sé a dónde ir. Ryūjin, el dios dragón del mar, vive en Ryūgū-jō. Él guarda las mareas… y el tiempo. Si alguien sabe qué hará Mugon, es él.'],
          ['narr', 'Kawatarō nos dio a cada uno una burbuja de agua del Kamogawa. Con ella respiramos bajo el mar, como peces que recuerdan su nombre.']] },
        { t: 'Guardianes de coral', battle: { place: 'ryugu', t: 'Guardianes de coral', foes: [F('koral', 15, 0, 0), F('nessi', 16, 1, 1), F('koral', 15, 0, 2), F('lodo', 15, 1, 0)] } },
        { t: 'La lección de la marea', scene: [
          ['set', 'ryugu'], ['cast', [['kaito', -2.2, .3], ['ino', -3, -.4, .5], ['zumian', -1, 1, .3], ['ryu', 2.2, -.4, -1.2]]], ['cam', 'wide'],
          ['say', 'ryu', 'Llegan con prisa. Todos los que bajan a mi palacio llegan con prisa. Siéntense. La marea no corre… y sin embargo siempre llega.'],
          ['say', 'kaito', 'No tenemos tiempo. Mugon va a…', 'angry'],
          ['say', 'ryu', 'Mugon va a subir al Fuji y escribir en su libro negro el nombre más grande de todos: el nombre del mundo. Lo sé. Lo vi en el agua.'],
          ['say', 'ryu', 'Si corres hacia él con rabia, la ola te rompe. Si esperas a entenderlo, la ola te lleva.'],
          ['say', 'ryu', 'Te daré la Perla de la Marea. Y mi fuerza. Pero prométeme algo: cuando lo tengas enfrente, respira antes de golpear.'],
          ['join', 'ryu'], ['word', 'nintai']] },
        { t: 'Corriente oscura', battle: { place: 'ryugu', t: 'Corriente oscura', foes: [F('nessi', 17, 0, 1), F('nessi', 16, 1, 0), F('koral', 17, 0, 0), F('koral', 16, 0, 2), F('lodo', 17, 1, 2)] } }
      ],
      paths: [{ t: 'Jardín de coral', foes: [F('koral', 16), F('koral', 16, 0, 0), F('nessi', 16, 1, 2)] }, { t: 'Fosa sin luz', foes: [F('nessi', 17), F('nessi', 17, 1, 0), F('lodo', 17, 1, 2)] }, { t: 'Puerta del dragón', foes: [F('koral', 17, 0, 0), F('trolli', 17, 0, 2), F('nessi', 17, 1, 1)] }] },

    { t: 'Nieve en Zōjō-ji', place: 'Zōjō-ji', place0: 'zojoji', kan: '雪', c: '#8ab8e8', lv: 18, night: 3, word: 'namae',
      sum: 'Gente sin nombre camina en la nieve. Mudoni, el Oni del Silencio, espera.',
      beats: [
        { t: 'Los sin nombre', scene: [
          ['set', 'zojoji'], ['cast', [['kaito', -2.6, .3], ['zumian', -1.4, 1, .3], ['ino', -3.4, -.4, .5], ['sinnombre', 2, -.4, -1.2], ['ume', 3.2, .6, -1.2]]], ['cam', 'wide'],
          ['narr', 'En el templo de Zōjō-ji había cientos de estatuitas jizō con gorros rojos. Y entre ellas caminaba gente. Gente gris, que no sabía a dónde iba.'],
          ['say', 'zumian', 'Esa señora… ¿no es la señora Ume, la de los *dango* de nuestro pueblo?', 'shock'],
          ['say', 'kaito', '¡Señora Ume! ¡Somos nosotros!'],
          ['say', 'ume', '…'],
          ['say', 'ino', 'No te reconoce. Mugon los está usando como soldados. ¡Cuidado!'],
          ['narr', 'Tuve que levantar mi espada contra la gente de mi pueblo. Por primera vez agradecí que no tuviera filo.']] },
        { t: 'Gente sin nombre', battle: { place: 'zojoji', t: 'Gente sin nombre', foes: [F('sinnombre', 17, 0, 0), F('sinnombre2', 17, 0, 2), F('sinnombre', 17, 1, 1), F('sinnombre2', 18, 0, 1)],
          intro: [['say', 'kaito', 'No los lastimen… solo hay que detenerlos.']] } },
        { t: 'El nombre de Zumian', scene: [
          ['set', 'zojoji'], ['cast', [['kaito', -1.2, .3], ['zumian', -2.4, 1, .3], ['ino', -3.2, -.4, .5], ['mudoni', 3, 0, -1.3]]], ['cam', 'wide'],
          ['say', 'mudoni', 'Shhh. Niño ruidoso. Mi amo quiere tu nombre antes que ningún otro.'],
          ['fx', 'kage', 'mudoni'],
          ['say', 'kaito', '¡No me voy a mover!', 'angry'],
          ['move', 'zumian', -.2, .3, 9],
          ['say', 'zumian', '¡KAITO, AGÁCHATE!', 'angry'],
          ['fx', 'kage', 'zumian'],
          ['narr', 'Zumian se puso delante de mí. El rayo negro de Mudoni le dio en el pecho. No hizo ruido. Nada de lo que hacía Mudoni hacía ruido.'],
          ['say', 'kaito', '¡Zumian! ¡ZUMIAN!', 'cry'],
          ['say', 'zumian', '…¿Zu… mian? ¿Ese es… alguien?', 'sad'],
          ['say', 'zumian', 'Perdón. ¿Nos conocemos? Tienes cara de buena persona. Pero no… no te recuerdo.'],
          ['move', 'zumian', 4, 2, 1.2],
          ['narr', 'Y se fue caminando por la nieve, despacito, como cualquiera de los sin nombre. Llevaba en la mano un *onigiri* que no sabía para quién era.'],
          ['video', 'zumian'], ['leave', 'zumian'], ['back', 'zumian']] },
        { t: 'Mudoni, el Oni del Silencio', battle: { place: 'zojoji', t: 'Mudoni', sub: 'El Oni del Silencio', boss: 1, foes: [F('mudoni', 19, 0, 1), F('sinnombre', 18, 1, 0), F('sinnombre2', 18, 1, 2)],
          intro: [['say', 'mudoni', 'Shhh. Uno menos. Faltan pocos.'], ['say', 'ino', '¡Kaito! Yo voy adelante. Hoy yo te cubro.', 'angry']] },
          after: [['set', 'zojoji'], ['cast', [['kaito', -1.4, .3, .1], ['ino', -.1, .1, -.7], ['kitsune', -2.6, -.6, .6]]], ['cam', 'low', -1],
            ['say', 'kaito', 'Fue por mí. Se le borró el nombre por mí.', 'cry'],
            ['say', 'ino', 'Entonces lo recordaremos por él. Cada día. Hasta que vuelva.'],
            ['say', 'kitsune', 'Yo… sé algo de nombres perdidos. Un nombre no se destruye, Kaito. Se esconde. Alguien tiene que llamarlo lo bastante fuerte.'],
            ['word', 'namae']] }
      ],
      paths: [{ t: 'Jizō en la nieve', foes: [F('sinnombre', 19), F('sinnombre2', 18, 0, 0), F('sinnombre', 18, 1, 2)] }, { t: 'Pinos helados', foes: [F('linci', 19, 0, 0), F('jagu', 19, 0, 2), F('pegi', 19, 1, 1)] }, { t: 'Campana de Zōjō-ji', foes: [F('trolli', 19), F('galo', 19, 0, 0), F('chispa', 19, 1, 2)] }] },

    { t: 'El bosque que recuerda', place: 'Bosque de Aokigahara', place0: 'kodama', kan: '心', c: '#7ac85a', lv: 20, night: 3, word: 'kokoro',
      sum: 'Los árboles viejos recuerdan cada nombre que se dijo bajo sus ramas. Dos leones de piedra guardan el camino al Fuji.',
      beats: [
        { t: 'Árboles que escuchan', scene: [
          ['set', 'kodama'], ['cast', [['kaito', -2.4, .3], ['ino', -3.2, -.4, .5], ['kitsune', -1.2, .8, .3], ['kodama', 1.8, 0, -1.2]]], ['cam', 'wide'],
          ['say', 'kodama', '¿…Kaito? Kaito. Kai-to. Sí. Un niño dijo ese nombre aquí, gritando, hace muchos días. Un niño grandote con un *mawashi* azul.'],
          ['say', 'kaito', '¿Zumian? ¿Zumian pasó por aquí?', 'shock'],
          ['say', 'kodama', 'No sabía su nombre. Pero decía el tuyo. Lo decía como quien dice una oración.'],
          ['say', 'kodama', 'Los kodama vivimos en los árboles muy viejos. Guardamos todos los ecos. Si quieres, guardaré también el tuyo. Y los de tus amigos.'],
          ['join', 'kodama'], ['word', 'kokoro']] },
        { t: 'A y Un', battle: { place: 'kodama', t: 'A y Un', sub: 'Guardianes del camino', boss: 1, foes: [F('komaa_f', 20, 0, 0), F('komaun_f', 20, 0, 2)],
          intro: [['say', 'komaa', '«A». Nadie sube al Fuji con un corazón lleno de venganza.'], ['say', 'komaun', '«Un». Muéstranos el tuyo.']] } },
        { t: 'El corazón de Kaito', scene: [
          ['set', 'kodama'], ['cast', [['kaito', -1.6, .3], ['ino', -2.8, -.4, .5], ['komaa', 1.6, -.4, -1.2], ['komaun', 3, .6, -1.2]]], ['cam', 'wide'],
          ['say', 'komaa', 'Peleas bien. Pero no te preguntamos eso. ¿Para qué subes, niño?'],
          ['say', 'kaito', 'Antes quería vengarme. Quería quitarle a Mugon todo, como él me lo quitó a mí.'],
          ['say', 'kaito', 'Ahora… quiero que los nombres vuelvan. El de mi pueblo. El de Zumian. El de Kurogane.', 'focus'],
          ['say', 'kaito', 'Y el de Sora. Y el de Ren. Aunque él no lo quiera.'],
          ['say', 'komaun', '…'],
          ['say', 'komaa', 'Un dice que eso es un corazón. Y Un casi nunca habla.'],
          ['join', 'komaa'], ['join', 'komaun'],
          ['fx', 'luz', 'kaito'], ['cast', [['kaito', -1.6, .3], ['ino', -2.8, -.4, .5], ['fenix', 1.6, 0, -1.2]]], ['fx', 'luz', 'fenix'],
          ['say', 'fenix', 'Por fin. Llevo mucho tiempo buscándote, Kaito.'],
          ['say', 'fenix', 'La noche de las linternas, antes de que lo borraran, el maestro Hōzan me encendió con su última palabra. Me dijo: «Ve con el niño que no estudiaba».'],
          ['say', 'kaito', 'El maestro Hōzan… siempre supo que no lo escuchaba.', 'sad'],
          ['say', 'fenix', 'Siempre supo que algún día lo harías.'],
          ['join', 'fenix']] },
        { t: 'Raíces de sombra', battle: { place: 'kodama', t: 'Raíces de sombra', boss: 1, foes: [F('reybrote', 21, 0, 1), F('brote', 20, 0, 0), F('brote', 20, 0, 2), F('hongo', 20, 1, 0), F('hongo', 20, 1, 2)] } }
      ],
      paths: [{ t: 'Raíces viejas', foes: [F('brote', 21), F('hongo', 21, 1, 0), F('hongo', 21, 1, 2), F('reybrote', 20, 0, 0)] }, { t: 'Claro de los ecos', foes: [F('linci', 21, 0, 0), F('linci', 21, 0, 2), F('pegi', 21, 1, 1)] }, { t: 'Sendero de piedra', foes: [F('trolli', 22), F('roca', 21, 0, 0), F('roca', 21, 0, 2)] }] },

    { t: 'La cima del Silencio', place: 'Monte Fuji', place0: 'ladera', kan: '峰', c: '#8a6ac8', lv: 23, night: 3, word: 'kibo',
      sum: 'Las cuatro bestias de Mugon vuelven a levantarse. En la cima, el libro negro está abierto.',
      beats: [
        { t: 'Las cuatro bestias', scene: [
          ['set', 'ladera'], ['cast', [['kaito', -2.6, .3], ['ino', -3.4, -.4, .5], ['geisha', -1.4, .9, .3], ['olvidra', 1.6, -.8, -1.2], ['enredo', 3.4, .6, -1.2]]], ['cam', 'wide'],
          ['say', 'geisha', 'Olvidra… Enredo… ¡Los derrotamos! ¿Cómo es posible?'],
          ['say', 'olvidra', 'Mi amo nos volvió a escribir. Con páginas nuevas. Páginas de su hija.'],
          ['say', 'kaito', 'Cada vez que los crea, usa un recuerdo de Sora. Y cada vez que caen, ese recuerdo se pierde para siempre.', 'sad'],
          ['say', 'kaito', 'Ya no peleamos para ganar. Peleamos para que él deje de romperse a sí mismo.']] },
        { t: 'Olvidra y Enredo', battle: { place: 'ladera', t: 'Olvidra y Enredo', boss: 1, foes: [F('olvidra', 22, 0, 0), F('enredo', 22, 0, 2), F('chispa', 21, 1, 1)] } },
        { t: 'Ruidón y Mudoni', battle: { place: 'cima', t: 'Ruidón y Mudoni', boss: 1, foes: [F('ruidon', 23, 0, 0), F('mudoni', 23, 0, 2), F('sinnombre2', 22, 1, 1)] } },
        { t: 'El libro negro', scene: [
          ['set', 'cima'], ['cast', [['kaito', -2.4, .3], ['ino', -3.2, -.4, .5], ['kitsune', -1.2, .9, .3], ['mugon', 2.8, 0, -1.4], ['zumiank', 1.4, 1.2, -1.2]]], ['fx', 'kage', 'mugon'], ['cam', 'wide'],
          ['say', 'mugon', 'Llegaste, niño. Todos los que perdiste están aquí, conmigo. Sin dolor.'],
          ['say', 'ino', '…Zumian.', 'shock'],
          ['say', 'zumiank', '…'],
          ['say', 'mugon', 'Ya no sabe quién es. ¿No lo ves más tranquilo? Ya no tiene que ser valiente.'],
          ['say', 'kaito', 'No está tranquilo. Está vacío. ¡No es lo mismo!', 'angry'],
          ['say', 'mugon', 'Entonces ven. Ven a quitarme el libro. Si puedes.']] },
        { t: 'Mugon, el Sin Nombre', battle: { place: 'cima', t: 'Mugon', sub: 'El Sin Nombre', boss: 1, foes: [F('mugon', 25, 0, 1), F('zumiank', 23, 0, 0), F('sinnombre', 23, 1, 2)],
          intro: [['say', 'mugon', 'Tu maestro murió por nada. Tu padre no te recuerda. ¿Para qué sigues?'], ['say', 'kaito', 'Porque yo sí los recuerdo.', 'focus']],
          events: [{ at: .35, end: 'win', scene: [
            ['say', 'mugon', '¡Hazlo! ¡Córtame con tu espada! ¡Sé como yo!', 'angry'],
            ['narr', 'Tenía a Mugon a un paso. Kotonoha temblaba en mi mano. Y recordé la promesa a Ryūjin: respira antes de golpear.'],
            ['say', 'kaito', '…No.'],
            ['say', 'kaito', 'Sé un nombre que tú olvidaste, Ren. Lo encontré en Gion, en una hoja de papel negro.'],
            ['fx', 'kanji', 'kaito', '空', '#9ad0ff'],
            ['say', 'kaito', 'SORA.'],
            ['fx', 'luz', 'mugon'],
            ['say', 'mugon', '…Sora.', 'shock'],
            ['say', 'mugon', 'Sora. Su risa… olía a mandarinas. Se dormía con la mano en mi manga. Dibujaba casas con el sol sonriendo. ¿Cómo… cómo pude…?', 'cry'],
            ['narr', 'El Sin Nombre cayó de rodillas y lloró como un padre. Por primera vez en un año, el Fuji escuchó un sonido verdadero.']] }] } }
      ],
      paths: [{ t: 'Ladera de ceniza', foes: [F('trolli', 23), F('chispa', 23, 1, 0), F('chispa', 23, 1, 2), F('roca', 22, 0, 0)] }, { t: 'Viento del Fuji', foes: [F('pegi', 23, 1, 1), F('galo', 23, 0, 0), F('linci', 23, 0, 2)] }, { t: 'Puerta de la cima', foes: [F('sinnombre', 24), F('sinnombre2', 24, 0, 0), F('sinnombre2', 23, 0, 2), F('hongo', 23, 1, 1)] }] },

    { t: 'El Nombre del Silencio', place: 'Cima del Fuji', place0: 'silencio', kan: '言', c: '#ffcf4a', lv: 26, night: 3, word: 'kotodama',
      sum: 'El libro negro ya no obedece a nadie. Para cerrarlo, alguien tendrá que darle un nombre.',
      beats: [
        { t: 'El libro despierta', scene: [
          ['set', 'silencio'], ['cast', [['kaito', -2.4, .3], ['ino', -3.2, -.4, .5], ['mugon2', 1.4, .2, -1.2]]], ['cam', 'wide'],
          ['say', 'mugon2', 'Me llamo Ren. Me llamo Ren y tengo una hija que se llama Sora. Lo diré mil veces para no volver a olvidarlo.', 'cry'],
          ['narr', 'Pero el libro negro no se cerró. Había tragado tantos nombres que ya tenía hambre propia. Se levantó sobre la montaña como una noche con dientes.'],
          ['cast', [['kaito', -2.4, .3], ['ino', -3.2, -.4, .5], ['mugon2', -1.2, 1.2, .4], ['silencio', 3.4, -.6, -1.4]]], ['fx', 'kage', 'silencio'], ['cam', 'sky'],
          ['say', 'mugon2', 'Es el Silencio. Lo creé yo. No puedo detenerlo… solo un nombre verdadero puede cerrarlo, y él se los come todos.', 'sad'],
          ['say', 'kaito', 'Entonces le daremos uno que no pueda tragarse.', 'focus'],
          ['word', 'kotodama']] },
        { t: 'El Silencio', battle: { place: 'silencio', t: 'El Silencio', sub: 'Batalla final', boss: 1, foes: [F('silencio', 27, 0, 1), F('sinnombre', 25, 1, 0), F('sinnombre2', 25, 1, 2)],
          intro: [['say', 'silencio', '……'], ['say', 'ino', 'Todos juntos. Como nos enseñó Kurogane.']],
          events: [
            { at: .62, scene: [
              ['say', 'kaito', 'Ino… los sin nombre. Si los llamamos, ¡si los llamamos fuerte…!'],
              ['say', 'ino', '¡Entonces todos juntos! ¡A la de tres!'],
              ['say', 'kaito', '¡¡ZUMIAN!!', 'angry'], ['say', 'ino', '¡¡ZUMIAN!!', 'angry'],
              ['narr', 'Lo gritamos tan fuerte que la nieve se cayó de los pinos. Lo gritamos como se grita en un festival, como se grita un nombre que quieres.'],
              ['say', 'zumian', '…¿Zumian? ¡ZUMIAN! ¡Ese soy yo! ¡Soy Zumian, el luchador de sumo más pequeño y más valiente de Ryōgoku!', 'happy'],
              ['say', 'zumian', '¡Kaito! ¡Ino! ¡Perdón por la tardanza! ¡Me perdí! …Bueno, me borraron. ¡Pero ya volví!']], join: [['zumian', 0, 1]], free: 1 },
            { at: .3, scene: [
              ['narr', 'El Silencio seguía tragando. Entendí lo que había dicho Ren: solo un nombre verdadero podía cerrarlo. Y yo tenía uno.'],
              ['say', 'ino', 'Kaito… ¿qué vas a hacer?', 'shock'],
              ['say', 'kaito', 'Lo que me enseñó mi padre. Una hoja que no corta tiene que aprender a hablar.', 'focus'],
              ['say', 'kaito', 'Silencio: te doy mi nombre. Llévatelo, y deja libres a todos los demás.'],
              ['fx', 'luz', 'kaito'],
              ['say', 'zumian', '¡Kaito, no!', 'cry'],
              ['narr', 'Sentí que algo salía de mí, suave, como cuando se suelta la cuerda de una cometa. Y Kotonoha, por primera vez, tuvo filo: un filo hecho de palabras.']], k100: 1, free: 1 }] } },
        { t: 'Nombres que vuelven', scene: [
          ['set', 'alba'], ['cast', [['kaito', -1, .3, .4], ['ino', -2.4, -.3, .6], ['zumian', -2.2, 1, .5], ['padre', 1.8, 0, -1.2], ['ume', 3.2, .8, -1], ['hozan', 3.6, -1, -1.1]]], ['cam', 'wide'],
          ['narr', 'Llovieron nombres sobre Japón. Cayeron sobre los ríos, los pueblos, las montañas. La gente de piedra parpadeó. Los sin nombre se miraron las manos y se recordaron.'],
          ['say', 'ume', '¡Hoshimura! ¡Nuestro pueblo se llama Hoshimura!', 'happy'],
          ['say', 'hozan', 'Ren… bienvenido a casa, hijo. Sora estaría orgullosa.'],
          ['say', 'padre', 'Disculpa, joven. ¿Tú nos salvaste? Tienes… la mirada de alguien que conozco. Toma: es una espada que no pude terminar. Siento que es tuya.'],
          ['say', 'kaito', 'Gracias, señor. Es… es una buena espada.', 'cry'],
          ['video', 'final'], ['narr', 'Mi padre no recordaba mi nombre. Nadie lo recordaba. Ni yo mismo. Lo había entregado, y el Silencio se lo había llevado para siempre.'],
          ['say', 'zumian', 'Oye. No sé cómo te llamas. Es rarísimo. Lo tengo en la punta de la lengua y no sale.'],
          ['say', 'zumian', 'Pero sé que eres mi mejor amigo. Eso no me lo puede borrar nadie.', 'happy'],
          ['say', 'ino', 'Para eso no hacen falta nombres. Corremos derecho. Siempre juntos.'],
          ['narr', 'Esa noche, por primera vez desde las linternas, me reí. Y entendí lo que el maestro Hōzan quería enseñarme: la palabra llega hasta donde la espada no alcanza.']] }
      ],
      paths: [{ t: 'Ecos del Silencio', foes: [F('sinnombre', 26), F('sinnombre2', 26, 0, 0), F('hongo', 26, 1, 2), F('trolli', 25, 0, 2)] }, { t: 'Las cuatro bestias otra vez', foes: [F('olvidra', 27, 0, 0), F('ruidon', 27, 0, 2), F('enredo', 26, 1, 0), F('mudoni', 26, 1, 2)] }, { t: 'Sombra del libro', foes: [F('silencio', 28, 0, 1), F('pegi', 26, 1, 0), F('pegi', 26, 1, 2)] }] }
  ];

  const EPILOGUE = [
    ['set', 'templo'], ['cast', [['monje', 1.4, 0, -.7], ['grulla', -1.2, .4, .9]]], ['cam', 'wide'],
    ['say', 'monje', 'Así termina. El pueblo recuperó su nombre. Ren se quedó a cuidar el jardín del maestro Hōzan, y plantó un mandarino.'],
    ['say', 'monje', 'Y yo me quedé sin nombre. Subí a este templo. Pensé que quien entregó el suyo debería pasar la vida escribiendo los de los demás.'],
    ['say', 'grulla', 'Maestro… entonces usted era Kaito.'],
    ['say', 'monje', 'Kaito es una palabra que ya nadie conoce. Ni siquiera yo. Solo la usaste tú, ahora, con la boca. Ya mañana la olvidarás.'],
    ['say', 'grulla', '¿Y cómo se llama usted ahora? ¿Cuál es su nombre verdadero?'],
    ['say', 'monje', '…', 'smile'],
    ['say', 'monje', 'Eso, amiga grulla, es otra historia.', 'smile'],
    ['narr', 'Por la mañana, la nieve se había detenido. Y por el camino del templo subían dos viejos: uno muy grande, con un *mawashi* azul descolorido, y otro con colmillos y paso terco.'],
    ['cast', [['monje', 1.4, 0, -.7], ['zumian', -4.6, .6, 1.2], ['ino', -5.6, -.4, 1.2]]],
    ['move', 'zumian', -1.4, .6, 2], ['move', 'ino', -2.6, -.3, 2],
    ['say', 'zumian', '¡Ey, monje! ¡Trajimos *onigiri*! Bueno… dos. Uno se cayó.', 'happy'],
    ['say', 'ino', 'Se lo comió.'],
    ['say', 'monje', 'Pasen, amigos. El té está caliente.', 'smile'],
    ['title', 'Fin', 'El Nombre del Silencio']
  ];

  // crónica: quién es quién (se abre conforme avanzas)
  const CODEX = [
    { k: 'kaito', at: 0, d: 'Hijo del herrero de Hoshimura. Prefería la espada a las palabras. Lleva a Kotonoha, una espada sin filo que tiene que aprender a hablar.' },
    { k: 'zumian', at: 0, d: 'El luchador de sumo más pequeño y más valiente de Ryōgoku. Cuando todo se rompe, saca comida y un chiste malo.' },
    { k: 'ino', at: 0, d: 'Jabalí guardián nacido en el monte. Corre derecho porque si gira se da cuenta de que tiene miedo.' },
    { k: 'hozan', at: 0, d: 'Maestro del templo de Hoshimura. Enseñaba que cada cosa tiene un nombre verdadero.' },
    { k: 'mugon', at: 0, d: 'El Sin Nombre. Antes se llamaba Ren. Borra nombres para que nada vuelva a doler.' },
    { k: 'tengu', at: 2, d: 'Maestro tengu del monte Kurama. Enseñó que la espada corta, pero la palabra sana o destruye.' },
    { k: 'kappa', at: 3, d: 'Kawatarō, guardián del río Kamo desde hace trescientos años. Le encantan los pepinos.' },
    { k: 'olvidra', at: 3, d: 'La Bestia del Olvido. Dice que olvidar es descansar.' },
    { k: 'kitsune', at: 4, d: 'Hoshi, mensajera de Inari con una sola cola. Miente cuando algo le duele.' },
    { k: 'geisha', at: 5, d: 'Kiyo, maiko de Gion. De día baila; de noche escucha.' },
    { k: 'neko', at: 5, d: 'Tama, nekomata ladrona. Nadie le regalaba nada, hasta que llegó Zumian.' },
    { k: 'enredo', at: 5, d: 'El Dragón de las Frases. Revuelve las palabras hasta que nadie las entiende.' },
    { k: 'raijin', at: 6, d: 'Dios del trueno de la puerta Kaminarimon. Gritón, pero agradecido.' },
    { k: 'ruidon', at: 6, d: 'El Gólem del Ruido. Hace tanto ruido que nadie escucha a nadie.' },
    { k: 'ryu', at: 7, d: 'Ryūjin, dios dragón del mar. La marea no corre, y siempre llega.' },
    { k: 'mudoni', at: 8, d: 'El Oni del Silencio. Sus rayos no hacen ruido.' },
    { k: 'kodama', at: 9, d: 'Espíritu de los árboles viejos. Guarda todos los ecos.' },
    { k: 'komaa', at: 9, d: '«A», el principio. León guardián del camino al Fuji.' },
    { k: 'komaun', at: 9, d: '«Un», el final. Casi nunca habla.' },
    { k: 'fenix', at: 9, d: 'Hōō, el fénix que el maestro Hōzan encendió con su última palabra.' },
    { k: 'silencio', at: 11, d: 'El libro negro de Mugon, que ya no obedece a nadie.' }
  ];


  // ---------------- llaves, lugares sellados y reliquias ----------------
  // Las llaves se ganan al terminar un capítulo; abren lugares sellados de capítulos anteriores.
  const KEYS = {
    pluma: { n: 'Pluma de Kurogane', kan: '羽', c: '#5a6aa8', at: 2, d: 'Te deja planear sobre barrancos y precipicios.' },
    plato: { n: 'Plato del Kappa', kan: '皿', c: '#3aa88a', at: 3, d: 'Te deja cruzar aguas profundas sin hundirte.' },
    tambor: { n: 'Tambor del Trueno', kan: '雷', c: '#e8b02a', at: 6, d: 'Su trueno rompe rocas y despierta lo que duerme.' },
    escama: { n: 'Escama de Ryūjin', kan: '鱗', c: '#2a8ad8', at: 7, d: 'Te deja respirar bajo el agua.' },
    rama: { n: 'Rama del Kodama', kan: '枝', c: '#4aa84a', at: 9, d: 'Los bosques que cierran el paso se abren ante ella.' }
  };
  const RELICS = {
    campana: { n: 'Campana de Hoshimura', kan: '鐘', c: '#c8a04a', b: { hp: .25, def: .1 }, d: '+25% vida, +10% defensa' },
    tsuba: { n: 'Tsuba de Tetsu', kan: '鍔', c: '#c84a3a', b: { atk: .22 }, d: '+22% ataque' },
    piedra: { n: 'Piedra del río', kan: '石', c: '#6a8aa8', b: { def: .22, hp: .08 }, d: '+22% defensa, +8% vida' },
    hoja: { n: 'Hoja del primer cedro', kan: '葉', c: '#4aa84a', b: { spd: .18, hp: .15 }, d: '+18% rapidez, +15% vida' },
    espejo: { n: 'Espejo de agua', kan: '鏡', c: '#5ad0e8', b: { mag: .3 }, d: '+30% magia' },
    cascabel: { n: 'Cascabel de Inari', kan: '鈴', c: '#e8603a', b: { atk: .12, mag: .12, spd: .12 }, d: '+12% ataque, magia y rapidez' }
  };
  const SEALS = [
    { id: 'campana', ch: 0, key: 'tambor', t: 'La campana enterrada', place: 'gris', foes: [F('reybrote', 16, 0, 1), F('chispa', 15, 1, 0), F('chispa', 15, 1, 2)],
      intro: [['say', 'kaito', 'Debajo de estas piedras sonaba la campana del templo de Hoshimura. Con el tambor del trueno… ¡ahora sí!', 'focus']] },
    { id: 'tsuba', ch: 1, key: 'pluma', t: 'El barranco de los cuervos', place: 'bosque', foes: [F('tengu_il', 8, 0, 0), F('tengu_il', 8, 0, 2), F('pegi', 9, 1, 1)],
      intro: [['say', 'kaito', 'Al otro lado del barranco brilla algo de hierro… Con la pluma de Kurogane puedo planear hasta allá.', 'focus']] },
    { id: 'piedra', ch: 1, key: 'plato', t: 'Bajo el puente de ceniza', place: 'puente', foes: [F('nessi', 10, 0, 1), F('koral', 9, 1, 0), F('koral', 9, 1, 2)],
      intro: [['say', 'ino', 'El agua bajo el puente es demasiado honda… pero con el plato del kappa no nos hundimos. ¡Vamos!']] },
    { id: 'hoja', ch: 2, key: 'rama', t: 'El cedro que no deja pasar', place: 'kurama', foes: [F('olvidra', 22, 0, 1), F('jagu', 21, 1, 0), F('linci', 21, 1, 2)],
      intro: [['say', 'kaito', 'Las raíces de este cedro cerraban el camino. La rama del kodama les pide permiso… y se apartan.', 'focus']] },
    { id: 'espejo', ch: 3, key: 'escama', t: 'El fondo del río Kamo', place: 'rio', foes: [F('enredo', 18, 0, 1), F('nessi', 17, 1, 0), F('koral', 17, 1, 2)],
      intro: [['say', 'kaito', 'Con la escama de Ryūjin puedo respirar bajo el agua. Algo nos mira desde el fondo del río…', 'focus']] },
    { id: 'cascabel', ch: 4, key: 'tambor', t: 'La puerta mil y uno', place: 'inari', foes: [F('kitsu_il', 16, 0, 0), F('kitsu_il', 16, 0, 2), F('galo', 17, 1, 1)],
      intro: [['say', 'kaito', 'Hay una puerta de piedra que nunca se abría. Si el trueno la despierta…', 'focus']] }
  ];

  window.KRPG = { KEYS, RELICS, SEALS, HEROES, WHO, SKILLS, PASSIVES, FOES, OMAMORI, PLACES, WORDS, NIGHTS, CHAPTERS, EPILOGUE, CODEX, PORT };
})();
