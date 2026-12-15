// Kotodama Arena: criaturas, tipos, movimientos (diseño original)
(function () {
const A = window.ARENA = {};
// ---- tipos: cada uno es fuerte contra 2 y débil contra 2 ----
A.TYPES = {
  agua: { n: 'Agua', e: '💧', c: '#3d8bff', strong: ['fuego', 'tierra'], status: 'empapado' },
  fuego: { n: 'Fuego', e: '🔥', c: '#ff5a2e', strong: ['planta', 'espiritu'], status: 'quemado' },
  planta: { n: 'Planta', e: '🌿', c: '#3cc47c', strong: ['agua', 'tierra'], status: 'enraizado' },
  tierra: { n: 'Tierra', e: '🪨', c: '#b7864b', strong: ['rayo', 'fuego'], status: 'aturdido' },
  rayo: { n: 'Rayo', e: '⚡', c: '#ffc21a', strong: ['agua', 'espiritu'], status: 'paralizado' },
  espiritu: { n: 'Espíritu', e: '👻', c: '#9b6bff', strong: ['planta', 'rayo'], status: 'maldito' }
};
A.mult = (atk, def) => { const T = A.TYPES[atk]; if (T.strong.includes(def)) return 2; if (A.TYPES[def].strong.includes(atk) || atk === def) return .5; return 1; };
A.STATUS = {
  quemado: { n: 'Quemado', e: '🔥', d: 'Pierde 8% de vida cada turno' },
  empapado: { n: 'Empapado', e: '💧', d: 'Velocidad a la mitad' },
  enraizado: { n: 'Enraizado', e: '🌿', d: 'Pierde 6% de vida y la cura el rival' },
  aturdido: { n: 'Aturdido', e: '💫', d: 'Pierde su siguiente turno' },
  paralizado: { n: 'Paralizado', e: '⚡', d: '25% de no poder atacar' },
  maldito: { n: 'Maldito', e: '👻', d: 'Ataque reducido 30%' }
};
// ---- movimientos por tipo: básico, técnica, guardia, poder, definitivo ----
const M = (id, n, t, pow, ki, acc, x) => Object.assign({ id, n, t, pow, ki, acc }, x || {});
A.MOVES = {};
const pools = {
  agua: [M('a1', 'Chapuzón', 'agua', 40, 0, 100), M('a2', 'Ola Burbuja', 'agua', 70, 2, 95, { st: 30 }), M('a3', 'Rocío Sanador', 'agua', 0, 2, 100, { heal: .3 }), M('a4', 'Cascada', 'agua', 110, 4, 90), M('a5', 'Tsunami Abisal', 'agua', 160, 7, 85, { st: 40 })],
  fuego: [M('f1', 'Chispa', 'fuego', 40, 0, 100), M('f2', 'Llamarada', 'fuego', 70, 2, 95, { st: 30 }), M('f3', 'Escudo Ígneo', 'fuego', 0, 1, 100, { buff: 'def' }), M('f4', 'Lanzallamas', 'fuego', 110, 4, 90), M('f5', 'Sol Naciente', 'fuego', 160, 7, 85, { st: 40 })],
  planta: [M('p1', 'Hoja Filo', 'planta', 40, 0, 100), M('p2', 'Esporas', 'planta', 60, 2, 100, { st: 45 }), M('p3', 'Fotosíntesis', 'planta', 0, 2, 100, { heal: .3 }), M('p4', 'Látigo Cepa', 'planta', 110, 4, 90), M('p5', 'Bosque Ancestral', 'planta', 160, 7, 85, { drain: .3 })],
  tierra: [M('t1', 'Pedrada', 'tierra', 40, 0, 100), M('t2', 'Temblor', 'tierra', 70, 2, 90, { st: 25 }), M('t3', 'Muralla', 'tierra', 0, 1, 100, { buff: 'def' }), M('t4', 'Avalancha', 'tierra', 115, 4, 85), M('t5', 'Terremoto Real', 'tierra', 165, 7, 85, { st: 35 })],
  rayo: [M('r1', 'Chispazo', 'rayo', 40, 0, 100), M('r2', 'Trueno', 'rayo', 70, 2, 95, { st: 30 }), M('r3', 'Carga', 'rayo', 0, 1, 100, { buff: 'atk' }), M('r4', 'Rayo Doble', 'rayo', 110, 4, 90), M('r5', 'Tormenta Celestial', 'rayo', 160, 7, 85, { st: 40 })],
  espiritu: [M('e1', 'Susurro', 'espiritu', 40, 0, 100), M('e2', 'Maldición', 'espiritu', 60, 2, 100, { st: 45 }), M('e3', 'Velo Astral', 'espiritu', 0, 1, 100, { buff: 'def' }), M('e4', 'Bola Sombra', 'espiritu', 110, 4, 90), M('e5', 'Loto Eterno', 'espiritu', 160, 7, 85, { heal: .25 })]
};
Object.values(pools).flat().forEach(m => A.MOVES[m.id] = m);
A.POOLS = pools;
// técnicas secretas (se aprenden ofreciendo un goshuin especial)
A.SECRETS = {
  exam: M('s_exam', 'Sello del Maestro', 'neutro', 130, 5, 100, { sure: 1, d: 'Nunca falla y no le afectan las resistencias' }),
  talk: M('s_talk', 'Voz del Equipo', 'neutro', 0, 3, 100, { heal: .3, buff: 'atk', d: 'Cura 30% y sube el ataque' }),
  ach: M('s_ach', 'Estrella de la Fortuna', 'neutro', 90, 3, 100, { crit: .6, d: '60% de golpe crítico' })
};
Object.values(A.SECRETS).forEach(m => A.MOVES[m.id] = m);
// técnicas de dojo: el segundo ataque extra, se gana con minutos de práctica
A.DOJO_COST = 60;
A.DOJO = {
  agua: M('d_agua', 'Remolino Dragón', 'agua', 130, 5, 90, { st: 30, d: 'Técnica de dojo' }),
  fuego: M('d_fuego', 'Fénix Ardiente', 'fuego', 125, 5, 90, { drain: .2, d: 'Técnica de dojo: recupera vida' }),
  planta: M('d_planta', 'Raíz Vital', 'planta', 120, 5, 95, { drain: .35, d: 'Técnica de dojo: roba vida' }),
  tierra: M('d_tierra', 'Puño Montaña', 'tierra', 140, 5, 85, { d: 'Técnica de dojo' }),
  rayo: M('d_rayo', 'Relámpago Veloz', 'rayo', 115, 4, 100, { d: 'Técnica de dojo' }),
  espiritu: M('d_espiritu', 'Danza Espectral', 'espiritu', 125, 5, 95, { st: 40, d: 'Técnica de dojo' })
};
Object.values(A.DOJO).forEach(m => A.MOVES[m.id] = m);
// ---- especies: 6 formas; la 6ª es legendaria ----
A.CAPS = [10, 20, 30, 40, 50, 60];             // nivel máximo de cada forma
A.COST = [3, 5, 8, 12, 20];                    // goshuin para pasar a la forma siguiente (48 en total)
A.FORM_MULT = [1, 1.18, 1.38, 1.6, 1.85, 2.2];
A.FORM_NAMES = ['Cría', 'Joven', 'Guerrero', 'Campeón', 'Maestro', 'Legendario'];
A.SPECIES = [
  { id: 'puri', t: 'agua', zone: 'starter', base: { hp: 60, atk: 45, def: 60, spd: 45 }, passive: ['Rocío', 'El aliado activo se cura 4% cada turno'],
    forms: ['Puri', 'Purizo', 'Puripúas', 'Glaciarpuri', 'Fortaleza Puri', 'Puri Abisal'] },
  { id: 'gobi', t: 'tierra', zone: 'starter', base: { hp: 55, atk: 60, def: 50, spd: 45 }, passive: ['Grito de guerra', 'El aliado activo pega 10% más fuerte'],
    forms: ['Gobi', 'Gobi Espadín', 'Gobrutus', 'Ogrón', 'Gran Gobi Sabio', 'Gobi Rey Dorado'] },
  { id: 'seti', t: 'planta', zone: 'starter', base: { hp: 58, atk: 50, def: 52, spd: 50 }, passive: ['Esporas', 'Los ataques del aliado pueden enraizar (10%)'],
    forms: ['Seti', 'Setilla', 'Setipulpo', 'Micoloso', 'Seta Fantasma', 'Seti Ancestral'] },
  { id: 'rai', t: 'rayo', zone: 0, base: { hp: 50, atk: 58, def: 42, spd: 70 }, passive: ['Viento rápido', 'El aliado activo es 10% más veloz'],
    forms: ['Rai', 'Raiko', 'Raijū', 'Raitora', 'Raijin', 'Raijin Celestial'] },
  { id: 'quetzi', t: 'planta', zone: 1, base: { hp: 52, atk: 55, def: 48, spd: 65 }, passive: ['Plumas de jade', '+1 Ki al inicio de la pelea'],
    forms: ['Quetzi', 'Quetzal', 'Serpiplumas', 'Quetzalón', 'Serpiente Solar', 'Quetzal Eterno'] },
  { id: 'drako', t: 'fuego', zone: 2, base: { hp: 55, atk: 66, def: 50, spd: 50 }, passive: ['Brasas', 'Los ataques del aliado pueden quemar (10%)'],
    forms: ['Drako', 'Drakito', 'Draconte', 'Wyverno', 'Gran Dragón', 'Dragón Carmesí'] },
  { id: 'khepri', t: 'fuego', zone: 3, base: { hp: 62, atk: 52, def: 62, spd: 38 }, passive: ['Sol del desierto', 'El aliado activo resiste 10% más'],
    forms: ['Khepri', 'Escarabol', 'Solarabajo', 'Faraón Escarabajo', 'Khepri Sol', 'Khepri Dorado'] },
  { id: 'koral', t: 'agua', zone: 4, base: { hp: 72, atk: 45, def: 66, spd: 32 }, passive: ['Arrecife', 'Al entrar, el aliado se cura 10%'],
    forms: ['Koral', 'Koralito', 'Tortucoral', 'Arrecifón', 'Isla Viviente', 'Koral Perla'] },
  { id: 'loto', t: 'espiritu', zone: 5, base: { hp: 64, atk: 50, def: 56, spd: 45 }, passive: ['Calma', 'El aliado activo no puede ser maldito ni aturdido'],
    forms: ['Lotín', 'Lotofante', 'Elefante Loto', 'Guardián Loto', 'Mahaloto', 'Loto Celestial'] },
  { id: 'aurora', t: 'rayo', zone: 6, base: { hp: 56, atk: 62, def: 46, spd: 62 }, passive: ['Aurora', 'Los ataques del aliado pueden paralizar (10%)'],
    forms: ['Lumi', 'Lobaurora', 'Aurorlobo', 'Lobo Boreal', 'Fenrir Aurora', 'Aurora Eterna'] }
];
// tipos de habilidad de banca de las 10 primeras
const PK = { puri: 'heal', gobi: 'atk', seti: 'st:enraizado', rai: 'spd', quetzi: 'ki', drako: 'st:quemado', khepri: 'def', koral: 'enter', loto: 'calm', aurora: 'st:paralizado' };
A.SPECIES.forEach(s => s.pk = PK[s.id]);
const PASS = { heal: (n) => [n, 'El aliado activo se cura 4% cada turno'], atk: (n) => [n, 'El aliado activo pega 10% más fuerte'], spd: (n) => [n, 'El aliado activo es 10% más veloz'],
  def: (n) => [n, 'El aliado activo resiste 10% más'], enter: (n) => [n, 'Al entrar, el aliado se cura 10%'], calm: (n) => [n, 'El aliado activo no puede ser maldito ni aturdido'], ki: (n) => [n, '+1 Ki al inicio de la pelea'],
  'st:quemado': (n) => [n, 'Los ataques del aliado pueden quemar (10%)'], 'st:enraizado': (n) => [n, 'Los ataques del aliado pueden enraizar (10%)'], 'st:paralizado': (n) => [n, 'Los ataques del aliado pueden paralizar (10%)'],
  'st:empapado': (n) => [n, 'Los ataques del aliado pueden empapar (10%)'], 'st:maldito': (n) => [n, 'Los ataques del aliado pueden maldecir (10%)'] };
// temporada 1: una criatura por país del Camino (se gana al terminar cada unidad, en orden) y 2 guardianes de la Torre
// [id, tipo, país, [vida, ataque, defensa, velocidad], habilidad, nombre de la habilidad, formas]
const NEW = [
  ['koi', 'agua', 'Japón', [56, 58, 48, 54], 'heal', 'Cascada', ['Koi', 'Koiri', 'Koigan', 'Koiryū', 'Ryūmon', 'Koi Celestial']],
  ['haetae', 'tierra', 'Corea del Sur', [62, 50, 64, 40], 'def', 'Guardián', ['Hae', 'Haeti', 'Haetae', 'Haetaego', 'Guardián Haetae', 'Haetae de Jade']],
  ['kirin', 'rayo', 'China', [52, 56, 46, 66], 'spd', 'Paso de nube', ['Lin', 'Linli', 'Qilin', 'Qilin Trueno', 'Qilin Imperial', 'Qilin Dorado']],
  ['takhi', 'tierra', 'Mongolia', [54, 62, 46, 58], 'atk', 'Galope', ['Takhi', 'Takhito', 'Corcel Estepa', 'Takhirón', 'Khan Takhi', 'Takhi Eterno']],
  ['nhai', 'planta', 'Vietnam', [58, 52, 54, 52], 'st:enraizado', 'Arrozal', ['Nhái', 'Nhaito', 'Rana Arrozal', 'Ranarroz', 'Rey Monzón', 'Nhái de Jade']],
  ['naga', 'agua', 'Tailandia', [60, 54, 56, 46], 'enter', 'Río sagrado', ['Nagi', 'Nagito', 'Naga', 'Naga Real', 'Naga del Mekong', 'Naga Áureo']],
  ['tarsi', 'espiritu', 'Filipinas', [52, 54, 50, 60], 'calm', 'Ojos de luna', ['Tarsi', 'Tarsito', 'Tarsiluz', 'Tarsombra', 'Ojo de Luna', 'Tarsi Estelar']],
  ['ajolo', 'agua', 'México', [64, 48, 58, 46], 'heal', 'Regenerar', ['Ajolo', 'Ajolito', 'Axolotl', 'Axolotón', 'Xólotl', 'Ajolote Divino']],
  ['alpi', 'tierra', 'Perú', [66, 46, 62, 42], 'def', 'Lana andina', ['Alpi', 'Alpaquita', 'Alpaca', 'Alpacón', 'Alpaca Inca', 'Alpaca de Oro']],
  ['jagu', 'planta', 'Brasil', [52, 64, 46, 58], 'atk', 'Selva', ['Jagu', 'Jaguito', 'Jaguar Selva', 'Jaguarón', 'Rey Amazonas', 'Jaguar Esmeralda']],
  ['quirqui', 'tierra', 'Argentina', [60, 50, 68, 38], 'enter', 'Caparazón', ['Pichi', 'Quirquincho', 'Armadillo', 'Armadurón', 'Coloso Pampa', 'Armadillo Titán']],
  ['thundi', 'rayo', 'Estados Unidos', [52, 64, 44, 60], 'st:paralizado', 'Tormenta', ['Thundi', 'Thunderito', 'Ave Trueno', 'Tormentaro', 'Ave del Trueno', 'Thunder Eterno']],
  ['alci', 'planta', 'Canadá', [64, 56, 56, 40], 'atk', 'Arce', ['Alci', 'Alcito', 'Alce Bosque', 'Alcerón', 'Rey Boreal', 'Alce de Arce']],
  ['zunzu', 'rayo', 'Cuba', [46, 56, 42, 72], 'spd', 'Zumbido', ['Zunzu', 'Zunzunito', 'Colibrí', 'Colibrayo', 'Zunzún Real', 'Colibrí Prisma']],
  ['nessi', 'agua', 'Reino Unido', [66, 52, 58, 40], 'enter', 'Lago profundo', ['Nessi', 'Nessito', 'Lagonés', 'Nessaurio', 'Guardián del Lago', 'Nessi Abismal']],
  ['galo', 'fuego', 'Francia', [52, 60, 48, 56], 'st:quemado', 'Amanecer', ['Galo', 'Gallito', 'Gallo Galo', 'Gallorrey', 'Fénix Galo', 'Gallo Solar']],
  ['vesu', 'fuego', 'Italia', [56, 64, 52, 44], 'atk', 'Volcán', ['Vesu', 'Vesuvito', 'Salamandra', 'Salamagma', 'Vesuvio', 'Salamandra Ígnea']],
  ['linci', 'espiritu', 'España', [50, 60, 46, 60], 'st:maldito', 'Sombra lunar', ['Linci', 'Lincito', 'Lince', 'Lincerón', 'Lince Lunar', 'Lince de Plata']],
  ['eulo', 'espiritu', 'Alemania', [56, 52, 56, 52], 'calm', 'Bosque Negro', ['Eulo', 'Euli', 'Búho Negro', 'Buhombra', 'Búho del Bosque', 'Búho Lunar']],
  ['pegi', 'rayo', 'Grecia', [54, 58, 48, 60], 'ki', 'Olimpo', ['Pegi', 'Pegasito', 'Pegaso', 'Pegatrueno', 'Pegaso Olímpico', 'Pegaso Áureo']],
  ['tuli', 'planta', 'Países Bajos', [60, 48, 58, 50], 'heal', 'Polen', ['Tuli', 'Tulito', 'Tulipán', 'Tulipardo', 'Molino Floral', 'Tulipán Arcoíris']],
  ['basti', 'espiritu', 'Egipto', [58, 54, 60, 44], 'def', 'Arena sagrada', ['Basti', 'Bastito', 'Gato del Nilo', 'Esfingato', 'Esfinge', 'Esfinge Dorada']],
  ['fenni', 'fuego', 'Marruecos', [48, 58, 44, 66], 'spd', 'Dunas', ['Fenni', 'Fennito', 'Fénec', 'Fenecario', 'Fénec del Sahara', 'Fénec Solar']],
  ['duma', 'rayo', 'Kenia', [50, 62, 42, 66], 'st:paralizado', 'Sabana', ['Duma', 'Dumita', 'Guepardo', 'Guepardrayo', 'Duma Veloz', 'Guepardo Relámpago']],
  ['twiga', 'planta', 'Tanzania', [66, 50, 54, 46], 'heal', 'Acacia', ['Twiga', 'Twiguita', 'Jirafa', 'Jirafón', 'Twiga del Kilimanjaro', 'Jirafa Celeste']],
  ['rino', 'tierra', 'Sudáfrica', [62, 62, 58, 34], 'atk', 'Embestida', ['Rino', 'Rinito', 'Rinoceronte', 'Rinoroca', 'Rino Coloso', 'Rino Diamante']],
  ['anka', 'fuego', 'Turquía', [54, 60, 46, 56], 'st:quemado', 'Ala de fuego', ['Anki', 'Ankito', 'Ave Anka', 'Ankafuego', 'Anka Real', 'Anka Esmeralda']],
  ['ori', 'tierra', 'Jordania', [58, 56, 56, 46], 'def', 'Roca rosa', ['Ori', 'Orito', 'Órix', 'Órix de Petra', 'Guardián del Desierto', 'Órix de Rubí']],
  ['kangu', 'tierra', 'Australia', [58, 60, 48, 50], 'atk', 'Salto', ['Kangu', 'Kanguito', 'Canguro', 'Canguroca', 'Rey del Outback', 'Canguro Solar']],
  ['kiwi', 'planta', 'Nueva Zelanda', [56, 50, 56, 54], 'ki', 'Helecho', ['Kiwi', 'Kiwito', 'Kiwi Helecho', 'Kiwirón', 'Guardián Helecho', 'Kiwi Plateado']],
  ['manti', 'agua', 'Fiyi', [56, 52, 52, 56], 'st:empapado', 'Marea', ['Manti', 'Mantito', 'Manta', 'Mantaraya', 'Manta Celeste', 'Manta de Coral']],
  ['komo', 'fuego', 'Indonesia', [62, 62, 52, 40], 'atk', 'Isla de fuego', ['Komo', 'Komito', 'Komodo', 'Komodragón', 'Rey Komodo', 'Komodo Volcánico']],
  ['pari', 'espiritu', 'Papúa Nueva Guinea', [52, 54, 48, 62], 'ki', 'Danza', ['Pari', 'Parito', 'Ave del Paraíso', 'Paradisa', 'Danza Paraíso', 'Ave Paraíso Prisma']],
  ['baghi', 'fuego', 'India', [56, 64, 48, 52], 'atk', 'Rugido', ['Baghi', 'Baghito', 'Tigre de Bengala', 'Tigrefuego', 'Rey Bengala', 'Tigre Real Ígneo']],
  ['pandi', 'planta', 'Nepal', [58, 52, 54, 52], 'heal', 'Bambú', ['Pandi', 'Pandito', 'Panda Rojo', 'Pandarce', 'Guardián del Himalaya', 'Panda Rojo Ancestral']],
  ['mayu', 'espiritu', 'Sri Lanka', [54, 56, 50, 56], 'calm', 'Plumas', ['Mayu', 'Mayito', 'Pavo Real', 'Pavoluz', 'Mayura', 'Pavo Real Celeste']],
  ['lundi', 'agua', 'Islandia', [54, 54, 52, 56], 'st:empapado', 'Mar helado', ['Lundi', 'Lundito', 'Frailecillo', 'Frailemar', 'Lundi del Hielo', 'Frailecillo Glaciar']],
  ['trolli', 'tierra', 'Noruega', [70, 54, 62, 30], 'enter', 'Fiordo', ['Trolli', 'Trollito', 'Trol de Musgo', 'Trolroca', 'Trol de la Montaña', 'Trol Ancestral']],
  ['hoo', 'fuego', 'Torre · piso 10', [58, 62, 50, 56], 'ki', 'Llama eterna', ['Hō', 'Hōchi', 'Ave Hōō', 'Hōōgami', 'Hōō Imperial', 'Hōō Eterno']],
  ['levi', 'agua', 'Torre · piso 25', [66, 60, 58, 42], 'heal', 'Abismo', ['Levi', 'Levito', 'Leviatán', 'Leviathor', 'Señor del Mar', 'Leviatán Abisal']]
];
// solo entran al juego las que ya tienen sus 6 dibujos
A.READY = new Set(['koi', 'haetae', 'kirin', 'takhi', 'nhai', 'naga', 'tarsi', 'ajolo', 'alpi', 'jagu', 'quirqui', 'thundi', 'alci', 'zunzu', 'nessi', 'galo', 'vesu', 'linci', 'eulo', 'pegi', 'tuli', 'basti', 'fenni', 'duma', 'twiga', 'rino', 'anka', 'ori', 'kangu', 'kiwi', 'manti', 'komo', 'pari', 'baghi', 'pandi', 'mayu', 'lundi', 'trolli', 'hoo', 'levi']);
NEW.forEach(([id, t, from, b, pk, pn, forms], k) => {
  if (!A.READY.has(id)) return;
  const sp = { id, t, from, base: { hp: b[0], atk: b[1], def: b[2], spd: b[3] }, pk, passive: PASS[pk](pn), forms };
  if (k < 38) sp.unit = k; else sp.tower = k === 38 ? 10 : 25;
  A.SPECIES.push(sp);
});
A.SEASON_SIZE = 50;
// equilibrio: todas las especies tienen el mismo total de estadísticas (216); cambia solo el estilo
A.SPECIES.forEach(s => { const b = s.base, t = b.hp + b.atk + b.def + b.spd; for (const k in b) b[k] = Math.round(b[k] * 216 / t * 10) / 10; });
// enemigos genéricos de las Hordas: no son coleccionables ni salen en el Kotodex, así no se revelan criaturas sin desbloquear
A.MINIONS = [
  ['brote', 'planta', 'Brote Zombi', [52, 50, 56, 58]], ['lodo', 'agua', 'Lodito', [62, 46, 62, 46]], ['hongo', 'espiritu', 'Hongo Sombra', [50, 58, 48, 60]],
  ['chispa', 'fuego', 'Chispón', [48, 62, 46, 60]], ['roca', 'tierra', 'Rocalín', [60, 50, 66, 40]], ['zumbi', 'rayo', 'Zumbido', [46, 58, 44, 68]],
  ['reybrote', 'planta', 'Rey Brote', [70, 62, 62, 40]]
].map(([id, t, n, b]) => ({ id, t, minion: true, boss: id === 'reybrote', base: { hp: b[0], atk: b[1], def: b[2], spd: b[3] }, pk: 'atk', passive: ['Horda', 'Enemigo de las Hordas'], forms: [n, n, n, n, n, n] }));
// Villano de la semana: jefe que toda la familia golpea durante la semana (vida compartida)
A.VILLAINS = [
  ['mudoni', 'espiritu', 'Mudoni, el Oni del Silencio', 'Se roba las palabras de quien deja de practicar.', [82, 64, 58, 40]],
  ['olvidra', 'agua', 'Olvidra, la Bestia del Olvido', 'Borra de tu memoria todo lo que no repasas.', [86, 56, 62, 38]],
  ['ruidon', 'tierra', 'Ruidón, el Gólem del Ruido', 'Hace tanto ruido que nadie entiende a nadie.', [88, 60, 66, 30]],
  ['enredo', 'fuego', 'Enredo, el Dragón de las Frases', 'Enreda las frases hasta que nadie las entiende.', [78, 68, 54, 48]]
].map(([id, t, n, d, b]) => ({ id, t, minion: true, villain: true, boss: true, desc: d, base: { hp: b[0], atk: b[1], def: b[2], spd: b[3] }, pk: 'atk', passive: ['Villano', 'Jefe de la semana'], forms: [n, n, n, n, n, n] }));
A.MINIONS.push(...A.VILLAINS);
A.RAID_DAY = 3;      // ataques al villano por persona y día
A.RAID_TURNS = 8;    // turnos por ataque; luego el villano se retira
A.RAID_FIN = .45;    // Golpe Kotodama: 45 puntos de vida
A.RAID_BASE = 6000;  // vida de la primera semana (unos 30 ataques de ~200) (100 = una criatura de tu nivel)
// la semana empieza el lunes 00:00 hora de Japón
A.weekKey = (t = Date.now()) => { const d = new Date(t + 9 * 3600e3), dow = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow)).toISOString().slice(0, 10); };
A.weekEnd = (wk) => Date.parse(wk + 'T00:00:00+09:00') + 7 * 864e5;
A.weekNo = (wk) => Math.round((Date.parse(wk) - Date.parse('2026-12-14')) / (7 * 864e5));
A.villainOf = (wk) => A.VILLAINS[((A.weekNo(wk) % 4) + 4) % 4];
A.raidHP = (wk) => Math.round(A.RAID_BASE * (1 + .1 * Math.min(10, Math.max(0, A.weekNo(wk)))) / 50) * 50;
A.raidOf = (Q, wk) => (((Q && Q.arena) || {}).raid || {})[wk] || {};
A.raidTotal = (wk) => { const seen = new Set(); let t = 0; Object.values(K.state.profiles || {}).forEach(Q => { if (!Q || seen.has(Q.id)) return; seen.add(Q.id); t += A.raidOf(Q, wk).pts || 0; }); return t; };
A.raidMine = (P, wk) => { const a = A.st(P); a.raid = a.raid || {}; const ks = Object.keys(a.raid).sort(); while (ks.length > 6) delete a.raid[ks.shift()]; return a.raid[wk] = a.raid[wk] || { pts: 0, hits: 0, days: {} }; };
A.sp = (id) => A.SPECIES.find(s => s.id === id) || A.MINIONS.find(s => s.id === id);
// movimientos que conoce según la forma
A.movesFor = (c) => { const p = pools[A.sp(c.sp).t]; const n = [2, 3, 4, 5, 5, 5][c.f]; const ms = p.slice(0, n).map(m => m.id); if (c.dojo) ms.push(c.dojo); if (c.secret) ms.push(c.secret); return ms; };
A.stats = (c) => { const s = A.sp(c.sp), k = A.FORM_MULT[c.f] * (1 + c.lv / 18); return { hp: Math.round(s.base.hp * 1.6 * k + 15), atk: Math.round(s.base.atk * k), def: Math.round(s.base.def * k), spd: Math.round(s.base.spd * k) }; };
A.xpNext = (lv) => 20 + lv * 9;
A.face = (c, e) => `img/arena/expr/${c.sp}${A.MINIONS.some(m => m.id === c.sp) ? 0 : c.f}_${e}.webp`;
A.img = (c) => `img/arena/${c.sp}${A.MINIONS.some(m => m.id === c.sp) ? 0 : c.f}.webp`;
A.imgOf = (sp, f) => `img/arena/${sp}${f}.webp`;
A.kOf = (c) => A.FORM_MULT[c.f] * (1 + c.lv / 18);
A.formFor = (lv) => { for (let f = 0; f < 6; f++) if (lv <= A.CAPS[f]) return f; return 5; };
// rangos de movimiento por entrenamiento extra
// 10 rangos por poder; cada rango cuesta más minutos extra de práctica (entrenamiento en el dojo)
A.RANK_COST = [15, 25, 40, 60, 85, 115, 150, 190, 240];
A.RANKS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
A.rankPow = (r) => 1 + 0.08 * Math.min(9, r || 0);
})();
