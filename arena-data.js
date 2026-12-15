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
// equilibrio: todas las especies tienen el mismo total de estadísticas (216); cambia solo el estilo
A.SPECIES.forEach(s => { const b = s.base, t = b.hp + b.atk + b.def + b.spd; for (const k in b) b[k] = Math.round(b[k] * 216 / t * 10) / 10; });
A.sp = (id) => A.SPECIES.find(s => s.id === id);
// movimientos que conoce según la forma
A.movesFor = (c) => { const p = pools[A.sp(c.sp).t]; const n = [2, 3, 4, 5, 5, 5][c.f]; const ms = p.slice(0, n).map(m => m.id); if (c.dojo) ms.push(c.dojo); if (c.secret) ms.push(c.secret); return ms; };
A.stats = (c) => { const s = A.sp(c.sp), k = A.FORM_MULT[c.f] * (1 + c.lv / 18); return { hp: Math.round(s.base.hp * 1.6 * k + 15), atk: Math.round(s.base.atk * k), def: Math.round(s.base.def * k), spd: Math.round(s.base.spd * k) }; };
A.xpNext = (lv) => 20 + lv * 9;
A.img = (c) => `img/arena/${c.sp}${c.f}.webp`;
A.imgOf = (sp, f) => `img/arena/${sp}${f}.webp`;
A.kOf = (c) => A.FORM_MULT[c.f] * (1 + c.lv / 18);
A.formFor = (lv) => { for (let f = 0; f < 6; f++) if (lv <= A.CAPS[f]) return f; return 5; };
// rangos de movimiento por entrenamiento extra
A.RANK_COST = [20, 45, 90, 150];   // minutos extra de práctica para rango II, III, IV y V
A.RANKS = ['I', 'II', 'III', 'IV', 'V'];
A.rankPow = (r) => [1, 1.15, 1.3, 1.45, 1.6][r || 0];
})();
