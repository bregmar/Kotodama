// Kotodama Arena: cada criatura es única. Rasgo, poder raro, habilidad de banca y pequeñas diferencias de estadísticas
// salen de su «gen» (gid), que se fija al nacer y viaja con la criatura (igual en todos los aparatos).
// Además: sinergias de equipo y clima de cada pelea.
(function () {
const A = window.ARENA;
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return h >>> 0; };
A.hash = hash;
const M = (id, n, t, pow, ki, acc, x) => Object.assign({ id, n, t, pow, ki, acc, rare: 1 }, x || {});

// ---- poderes raros: uno por criatura, al azar (no depende del tipo) ----
A.WILD = [
  M('w_helado', 'Mordisco Helado', 'agua', 70, 2, 95, { stx: 'paralizado', stc: 30, d: 'Puede paralizar' }),
  M('w_vampiro', 'Golpe Vampiro', 'espiritu', 70, 3, 95, { drain: .5, d: 'Recupera la mitad del daño' }),
  M('w_meteoro', 'Meteoro', 'fuego', 150, 5, 70, { d: 'Enorme, pero puede fallar' }),
  M('w_rafaga', 'Ráfaga Triple', 'rayo', 30, 2, 95, { hits: [2, 4], d: 'Golpea de 2 a 4 veces' }),
  M('w_cabezazo', 'Cabezazo', 'tierra', 125, 3, 95, { recoil: .25, d: 'Se lastima un poco a sí mismo' }),
  M('w_rapido', 'Ataque Rápido', 'neutro', 45, 0, 100, { prio: 1, d: 'Siempre ataca primero' }),
  M('w_medita', 'Meditación', 'neutro', 0, 0, 100, { kig: 3, heal: .1, d: 'Gana 3 Ki y se cura un poco' }),
  M('w_danza', 'Danza Guerrera', 'neutro', 0, 2, 100, { buff: 'both', d: 'Sube ataque y defensa' }),
  M('w_polen', 'Polen Somnífero', 'planta', 40, 2, 95, { stx: 'aturdido', stc: 55, d: 'Puede dormir al rival un turno' }),
  M('w_fantasma', 'Llama Fantasma', 'fuego', 75, 3, 95, { stx: 'maldito', stc: 40, d: 'Puede maldecir' }),
  M('w_petalos', 'Lluvia de Pétalos', 'planta', 25, 3, 100, { hits: [3, 5], d: 'Golpea de 3 a 5 veces' }),
  M('w_puno', 'Puño Trueno', 'rayo', 85, 3, 95, { st: 30, crit: .25, d: 'Crítico frecuente' }),
  M('w_geiser', 'Géiser', 'agua', 100, 4, 90, { drain: .25, d: 'Recupera vida' }),
  M('w_eclipse', 'Eclipse', 'espiritu', 0, 3, 100, { cleanse: 1, heal: .2, d: 'Quita estados y cura' }),
  M('w_rugido', 'Rugido', 'tierra', 0, 1, 100, { debuff: 'atk', d: 'Baja el ataque del rival' }),
  M('w_estelar', 'Sello Estelar', 'neutro', 100, 5, 100, { sure: 1, crit: .3, d: 'Nunca falla' }),
  M('w_furia', 'Furia Final', 'neutro', 90, 3, 95, { desp: 1, d: 'Doble de fuerte con poca vida' }),
  M('w_tornado', 'Tornado de Hojas', 'planta', 80, 3, 95, { prio: 1, d: 'Ataca primero' }),
  M('w_niebla', 'Niebla Espesa', 'agua', 0, 2, 100, { debuff: 'acc', d: 'El rival falla más' }),
  M('w_ceniza', 'Lluvia de Ceniza', 'fuego', 60, 2, 100, { stx: 'quemado', stc: 50, d: 'Puede quemar' })
];
A.WILD.forEach(m => A.MOVES[m.id] = m);

// ---- rasgos: uno por criatura ----
A.TRAITS = {
  furia: { n: 'Furia', e: '😤', d: 'Con menos de 40% de vida pega 25% más fuerte' },
  coraza: { n: 'Coraza', e: '🐢', d: 'Resiste 12% más' },
  veloz: { n: 'Veloz', e: '💨', d: '15% más rápida' },
  vampiro: { n: 'Vampiro', e: '🦇', d: 'Recupera 12% del daño que hace' },
  suerte: { n: 'Suertuda', e: '🍀', d: '+12% de golpe crítico' },
  espinas: { n: 'Espinas', e: '🌵', d: 'Devuelve 15% del daño que recibe' },
  sabio: { n: 'Sabia', e: '🦉', d: 'Su equipo empieza con +1 Ki' },
  regen: { n: 'Regeneración', e: '💚', d: 'Se cura 3% cada turno' },
  toxico: { n: 'Tóxica', e: '☣️', d: 'Sus estados entran 15% más seguido' },
  gigante: { n: 'Gigante', e: '🐘', d: '+12% de vida, un poco más lenta' },
  esquivo: { n: 'Escurridiza', e: '🌀', d: '8% de esquivar cualquier ataque' },
  primer: { n: 'Iniciativa', e: '🎯', d: 'Su primer ataque al entrar pega 30% más' },
  tenaz: { n: 'Tenaz', e: '🛡️', d: 'Una vez por pelea aguanta un golpe mortal con 1 de vida' },
  lider: { n: 'Líder', e: '👑', d: 'Desde la banca, la que pelea tiene +6% ataque y defensa' }
};
const TR = Object.keys(A.TRAITS);
// habilidades de banca (ahora varían por criatura)
const BK = ['heal', 'atk', 'spd', 'def', 'enter', 'calm', 'ki', 'st:quemado', 'st:enraizado', 'st:paralizado', 'st:empapado', 'st:maldito'];
const BKN = { heal: 'Rocío', atk: 'Grito de guerra', spd: 'Viento rápido', def: 'Escudo', enter: 'Bienvenida', calm: 'Calma', ki: 'Concentración', 'st:quemado': 'Brasas', 'st:enraizado': 'Esporas', 'st:paralizado': 'Estática', 'st:empapado': 'Llovizna', 'st:maldito': 'Mal de ojo' };
A.BK_DESC = { heal: 'El aliado activo se cura 4% cada turno', atk: 'El aliado activo pega 10% más fuerte', spd: 'El aliado activo es 10% más veloz', def: 'El aliado activo resiste 10% más', enter: 'Al entrar, el aliado se cura 10%', calm: 'El aliado activo no puede ser maldito ni aturdido', ki: '+1 Ki al inicio de la pelea', 'st:quemado': 'Los ataques del aliado pueden quemar (10%)', 'st:enraizado': 'Los ataques del aliado pueden enraizar (10%)', 'st:paralizado': 'Los ataques del aliado pueden paralizar (10%)', 'st:empapado': 'Los ataques del aliado pueden empapar (10%)', 'st:maldito': 'Los ataques del aliado pueden maldecir (10%)' };

// gen de la criatura (los enemigos sin gen usan uno fijo por especie y nivel, igual en ambos aparatos)
A.gidOf = (c) => c.gid || ('x' + c.sp + c.f + c.lv);
A.genes = (c) => {
  if (!c) return null; const s = A.sp(c.sp); if (!s || s.minion) return { tr: null, rm: null, bk: s ? s.pk : 'atk', iv: [0, 0, 0, 0] };
  const g = A.gidOf(c); if (c._g && c._g.k === g) return c._g;
  const h = hash(g), h2 = hash(g + '#'), h3 = hash(g + '*');
  const out = { k: g, tr: TR[h % TR.length], rm: A.WILD[h2 % A.WILD.length].id, bk: BK[(h3 >>> 3) % BK.length], iv: [0, 1, 2, 3].map(i => (((h3 >>> (i * 5 + 8)) & 31) % 13 - 6) / 100) };
  Object.defineProperty(c, '_g', { value: out, enumerable: false, configurable: true, writable: true }); return out;
};
A.bk = (c) => (A.genes(c) || {}).bk || A.sp(c.sp).pk;
A.passiveOf = (c) => { const k = A.bk(c); return [BKN[k] || k, A.BK_DESC[k] || '']; };
A.trait = (c) => { const g = A.genes(c); return g && g.tr; };
// las estadísticas cambian un poquito de una criatura a otra (±6%)
const _stats = A.stats;
A.stats = (c) => { const s = _stats(c), g = A.genes(c); if (!g) return s; const iv = g.iv, tr = g.tr;
  return { hp: Math.round(s.hp * (1 + iv[0]) * (tr === 'gigante' ? 1.12 : 1)), atk: Math.round(s.atk * (1 + iv[1])), def: Math.round(s.def * (1 + iv[2])), spd: Math.round(s.spd * (1 + iv[3]) * (tr === 'gigante' ? .94 : 1)) }; };
// el poder raro se suma a sus ataques
const _moves = A.movesFor;
A.movesFor = (c) => { const ms = _moves(c), g = A.genes(c); if (g && g.rm && !ms.includes(g.rm)) ms.splice(Math.min(ms.length, [2, 3, 4, 5, 5, 5][c.f] || 2), 0, g.rm); return ms; };

// ---- sinergias de equipo ----
A.SYN = {
  arcoiris: { n: 'Arcoíris', e: '🌈', d: '4 tipos distintos o más: +8% ataque y defensa' },
  manada: { n: 'Manada', e: '🐺', d: '3 del mismo tipo: sus ataques de ese tipo pegan 15% más' },
  eco: { n: 'Eco', e: '🔁', d: '2 en la banca con la misma habilidad: esa habilidad vale doble' },
  tormenta: { n: 'Tormenta', e: '⛈️', d: 'Agua + Rayo: los estados entran 15% más seguido' },
  volcan: { n: 'Volcán', e: '🌋', d: 'Fuego + Tierra: +10% de golpe crítico' },
  santuario: { n: 'Santuario', e: '⛩️', d: 'Planta + Espíritu: las curas valen 30% más' },
  hermanos: { n: 'Almas gemelas', e: '🤝', d: '2 con el mismo rasgo: ese rasgo se hace 50% más fuerte' }
};
A.synOf = (cs) => {
  cs = cs.filter(Boolean); const ts = cs.map(c => A.sp(c.sp).t), set = new Set(ts), out = {};
  if (set.size >= 4) out.arcoiris = 1;
  const cnt = {}; ts.forEach(t => cnt[t] = (cnt[t] || 0) + 1); const pack = Object.keys(cnt).filter(t => cnt[t] >= 3); if (pack.length) out.manada = pack;
  const bc = {}; cs.forEach(c => { const k = A.bk(c); bc[k] = (bc[k] || 0) + 1; }); if (Object.values(bc).some(n => n >= 2)) out.eco = 1;
  if (set.has('agua') && set.has('rayo')) out.tormenta = 1;
  if (set.has('fuego') && set.has('tierra')) out.volcan = 1;
  if (set.has('planta') && set.has('espiritu')) out.santuario = 1;
  const tc = {}; cs.forEach(c => { const t = A.trait(c); if (t) tc[t] = (tc[t] || 0) + 1; }); const tw = Object.keys(tc).filter(t => tc[t] >= 2); if (tw.length) out.hermanos = tw;
  return out;
};
A.synHTML = (cs) => { const s = A.synOf(cs), ks = Object.keys(s); return ks.length ? ks.map(k => `<span class="ar-syn" title="${A.SYN[k].d}">${A.SYN[k].e} ${A.SYN[k].n}</span>`).join('') : '<span class="ar-syn off">Sin sinergias todavía</span>'; };

// ---- clima de cada pelea ----
A.WEATHER = [
  { id: 'sol', n: 'Sol abrasador', e: '☀️', up: 'fuego', down: 'agua', d: 'Fuego +20%, Agua −15%' },
  { id: 'lluvia', n: 'Lluvia', e: '🌧️', up: 'agua', down: 'fuego', d: 'Agua +20%, Fuego −15%' },
  { id: 'tormenta', n: 'Tormenta eléctrica', e: '🌩️', up: 'rayo', st: .1, d: 'Rayo +20% y más estados' },
  { id: 'niebla', n: 'Niebla misteriosa', e: '🌫️', up: 'espiritu', acc: -8, d: 'Espíritu +20%, todos fallan un poco más' },
  { id: 'primavera', n: 'Primavera', e: '🌸', up: 'planta', regen: .02, d: 'Planta +20% y se cura 2% por turno' },
  { id: 'sismo', n: 'Tierra temblorosa', e: '🪨', up: 'tierra', down: 'rayo', d: 'Tierra +20%, Rayo −15%' },
  { id: 'luna', n: 'Luna llena', e: '🌕', crit: .1, d: '+10% de críticos para todos' },
  { id: 'viento', n: 'Vendaval', e: '🌪️', ki: 1, d: 'Todos ganan 1 Ki extra por turno' },
  { id: 'calma', n: 'Día tranquilo', e: '🌤️', d: 'Sin efectos especiales' }
];
A.weatherFor = (r) => A.WEATHER[Math.floor(r * A.WEATHER.length) % A.WEATHER.length];

// ---- orden de desbloqueo distinto para cada quien (las que ya tienes no cambian) ----

A.unlockOrderFor = (P) => { const base = A.unlockOrder(); if (!P) return base; let s = hash('ord' + P.id) || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const a = base.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
})();
