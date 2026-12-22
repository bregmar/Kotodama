// Kotodama · Logros con premio (pedido de Mario, 2026-12-20: «logros para cada una de las cosas que tenemos, para todos los
// juegos; unos más fáciles, unos más difíciles, que nos den algo de premio, goshuin por ejemplo; que sean más de 100»).
// - Catálogo de ~150 logros en 7 grupos: Idioma, Escuela (kana, kanji, gramática, frases), Arena, Fiesta, Juegos de mesa, RPG y Colección.
// - Cuatro dificultades. Premio según dificultad (nunca mesada ni dinero):
//     Fácil      → 1 goshuin + 25 Esencia
//     Normal     → 1 goshuin + 60 Esencia + 15 fichas de fiesta
//     Difícil    → 2 goshuin + 150 Esencia + 40 fichas
//     Legendario → 3 goshuin + 400 Esencia + 100 fichas
//   Los goshuin de logro (kind 'logro', s.lg = id) van al libro de sellos y sirven para evolucionar criaturas como cualquier otro.
// - Se detectan solos al volver al Inicio; quedan «listos» y se reciben con una pequeña ceremonia (botón Recibir / Recibir todo).
// - Los 16 logros viejos de core.js (K.ACH, que ya daban 1 goshuin al terminar lecciones) son parte del catálogo con su mismo id:
//   si P.ach[id] existe ya se recibieron y no se vuelven a pagar; al recibirlos aquí también se marca P.ach[id].
// Datos: P.lg = { got: { id: fecha }, c: { contadores propios }, seen: n vistos } (se une entre aparatos: K.mergeP envuelto abajo).
// API: K.LOGROS.open(P), .render(el, P), .ready(P) (cuántos premios sin recibir), .scan(P), .bump(P, {clave: n}), .list.
// Contadores propios que llenan otros archivos: fzN (Fiestas jugadas) y fzM (minijuegos ganados), desde fiesta.js.
(function () {
  const K = window.K; if (!K) return;
  const G = K.games || (K.games = {});
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = (n, ...a) => { try { K.sfx && K.sfx[n] && K.sfx[n](...a); } catch (e) { } };
  const tone = (...a) => { try { K.sfx && K.sfx.on && K.tone && K.tone(...a); } catch (e) { } };
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const today = () => (K.today ? K.today() : new Date().toISOString().slice(0, 10));
  const LG = (P) => { const l = P.lg = P.lg || {}; l.got = l.got || {}; l.c = l.c || {}; return l; };
  const num = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);

  // ---------- lectura del avance (todo con try: si un juego aún no existe en el perfil, cuenta 0) ----------
  const st = (P, k) => num((P.stats || {})[k]);
  const days = (P) => Object.values(P.days || {}).filter(d => d && num(d.eff) >= 60).length;
  const best = (P) => { const v = P.vit || {}, a = P.ach || {}; return Math.max(num(v.best), num((P.streak || {}).n), a.st30 ? 30 : a.st7 ? 7 : a.st3 ? 3 : 0); };
  const stamps = (P, f) => (P.stamps || []).filter(f).length;
  const AR = (P) => P.arena || {};
  const coll = (P) => Object.values(AR(P).coll || {}).filter(Boolean);
  const species = (P) => new Set(coll(P).map(c => c.sp)).size;
  const maxOf = (arr, f) => arr.reduce((m, x) => Math.max(m, num(f(x))), 0);
  const gm = (P, k, f = 'w') => num(((P.games || {})[k] || {})[f]);
  const FZ = (P) => P.fiesta || {};
  const RP = (P) => P.rpg || {};
  const rpgLv = (xp) => { let lv = 1; xp = num(xp); while (lv < 60) { const n = Math.round(36 * Math.pow(lv, 1.55)); if (xp < n) break; xp -= n; lv++; } return lv; };
  const kanaN = (P, s) => Object.values(((P.kana || {}).it) || {}).filter(v => v && num(v.s) >= s).length;
  const kjGuru = (P) => Object.entries(((P.kj || {}).it) || {}).filter(([id, v]) => id[0] === 'k' && v && num(v.s) >= 5).length;
  const deep = (o, f) => Object.values(o || {}).reduce((n, l) => n + Object.values(l || {}).filter(f).length, 0);
  const acadUnits = (P) => { let n = 0; for (const c of Object.values(P.acad || {})) { const u = {}; for (const [k, v] of Object.entries(c || {})) { const [a] = k.split('-'); if (num(v) >= 3) u[a] = (u[a] || 0) + 1; } n += Object.values(u).filter(x => x >= 3).length; } return n; };
  const boards = () => ((G.FZ_ORDER || G.FZ_BOARDS || []).length) || 8;
  const chapters = () => ((window.KRPG && KRPG.CHAPTERS) || []).length || 12;
  const platinum = (P) => { try { return K.VIT ? K.VIT.tiers(P).filter(o => o.t >= 4).length : 0; } catch (e) { return 0; } };
  const gotN = (P) => Object.keys(LG(P).got).filter(id => !(BY[id] && BY[id].meta)).length;

  // Cada premio tiene un único destino. Los logros que abarcan varias
  // mesas o colecciones se quedan en el botón general de Logros.
  const juegos = { path: 'Idiomas', arena: 'Arena', fiesta: 'Fiesta', rpg: 'RPG',
    parchis: 'Parchís', domino: 'Dominó', chess: 'Ajedrez', liar: 'Dados mentirosos' };
  const mesas = { pz: 'parchis', dm: 'domino', ch: 'chess', ld: 'liar' };
  const destino = (cat, pre) => cat === 'mesa' ? mesas[pre] :
    cat === 'idioma' || cat === 'escuela' ? 'path' : cat;

  // ---------- catálogo ----------
  // [umbral, kanji, nombre, descripción, dificultad 1-4, id viejo de K.ACH (opcional)]
  const CAT = [
    { id: 'idioma', n: 'Idioma', c: '#e0453a' }, { id: 'escuela', n: 'Escuela', c: '#3a8fe0' }, { id: 'arena', n: 'Arena', c: '#8a4fe0' },
    { id: 'fiesta', n: 'Fiesta', c: '#f0a020' }, { id: 'mesa', n: 'Juegos de mesa', c: '#2fa76a' }, { id: 'rpg', n: 'RPG', c: '#5b6fd6' }, { id: 'col', n: 'Colección', c: '#c8902a' }
  ];
  const L = [], BY = {};
  const ser = (cat, pre, v, u, rows, o = {}) => rows.forEach(([t, k, n, d, dif, old]) => { const id = old || pre + t; const x = Object.assign({ id, cat, juego: destino(cat, pre), k, n, d: d || '', dif, v, t, u, ach: old || null }, o); L.push(x); BY[id] = x; });

  // Idioma
  ser('idioma', 'les', P => st(P, 'lessons'), 'lecciones', [
    [3, '学', 'Tres lecciones', 'Completa tres lecciones', 1],
    [1, '始', 'Primer paso', 'Completa tu primera lección', 1, 'first'], [10, '進', 'Diez lecciones', 'Completa 10 lecciones', 1, 'l10'], [25, '歩', 'En marcha', 'Completa 25 lecciones', 2],
    [50, '道', 'Cincuenta lecciones', 'Completa 50 lecciones', 2, 'l50'], [100, '百', 'Cien lecciones', 'Completa 100 lecciones', 3], [250, '師', 'Aprendiz de sabio', 'Completa 250 lecciones', 3],
    [500, '聖', 'Leyenda del Camino', 'Completa 500 lecciones', 4]]);
  ser('idioma', 'per', P => st(P, 'perfect'), 'lecciones perfectas', [
    [1, '正', 'Sin un error', 'Termina una lección sin equivocarte', 1], [5, '完', 'Perfección', '5 lecciones perfectas', 2, 'p5'], [25, '匠', 'Artesano', '25 lecciones perfectas', 3], [100, '極', 'Perfección absoluta', '100 lecciones perfectas', 4]]);
  ser('idioma', 'pal', P => Object.keys(P.srs || {}).length, 'palabras', [
    [25, '語', '25 palabras', 'Capi: aprende 25 palabras', 1, 'w25'], [100, '辞', '100 palabras', 'Capi: aprende 100 palabras', 2, 'w100'], [300, '博', '300 palabras', 'Capi: aprende 300 palabras', 2, 'w300'],
    [600, '典', 'Diccionario andante', 'Aprende 600 palabras', 3], [1000, '千', 'Mil palabras', 'Aprende 1000 palabras', 3], [2000, '万', 'Sabio de las palabras', 'Aprende 2000 palabras', 4]]);
  ser('idioma', 'voz', P => st(P, 'speakHi'), 'pronunciaciones de 85 % o más', [
    [1, '口', 'Primera palabra en voz alta', 'Pronuncia una palabra con 85 % o más', 1], [10, '声', 'Voz clara', 'Kitsu: 10 pronunciaciones de 85 % o más', 1, 's10'],
    [50, '響', 'Voz de templo', 'Kitsu: 50 pronunciaciones de 85 % o más', 2, 's50'], [200, '歌', 'Voz de oro', '200 pronunciaciones de 85 % o más', 3], [500, '雷', 'Voz de trueno', '500 pronunciaciones de 85 % o más', 4]]);
  ser('idioma', 'rep', P => st(P, 'cards'), 'tarjetas repasadas', [
    [50, '覚', 'Memoria de dragón', 'Ryu: repasa 50 flashcards', 1, 'c50'], [300, '龍', 'Gran dragón', 'Ryu: repasa 300 flashcards', 2, 'c300'],
    [1000, '憶', 'Memoria de hierro', 'Repasa 1000 flashcards', 3], [3000, '脳', 'Memoria legendaria', 'Repasa 3000 flashcards', 4]]);
  ser('idioma', 'hor', P => Math.floor(st(P, 'secs') / 3600), 'horas de práctica', [
    [1, '時', 'Una hora', 'Una hora de práctica en total', 1, 'h1'], [10, '刻', 'Diez horas', 'Diez horas de práctica', 2, 'h10'], [30, '勤', 'Treinta horas', '30 horas de práctica', 3], [100, '鍛', 'Cien horas', '100 horas de práctica', 4]]);
  ser('idioma', 'rac', best, 'días seguidos (tu mejor racha)', [
    [3, '火', 'Racha de 3 días', 'Practica 3 días seguidos', 1, 'st3'], [7, '継', 'Racha de 7 días', 'Una semana completa sin fallar', 1, 'st7'], [14, '炎', 'Racha de 14 días', 'Dos semanas seguidas', 2],
    [30, '鉄', 'Racha de 30 días', 'Un mes sin fallar', 3, 'st30'], [100, '屈', 'Imparable', '100 días seguidos', 4], [365, '年', 'Un año entero', '365 días seguidos', 4]]);
  ser('idioma', 'dia', days, 'días con práctica', [
    [10, '日', 'Diez días', 'Practica (1 minuto o más) en 10 días distintos', 1], [50, '勉', 'Cincuenta días', 'Practica en 50 días distintos', 2], [200, '恒', 'Doscientos días', 'Practica en 200 días distintos', 3]]);
  ser('idioma', 'exa', P => stamps(P, s => s.kind === 'exam'), 'exámenes aprobados', [
    [1, '合', 'Examen aprobado', 'Aprueba un examen de nivel', 2], [3, '昇', 'Tres niveles', 'Aprueba 3 exámenes de nivel', 3], [6, '頂', 'En la cima', 'Aprueba 6 exámenes de nivel', 4]]);
  ser('idioma', 'tal', P => stamps(P, s => s.kind === 'talk'), 'conversaciones superadas', [
    [1, '話', 'Primera conversación', 'Supera una conversación con tu mascota', 1], [5, '談', 'Buen conversador', 'Supera 5 conversaciones', 2], [20, '弁', 'Lengua de plata', 'Supera 20 conversaciones', 3]]);
  ser('idioma', 'uni', P => stamps(P, s => s.kind === 'unit' && !s.game), 'goshuin de categorías', [
    [1, '印', 'Primera categoría', 'Saca 3 estrellas en todas las lecciones de una categoría', 1], [10, '集', 'Diez categorías', '10 goshuin de categoría', 2], [30, '蔵', 'Treinta categorías', '30 goshuin de categoría', 3]]);
  ser('idioma', 'idi', P => (K.langsOf ? K.langsOf(P).length : (P.langs || []).length), 'idiomas', [
    [2, '二', 'Otro idioma', 'Empieza un segundo idioma', 2], [3, '多', 'Políglota', 'Estudia 3 idiomas', 3]]);

  // Escuela de Idiomas
  ser('escuela', 'kan', P => kanaN(P, 1), 'kana aprendidos', [
    [5, 'あ', 'Primeros kana', 'Aprende 5 kana', 1], [46, '仮', 'Silabario completo', 'Aprende 46 kana', 2], [100, '字', 'Todos los kana', 'Aprende 100 kana', 3]]);
  ser('escuela', 'kaq', P => kanaN(P, 9), 'kana quemados', [[46, '燃', 'Kana de fuego', 'Lleva 46 kana hasta «Quemado»', 4]]);
  ser('escuela', 'kjl', P => num((P.kj || {}).lv) || (P.kj ? 1 : 0), 'nivel de kanji', [
    [2, '漢', 'Nivel 2 de kanji', 'Sube al nivel 2 de kanji', 1], [5, '学', 'Nivel 5 de kanji', 'Sube al nivel 5 de kanji', 2], [10, '書', 'Nivel 10 de kanji', 'Sube al nivel 10 de kanji', 3], [20, '賢', 'Nivel 20 de kanji', 'Sube al nivel 20 de kanji', 4]]);
  ser('escuela', 'kjg', kjGuru, 'kanji en Gurú', [[10, '筆', 'Diez kanji Gurú', 'Lleva 10 kanji a Gurú', 2], [100, '墨', 'Cien kanji Gurú', 'Lleva 100 kanji a Gurú', 3]]);
  ser('escuela', 'gra', P => deep(P.gram, v => num(v) >= 3), 'reglas con 3 estrellas', [
    [1, '文', 'Primer Kotodama', 'Saca 3 estrellas en una clase del Dojo de Gramática', 1], [5, '法', 'Cinco reglas', '5 clases de gramática con 3 estrellas', 2], [15, '理', 'Maestro de gramática', '15 clases con 3 estrellas', 3]]);
  ser('escuela', 'frs', P => deep(P.frs, v => num(v) >= 3), 'frases bordadas', [
    [1, '守', 'Primera frase', 'Borda una frase omamori completa (3 hilos)', 1], [10, '縫', 'Diez frases', 'Borda 10 frases completas', 2], [30, '錦', 'Bordado de seda', 'Borda 30 frases completas', 3]]);

  // Arena
  ser('arena', 'cri', species, 'criaturas distintas', [
    [1, '卵', 'Primer compañero', 'Consigue tu primera criatura', 1], [5, '仲', 'Cinco amigos', '5 criaturas distintas', 2], [10, '群', 'Manada', '10 criaturas distintas', 2],
    [25, '獣', 'Domador', '25 criaturas distintas', 3], [50, '全', 'Kotodex completo', 'Las 50 criaturas de la temporada', 4]]);
  ser('arena', 'win', P => num(AR(P).wins), 'batallas ganadas', [
    [1, '勝', 'Primera victoria', 'Gana una batalla en la Arena', 1], [10, '戦', 'Diez victorias', 'Gana 10 batallas', 1], [50, '闘', 'Guerrero', 'Gana 50 batallas', 2],
    [150, '覇', 'Campeón de la Arena', 'Gana 150 batallas', 3], [500, '王', 'Rey de la Arena', 'Gana 500 batallas', 4]]);
  ser('arena', 'evo', P => maxOf(coll(P), c => c.f), 'evoluciones (la más alta)', [
    [1, '変', 'Primera evolución', 'Evoluciona una criatura', 2], [3, '化', 'Tercera forma', 'Lleva una criatura a su forma 4', 3], [5, '金', 'Legendaria metálica', 'Lleva una criatura a su forma final', 4]]);
  ser('arena', 'lvl', P => maxOf(coll(P), c => c.lv), 'nivel de tu mejor criatura', [
    [20, '力', 'Nivel 20', 'Una criatura llega a nivel 20', 2], [40, '剛', 'Nivel 40', 'Una criatura llega a nivel 40', 3], [60, '神', 'Nivel 60', 'Una criatura llega al nivel máximo', 4]]);
  ser('arena', 'tor', P => num((AR(P).tower || {}).best), 'pisos de la Torre', [
    [5, '塔', 'Torre: piso 5', 'Llega al piso 5 de la Torre del Desafío', 2], [10, '登', 'Torre: piso 10', 'Llega al piso 10', 3], [25, '天', 'Torre: piso 25', 'Llega al piso 25', 4]]);
  ser('arena', 'med', P => Object.keys(AR(P).badges || {}).length, 'medallas', [[1, '章', 'Primera medalla', 'Gana una medalla de la Arena', 2], [8, '勲', 'Pecho de medallas', 'Gana 8 medallas', 3]]);
  ser('arena', 'vil', P => stamps(P, s => s.kind === 'gold'), 'villanos vencidos', [
    [1, '鬼', 'Villano vencido', 'La familia vence al villano de la semana', 2], [5, '退', 'Cazavillanos', 'Vence a 5 villanos semanales', 3]]);
  ser('arena', 'nom', P => coll(P).filter(c => c.nick).length, 'criaturas con nombre', [[1, '名', 'Un nombre propio', 'Ponle nombre a una criatura', 1]]);
  ser('arena', 'equ', P => (AR(P).team || []).length, 'criaturas en tu equipo', [[5, '隊', 'Equipo completo', 'Ten 5 criaturas en tu equipo', 2]]);
  ser('arena', 'ord', P => num((AR(P).horde || {}).best), 'oleadas de Hordas', [[10, '波', 'Ola tras ola', 'Aguanta 10 oleadas en Hordas', 3]]);

  // Fiesta
  ser('fiesta', 'fzn', P => num(LG(P).c.fzN), 'Fiestas jugadas', [
    [1, '祭', 'Primera Fiesta', 'Juega una Fiesta Kotodama completa', 1], [10, '宴', 'Fiestero', 'Juega 10 Fiestas', 2], [50, '踊', 'Alma de la fiesta', 'Juega 50 Fiestas', 3]]);
  ser('fiesta', 'fzw', P => num(FZ(P).wins), 'Fiestas ganadas', [
    [1, '優', 'Campeón de Fiesta', 'Gana una Fiesta Kotodama', 1], [5, '栄', 'Cinco coronas', 'Gana 5 Fiestas', 2], [15, '誉', 'Gloria del festival', 'Gana 15 Fiestas', 3], [40, '伝', 'Leyenda de la Fiesta', 'Gana 40 Fiestas', 4]]);
  ser('fiesta', 'fzm', P => num(LG(P).c.fzM), 'minijuegos ganados', [
    [1, '技', 'Primer minijuego', 'Gana un minijuego en la Fiesta', 1], [25, '巧', 'Habilidoso', 'Gana 25 minijuegos', 2], [100, '達', 'As de los minijuegos', 'Gana 100 minijuegos', 3]]);
  ser('fiesta', 'fzc', P => num(FZ(P).cleared), 'mapas superados', [
    [3, '旅', 'Viajero', 'Supera 3 mapas de la Fiesta', 2], [99, '巡', 'Peregrino', 'Supera todos los mapas', 3]]);
  ser('fiesta', 'fzr', P => (FZ(P).r30 ? 30 : FZ(P).r15 ? 15 : 0), 'rondas en una Fiesta', [[15, '長', 'Fiesta larga', 'Termina una Fiesta de 15 rondas o más', 1], [30, '久', 'Maratón', 'Termina una Fiesta de 30 rondas', 3]]);
  ser('fiesta', 'fzf', P => num(FZ(P).tot), 'fichas de fiesta ganadas', [[1000, '福', 'Bolsa de fichas', 'Gana 1000 fichas de fiesta en total', 2], [10000, '富', 'Tesoro de fichas', 'Gana 10 000 fichas en total', 3]]);
  ser('fiesta', 'hoj', P => (G.FZ_HOJU ? G.FZ_HOJU.owned(P) : (FZ(P).hoju || [])).length, 'esferas misteriosas', [
    [1, '珠', 'Esfera misteriosa', 'Encuentra una esfera hōju', 2], [7, '宝', 'Las siete esferas', 'Reúne las 7 esferas', 4]], { sec: 1 });
  ser('fiesta', 'hak', P => (FZ(P).hakuryu ? 1 : 0), 'dragón', [[1, '白', 'El dragón blanco', 'Despierta a Hakuryū', 4]], { sec: 1 });

  // Completar una partida también cuenta aunque no se gane.
  for (const [k, juego] of Object.entries(mesas)) {
    ser('mesa', 'partida' + k, P => gm(P, k, 'n'), 'partidas terminadas',
      [[1, '遊', 'Debut en ' + juegos[juego], 'Termina una partida de ' + juegos[juego], 1]], { juego });
  }
  // Juegos de mesa
  ser('mesa', 'pz', P => gm(P, 'pz'), 'partidas de parchís ganadas', [[1, '駒', 'Parchís: primera', 'Gana una partida de parchís', 1], [10, '双', 'Parchís: diez', 'Gana 10 partidas de parchís', 2], [50, '盤', 'Rey del parchís', 'Gana 50 partidas de parchís', 3]]);
  ser('mesa', 'dm', P => gm(P, 'dm'), 'partidas de dominó ganadas', [[1, '牌', 'Dominó: primera', 'Gana una partida de dominó', 1], [10, '骨', 'Dominó: diez', 'Gana 10 partidas de dominó', 2], [50, '石', 'Rey del dominó', 'Gana 50 partidas de dominó', 3]]);
  ser('mesa', 'ch', P => gm(P, 'ch'), 'partidas de ajedrez ganadas', [[1, '将', 'Ajedrez: primera', 'Gana una partida de ajedrez', 1], [10, '軍', 'Ajedrez: diez', 'Gana 10 partidas de ajedrez', 2], [50, '帝', 'Gran maestro', 'Gana 50 partidas de ajedrez', 3]]);
  ser('mesa', 'ld', P => gm(P, 'ld'), 'partidas de dados mentirosos ganadas', [[1, '賽', 'Dados: primera', 'Gana una partida de dados mentirosos', 1], [10, '嘘', 'Mentiroso experto', 'Gana 10 partidas de dados', 2], [50, '狐', 'Zorro astuto', 'Gana 50 partidas de dados', 3]]);
  ser('mesa', 'jug', P => ['pz', 'dm', 'ch', 'ld'].reduce((s, k) => s + gm(P, k, 'n'), 0), 'partidas jugadas', [[25, '遊', 'Noche de juegos', 'Juega 25 partidas de mesa', 2], [200, '戯', 'Familia jugadora', 'Juega 200 partidas de mesa', 3]]);
  ser('mesa', 'aca', acadUnits, 'unidades de academia con 3 estrellas', [[1, '塾', 'Alumno de academia', 'Completa una unidad de la escuela de ajedrez o dominó', 1], [10, '校', 'Graduado', 'Completa 10 unidades de academia', 3]]);

  // RPG
  ser('rpg', 'cap', P => num(RP(P).ch), 'capítulos terminados', [
    [1, '序', 'Primer capítulo', 'Termina el capítulo 1 del RPG', 1], [4, '夜', 'Primera noche', 'Termina 4 capítulos', 2], [8, '月', 'Segunda noche', 'Termina 8 capítulos', 3], [99, '静', 'El Nombre del Silencio', 'Termina toda la historia', 4]]);
  ser('rpg', 'bat', P => Math.max(num(LG(P).c.bat), Object.keys(RP(P).won || {}).length), 'batallas del RPG ganadas', [[1, '刃', 'Primera batalla', 'Gana una batalla del RPG', 1], [25, '剣', 'Espada veterana', 'Gana 25 batallas', 2], [75, '侍', 'Samurái', 'Gana 75 batallas', 3]]);
  ser('rpg', 'hlv', P => Math.max(maxOf(Object.values(RP(P).xp || {}), rpgLv), maxOf(Object.values(RP(P).px?.xp || {}), xp => window.KRPGB?.lvOf(xp).lv || rpgLv(xp))), 'nivel de tu mejor héroe', [[10, '武', 'Héroe nivel 10', 'Un héroe llega a nivel 10', 2], [30, '豪', 'Héroe nivel 30', 'Un héroe llega a nivel 30', 3]]);
  ser('rpg', 'rpw', P => num((RP(P).words || {}).ok), 'palabras contestadas en batalla', [[100, '言', 'Palabras de poder', 'Contesta 100 palabras en las batallas', 2], [1000, '魂', 'Alma de las palabras', 'Contesta 1000 palabras en las batallas', 3]]);
  ser('rpg', 'ryo', P => num(RP(P).ryo), 'ryō', [[2000, '両', 'Bolsa de ryō', 'Junta 2000 ryō', 2]]);

  // Colección
  ser('col', 'gos', P => (P.stamps || []).length, 'goshuin en tu libro', [[10, '帳', 'Libro de sellos', '10 goshuin en tu libro', 1], [50, '頁', 'Libro lleno', '50 goshuin', 2], [150, '綴', 'Coleccionista', '150 goshuin', 3], [300, '巻', 'Biblioteca de sellos', '300 goshuin', 4]]);
  ser('col', 'reg', P => num((P.vit || {}).n), 'regalos diarios abiertos', [[7, '贈', 'Semana de regalos', 'Abre 7 regalos diarios', 1], [30, '恵', 'Mes de regalos', 'Abre 30 regalos diarios', 2], [100, '縁', 'Cien regalos', 'Abre 100 regalos diarios', 3]]);
  ser('col', 'pla', platinum, 'trofeos de platino', [[1, '輝', 'Primer platino', 'Lleva un trofeo de la vitrina a platino', 3], [5, '殿', 'Salón de platino', '5 trofeos de platino', 4]]);
  ser('col', 'ess', P => num(P.essTot), 'Esencia ganada', [[1000, '精', 'Mil de Esencia', 'Gana 1000 de Esencia en total', 1], [10000, '霊', 'Río de Esencia', 'Gana 10 000 de Esencia en total', 3]]);
  ser('col', 'lgr', gotN, 'logros recibidos', [[25, '星', 'Cazador de logros', 'Recibe 25 logros', 2], [60, '彗', 'Estrella fugaz', 'Recibe 60 logros', 3], [120, '宇', 'Universo Kotodama', 'Recibe 120 logros', 4]], { meta: 1 });

  // Un único compañero adicional. Se respeta el huevo inicial, las especies
  // de la Torre y la progresión de lecciones. Sin sorteo al abrir el premio.
  const premioId = 'lgViaje3';
  const siguiente = P => {
    const A = window.ARENA;
    if (!A?.giveBonus || !A.unlockOrderFor || !coll(P).length || AR(P).coll[premioId]) return null;
    const tengo = new Set(coll(P).map(c => c.sp));
    return A.unlockOrderFor(P).find(s => !tengo.has(s.id)) || null;
  };
  ser('arena', 'viaje', gotN, 'premios recibidos', [
    [3, '友', 'Compañero de viaje', 'Recibe 3 premios de cualquier juego o de idiomas y elige tu primera criatura en Arena', 2]
  ], { meta: true, compañero: true });

  // umbrales «todos» que dependen de los datos cargados
  const tgt = (x) => x.id === 'fzc99' ? boards() : x.id === 'cap99' ? chapters() : x.t;

  // ---------- premios ----------
  const DIF = [null, { n: 'Fácil', c: '#d08a4e', g: 1, e: 25, f: 0 }, { n: 'Normal', c: '#c9d3e2', g: 1, e: 60, f: 15 }, { n: 'Difícil', c: '#ffc93d', g: 2, e: 150, f: 40 }, { n: 'Legendario', c: '#b8f2ff', g: 3, e: 400, f: 100 }];
  const val = (P, x) => { try { return num(x.v(P)); } catch (e) { return 0; } };
  const state = (P, x) => { const l = LG(P); if (l.got[x.id] || (x.ach && P.ach && P.ach[x.ach])) return 'got'; if (x.compañero && !coll(P).length) return 'lock';
    return val(P, x) >= tgt(x) ? 'ready' : 'lock'; };
  const readyList = (P) => L.filter(x => state(P, x) === 'ready');
  const give = (P, x) => { const l = LG(P), d = DIF[x.dif], out = { g: 0, e: 0, f: 0, st: [] }; if (state(P, x) !== 'ready') return out;
    if (x.compañero) {
      const sp = siguiente(P);
      if (sp) {
        window.ARENA.giveBonus(P, sp.id, premioId);
        P.arena.bonus = num(P.arena.bonus) + 1;
        out.sp = sp;
      }
    }
    l.got[x.id] = today(); if (x.ach) { P.ach = P.ach || {}; P.ach[x.ach] = P.ach[x.ach] || today(); }
    P.stamps = P.stamps || [];
    for (let i = 0; i < d.g; i++) { const s = { k: x.k, t: `Logro: ${x.n}${d.g > 1 ? ` · sello ${i + 1}` : ''}`, d: x.d, kind: 'logro', lg: x.id, date: today(), sub: '実績' }; P.stamps.push(s); out.st.push(s); out.g++; }
    out.e = K.essGain ? K.essGain(P, d.e) : 0; out.f = d.f && K.fichaGain ? K.fichaGain(P, d.f) : 0; return out; };

  // ---------- íconos dibujados (sin emojis) ----------
  const ICO = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    seal: '<svg viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="5" fill="#fbf4e6" stroke="#7a1a14" stroke-width="2"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#d93a2f" stroke-width="3"/><circle cx="16" cy="16" r="3" fill="#d93a2f"/></svg>',
    ess: '<svg viewBox="0 0 32 32"><path d="M16 2l7 10-7 18-7-18z" fill="#8ee8ff" stroke="#1c4a66" stroke-width="2" stroke-linejoin="round"/><path d="M9 12h14M16 2v28" stroke="#1c4a66" stroke-width="1.4" opacity=".6"/><path d="M12 9l4-5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    ficha: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#ffcf3d" stroke="#7a4a00" stroke-width="2"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#c98a00" stroke-width="2" stroke-dasharray="3 2.4"/><path d="M16 10l1.8 3.8 4.2.5-3.1 2.8.9 4.1-3.8-2.1-3.8 2.1.9-4.1-3.1-2.8 4.2-.5z" fill="#fff6c8" stroke="#a86a00" stroke-width="1"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    hub: '<svg viewBox="0 0 48 48"><circle cx="24" cy="20" r="14" fill="#ffc93d" stroke="#6b3d00" stroke-width="2.4"/><circle cx="24" cy="20" r="9.5" fill="#ffe7a0" stroke="#c98a00" stroke-width="1.6"/><path d="M24 13.5l2 4.2 4.6.6-3.4 3.1 1 4.6-4.2-2.4-4.2 2.4 1-4.6-3.4-3.1 4.6-.6z" fill="#d9a020" stroke="#7a4a00" stroke-width="1.2" stroke-linejoin="round"/><path d="M15 31l-4 12 6-3 3 5 4-11M33 31l4 12-6-3-3 5-4-11" fill="#d93a2f" stroke="#5a0a14" stroke-width="2" stroke-linejoin="round"/></svg>'
  };
  const medal = (x, s, size = 64) => { const d = DIF[x.dif], hid = x.sec && s === 'lock', id = 'lgm' + x.id;
    const ring = s === 'lock' ? ['#4a4260', '#2a2338'] : x.dif === 4 ? ['#e9fbff', '#5fb8d8'] : x.dif === 3 ? ['#fff0a8', '#c98a00'] : x.dif === 2 ? ['#ffffff', '#8b98ad'] : ['#ffd2a8', '#9a5a26'];
    const face = s === 'lock' ? '#2c2540' : '#fbf4e6', ink = s === 'lock' ? '#6e6588' : '#c4271f';
    return `<svg class="lg-medal" viewBox="0 0 64 64" width="${size}" height="${size}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ring[0]}"/><stop offset="1" stop-color="${ring[1]}"/></linearGradient></defs>
      ${s !== 'lock' && x.dif === 4 ? Array.from({ length: 12 }, (_, i) => `<path d="M32 32L${32 + Math.cos(i * .5236) * 31} ${32 + Math.sin(i * .5236) * 31}" stroke="#bff4ff" stroke-width="2" opacity=".55"/>`).join('') : ''}
      <circle cx="32" cy="32" r="28" fill="url(#${id})" stroke="rgba(0,0,0,.45)" stroke-width="2"/>
      ${Array.from({ length: 16 }, (_, i) => `<circle cx="${32 + Math.cos(i * .3927) * 24.6}" cy="${32 + Math.sin(i * .3927) * 24.6}" r="1.3" fill="rgba(0,0,0,.25)"/>`).join('')}
      <circle cx="32" cy="32" r="21" fill="${face}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
      <circle cx="32" cy="32" r="17" fill="none" stroke="${ink}" stroke-width="2" opacity="${s === 'lock' ? .5 : .85}"/>
      <text x="32" y="${hid ? 40 : 41.5}" text-anchor="middle" font-size="${hid ? 22 : 24}" font-family="Yuji Syuku,serif" fill="${ink}">${hid ? '?' : esc(x.k)}</text>
      <path d="M14 18a21 21 0 0 1 22-9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></svg>`; };
  const fmt = (n) => n >= 10000 ? Math.round(n / 1000) + ' mil' : String(n);
  const rewHTML = (x) => { const d = DIF[x.dif]; return `<span class="lg-rw"><i>${ICO.seal}</i>${d.g}</span><span class="lg-rw"><i>${ICO.ess}</i>${d.e}</span>${d.f ? `<span class="lg-rw"><i>${ICO.ficha}</i>${d.f}</span>` : ''}`; };

  // ---------- pantalla ----------
  let filt = 'todo';
  const retrato = sp => `<img class="lg-amigo" src="${esc(window.ARENA.img({ sp: sp.id, f: 0 }))}" alt="">`;
  const cardHTML = (P, x) => { const s = state(P, x), v = val(P, x), t = tgt(x), hid = x.sec && s === 'lock', p = Math.min(1, v / t), d = DIF[x.dif];
    const sp = x.compañero && s !== 'got' && siguiente(P);
    const extra = !x.compañero || s === 'got' ? '' : !coll(P).length ? 'Elige primero tu criatura inicial en Arena' :
      sp ? 'Nueva criatura para tu colección de Arena' : 'Tu colección está completa. Recibe los premios de abajo.';
    return `<div class="lg-card ${s}" data-id="${x.id}" style="--dc:${d.c};--cc:${CAT.find(c => c.id === x.cat).c}">
      <div class="lg-mw">${sp ? retrato(sp) : medal(x, s)}${s === 'got' ? '<i class="lg-hanko">達成</i>' : ''}</div>
      <div class="lg-tx"><b>${hid ? 'Logro secreto' : esc(sp ? sp.forms[0] : x.n)}</b><small>${hid ? 'Sigue jugando para descubrirlo' : esc(extra || x.d)}</small>
        ${x.compañero && s === 'lock' ? '<small>Recibe 3 premios de juegos o idiomas</small>' : ''}
        ${s === 'lock' && !hid ? `<div class="lg-bar"><i style="width:${(p * 100).toFixed(1)}%"></i></div><em class="lg-num">${fmt(Math.min(v, t))} / ${fmt(t)}</em>` : ''}
        <div class="lg-foot"><span class="lg-dif">${d.n}</span>${rewHTML(x)}</div></div>
      ${s === 'ready' ? `<button class="lg-get" data-get="${x.id}">Recibir</button>` : s === 'got' ? `<span class="lg-ok">${esc(fmtDate(LG(P).got[x.id] || (P.ach || {})[x.ach]))}</span>` : `<span class="lg-lk">${ICO.lock}</span>`}</div>`; };
  const fmtDate = (d) => { if (!d) return 'Recibido'; const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d); return m ? `${+m[3]}/${+m[2]}/${m[1].slice(2)}` : 'Recibido'; };
  const order = (P, a) => { const w = { ready: 0, lock: 1, got: 2 }; return a.map(x => ({ x, s: state(P, x), p: val(P, x) / tgt(x) })).sort((A, B) => w[A.s] - w[B.s] || (A.s === 'lock' ? B.p - A.p : 0)).map(o => o.x); };
  const render = (el, P, opts = {}) => { if (!el || !P) return;
    const juego = opts.juego;
    const grupo = juego ? L.filter(x => x.juego === juego) : L;
    const tot = grupo.length, got = grupo.filter(x => state(P, x) === 'got').length;
    const rd = grupo.filter(x => state(P, x) === 'ready'), pct = Math.round(got / tot * 100);
    const list = juego ? grupo : filt === 'todo' ? L : filt === 'listos' ? rd : L.filter(x => x.cat === filt);
    el.innerHTML = `<div class="lg-head">${opts.back ? `<button class="lg-home" data-back>${ICO.back}<small>Volver</small></button>` : ''}
        <div class="lg-ttl"><b>${juegos[juego] || 'Logros'}</b><small>${got} de ${tot} recibidos</small></div>
        <div class="lg-ring" style="--p:${pct}"><b>${pct}%</b></div>
        ${rd.length ? `<button class="lg-all" data-all>${juego ? 'Recibir' : 'Recibir todo'} <i>${rd.length}</i></button>` : ''}</div>
      ${juego ? `<div class="lg-local"><b>${rd.length ? rd.length === 1 ? 'Un premio disponible' : rd.length + ' premios disponibles' : 'Premios recogidos'}</b><button data-ver>Todos los logros</button></div>` : `
      <div class="lg-tabs">${[['todo', 'Todos'], ...(rd.length ? [['listos', 'Listos']] : []), ...CAT.map(c => [c.id, c.n])].map(([id, n]) => { const cnt = id === 'todo' ? rd.length : id === 'listos' ? rd.length : rd.filter(x => x.cat === id).length;
        return `<button class="${filt === id ? 'on' : ''}" data-f="${id}" ${CAT.find(c => c.id === id) ? `style="--cc:${CAT.find(c => c.id === id).c}"` : ''}>${n}${cnt && id !== 'todo' && id !== 'listos' ? `<i class="lg-cuenta">${cnt}</i>` : ''}</button>`; }).join('')}</div>
      <div class="lg-legend">${DIF.slice(1).map(d => `<span style="--dc:${d.c}"><b>${d.n}</b>${ICO.seal.replace('<svg', '<svg width="16" height="16"')}×${d.g} · ${d.e} Esencia${d.f ? ` · ${d.f} fichas` : ''}</span>`).join('')}</div>`}
      <div class="lg-grid">${order(P, list).map(x => cardHTML(P, x)).join('') || '<p class="lg-empty">¡No hay premios pendientes!</p>'}</div>`;
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S('tap'); filt = b.dataset.f; render(el, P, opts); el.querySelector('.lg-grid') && (el.querySelector('.lg-grid').scrollTop = 0); });
    el.querySelectorAll('[data-get]').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); claim(P, [BY[b.dataset.get]], () => { if (filt === 'listos' && !readyList(P).length) filt = 'todo'; render(el, P, opts); }); });
    const ver = el.querySelector('[data-ver]');
    if (ver) ver.onclick = () => { S('tap'); filt = 'todo'; render(el, P, { back: opts.back }); };
    const ab = el.querySelector('[data-all]'); if (ab) ab.onclick = () => claim(P, rd, () => { if (filt === 'listos') filt = 'todo'; render(el, P, opts); });
    const bk = el.querySelector('[data-back]'); if (bk) bk.onclick = () => { S('tap'); opts.back(); };
    el.querySelectorAll('.lg-card.lock,.lg-card.got').forEach(c => c.onclick = () => { c.classList.remove('lg-wig'); void c.offsetWidth; c.classList.add('lg-wig'); S('tap'); });
  };
  const open = (P, f, juego) => { P = P || (K.cur && K.cur()); if (!P) return; filt = f || (readyList(P).length ? 'listos' : 'todo');
    const o = document.createElement('div'); o.className = 'lg-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', juegos[juego] || 'Logros'); o.innerHTML = '<div class="lg-bg"></div><div class="lg-in"></div>'; document.body.appendChild(o);
    const close = () => { if (o.classList.contains('out')) return; o.classList.add('out'); setTimeout(() => { o.remove(); refreshHub(P); }, 240); };
    render(o.querySelector('.lg-in'), P, { back: close, juego }); return o; };

  // ---------- ceremonia de premio ----------
  const claim = (P, list, done) => {
    list = [...new Set(list)].filter(x => x && state(P, x) === 'ready'); if (!list.length) return done && done();
    // Cobrar únicamente lo que se mostró. Los logros que se desbloqueen
    // ahora siguen disponibles para que el jugador decida cuándo abrirlos.
    const tot = { g: 0, e: 0, f: 0, st: [] };
    for (const x of list) {
      const r = give(P, x);
      tot.g += r.g; tot.e += r.e; tot.f += r.f; tot.st.push(...r.st);
      if (r.sp) tot.sp = r.sp;
    }
    try { K.save && K.save(P.id); } catch (e) { }
    refreshHub(P);
    const x0 = list.find(x => x.compañero) || list.slice().sort((a, b) => b.dif - a.dif)[0], d = DIF[x0.dif];
    const o = document.createElement('div'); o.className = 'lg-cer'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Premio recibido'); o.style.setProperty('--dc', d.c);
    o.innerHTML = `<div class="lg-rays"></div><small class="lg-kick">${tot.sp ? 'Nueva criatura en Arena' : list.length > 1 ? `¡${list.length} logros!` : '¡Logro conseguido!'}</small>
      <div class="lg-big">${tot.sp ? retrato(tot.sp) : medal(x0, 'got', 150)}</div><h2>${esc(tot.sp ? tot.sp.forms[0] : x0.n)}</h2><p>${tot.sp ? 'Ya está en tu colección' : esc(x0.d)}${list.length > 1 ? ` <span class="lg-more">y ${list.length - 1} más</span>` : ''}</p>
      <div class="lg-paper">${tot.st[0] && K.goshuinSVG ? K.goshuinSVG(tot.st[0], false) : ''}</div>
      <div class="lg-prize"><span><i>${ICO.seal}</i><b data-n="${tot.g}">+0</b><small>goshuin</small></span><span><i>${ICO.ess}</i><b data-n="${tot.e}">+0</b><small>Esencia</small></span>${tot.f ? `<span><i>${ICO.ficha}</i><b data-n="${tot.f}">+0</b><small>fichas</small></span>` : ''}</div>
      <button class="lg-big-btn" id="lgOk">¡Genial!</button>`;
    document.body.appendChild(o); S('fanfare'); if (x0.dif >= 3) [0, 4, 7, 12, 16].forEach((s, j) => tone(523 * Math.pow(2, s / 12), j * .08, .5, 'triangle', .07));
    setTimeout(() => { if (!o.isConnected) return; S('stamp'); try { navigator.vibrate && navigator.vibrate([20, 40, 30]); } catch (e) { } }, RM ? 0 : 1300);
    setTimeout(() => { if (!o.isConnected) return; o.classList.add('rew'); o.querySelectorAll('[data-n]').forEach((el, k) => { const n = +el.dataset.n, t0 = performance.now() + k * 220; const step = () => { if (!o.isConnected) return; const p = RM ? 1 : Math.max(0, Math.min(1, (performance.now() - t0) / 700)); el.textContent = '+' + Math.round(n * (1 - Math.pow(1 - p, 3))); if (p > 0 && p < 1 && Math.random() < .3) tone(1200 + p * 800, 0, .03, 'square', .02); if (p < 1) requestAnimationFrame(step); else S('coin'); }; requestAnimationFrame(step); }); }, RM ? 0 : 2300);
    if (K.petals && x0.dif >= 3) setTimeout(() => K.petals(50), 400);
    o.querySelector('#lgOk').onclick = () => { if (o.classList.contains('out')) return; S('tap'); o.classList.add('out'); setTimeout(() => { o.remove(); done && done(); }, 220); }; };

  // ---------- aviso en el Inicio y botón temporal ----------
  const busy = () => document.querySelector('.ov,.ar-ov,.kx-title,.modal,.vt,.vt-gift,.vt-rev,.fz,#fzov,.les,.lg-ov,.lg-cer');
  const regalo = `<svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="#7c2616" stroke-width="1.8" stroke-linejoin="round">
    <path d="M18 13C-2 12 10-5 18 11C26-5 38 12 18 13Z" fill="#ffd033"/>
    <path d="M5 15H31V30Q31 33 28 33H8Q5 33 5 30Z" fill="#ffbe34"/>
    <path d="M6 18H30V22H6Z" fill="#e27a22" stroke="none"/>
    <rect x="3" y="12" width="30" height="7" rx="2" fill="#ffe889"/>
    <path d="M15 12H21V33H15Z" fill="#e93846"/><path d="M7 14H13M24 14H29" stroke="#fff"/>
  </svg>`;
  const premiosInicio = (P, list) => {
    const root = document.querySelector('.kx-hub');
    if (!root || K.cur?.() !== P) return;
    const counts = {};
    for (const x of list) if (x.juego) counts[x.juego] = (counts[x.juego] || 0) + 1;
    root.querySelectorAll('.kh-art[data-kx], .kh-g[data-kx]').forEach(tile => {
      const juego = tile.dataset.kx, n = counts[juego] || 0;
      let cell = tile.closest('.lg-tile'), b = cell?.querySelector('.lg-gift');
      if (!n) { b?.remove(); return; }
      // Botones hermanos. Cobrar nunca dispara la apertura del juego.
      if (!cell) {
        cell = document.createElement('div');
        cell.className = 'lg-tile' + (juego === 'path' ? ' lg-lang' : '');
        tile.before(cell); cell.appendChild(tile);
      }
      if (!b) {
        b = document.createElement('button'); b.type = 'button';
        b.className = 'lg-gift'; b.dataset.premios = juego;
        b.innerHTML = `<span>${regalo}<b></b></span>`;
        b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); };
        b.onclick = () => {
          if (K.cur?.() !== P || busy() || root.querySelector('.kx-go')) return;
          S('select'); open(P, null, juego);
        };
        cell.appendChild(b);
      }
      b.querySelector('b').textContent = n;
      b.setAttribute('aria-label', juegos[juego] + ', ' + n + (n === 1 ? ' premio disponible' : ' premios disponibles'));
    });
  };
  const seen = {}; // por sesión: un aviso por logro
  const refreshHub = (P) => {
    if (!P || K.cur?.() !== P) return;
    const list = readyList(P), n = list.length;
    premiosInicio(P, list);
    K.dock?.badges();
    document.querySelectorAll('[data-lg-badge]').forEach(b => { let i = b.querySelector('.kx-badge'); if (!n) { i && i.remove(); return; } if (!i) { i = document.createElement('i'); i.className = 'kx-badge'; (b.querySelector('.kx-rbi') || b).appendChild(i); } i.textContent = n; }); };
  const addHubButton = (P) => { if (K.LOGROS_TAB) { document.querySelectorAll('.lg-hb').forEach(b => b.remove()); return; }
    const rbs = document.querySelector('.kx-hub .kx-rbs'); if (!rbs || rbs.querySelector('.lg-hb')) return;
    const b = document.createElement('button'); b.className = 'kx-rb lg-hb'; b.setAttribute('aria-label', 'Logros'); b.setAttribute('data-lg-badge', ''); b.innerHTML = `<span class="kx-rbi">${ICO.hub}</span><small>Logros</small>`;
    const vb = rbs.querySelector('.vt-hb'); vb ? rbs.insertBefore(b, vb.nextSibling) : rbs.appendChild(b);
    b.onclick = () => { S('select'); const r = b.getBoundingClientRect(), go = () => open(P); K.ini && K.ini.iris ? K.ini.iris(r.left + r.width / 2, r.top + r.height / 2, '#2a1530', go) : go(); }; };
  const toast = (P, x, n) => { const t = document.createElement('button'); t.className = 'lg-toast'; t.style.setProperty('--dc', DIF[x.dif].c);
    t.innerHTML = `${medal(x, 'got', 46)}<span><small>${n > 1 ? `¡${n} logros nuevos!` : '¡Logro nuevo!'}</small><b>${esc(x.n)}</b><em>Toca para recibir tu premio</em></span>`;
    document.body.appendChild(t); S('levelup'); const bye = () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }; const tm = setTimeout(bye, 5200);
    t.onclick = () => { clearTimeout(tm); t.remove(); if (K.cur?.() === P && !busy()) open(P, 'listos'); }; };
  const scan = (P) => { if (!P) return []; const rd = readyList(P), fresh = rd.filter(x => !seen[P.id + x.id]); fresh.forEach(x => seen[P.id + x.id] = 1); return fresh; };
  const auto = (P) => { if (!P || K.cur?.() !== P || !document.querySelector('.kx-hub')) return; if (busy()) return setTimeout(() => auto(P), 1800);
    addHubButton(P); refreshHub(P); const l = LG(P);
    // la primera vez en este perfil no se avisa uno por uno (ya traía mucho avance): solo se marca el número en el botón
    if (!l.seeded) { l.seeded = 1; readyList(P).forEach(x => seen[P.id + x.id] = 1); try { K.save && K.save(P.id); } catch (e) { } return; }
    const f = scan(P); if (f.length) toast(P, f.sort((a, b) => b.dif - a.dif)[0], f.length); };
  const T = K.ini;
  if (T && T.bindHub) { const b0 = T.bindHub; T.bindHub = function (P) { const r = b0.apply(this, arguments); try { addHubButton(P); refreshHub(P); clearTimeout(auto._t); auto._t = setTimeout(() => auto(P), 2600); } catch (e) { } return r; }; }

  // ---------- contadores que llenan otros juegos ----------
  const bump = (P, o) => { if (!P || !o) return; const c = LG(P).c; for (const [k, n] of Object.entries(o)) c[k] = num(c[k]) + num(n); };

  // La pelea pixel usa el evento del RPG. Las partidas antiguas conservaron
  // sus victorias en P.rpg.won y no deben empezar desde cero.
  K.rpgJ?.on?.('fin-pelea', resultado => {
    const P = K.cur?.();
    if (!resultado?.win || !P || K.rpgJ.state() !== P.rpg) return;
    const c = LG(P).c;
    c.bat = Math.max(num(c.bat), Object.keys(RP(P).won || {}).length) + 1;
    K.save(P.id);
  });

  // ---------- sincronización: unir P.lg y no duplicar goshuin de logro ----------
  if (K.mergeP) { const m0 = K.mergeP; K.mergeP = (x, y) => { const out = m0(x, y); try { const a = x.lg || {}, b = y.lg || {}; if (a.got || b.got || a.c || b.c) { const l = out.lg = { got: Object.assign({}, b.got || {}, a.got || {}), c: {}, seeded: a.seeded || b.seeded };
        for (const [k, d] of Object.entries(b.got || {})) if (l.got[k] > d) l.got[k] = d; for (const o of [a.c || {}, b.c || {}]) for (const [k, n] of Object.entries(o)) l.c[k] = Math.max(num(l.c[k]), num(n)); }
      if (out.stamps) { const by = new Map(); out.stamps = out.stamps.filter(s => { if (s.kind !== 'logro' || !s.lg) return true; const key = s.lg + '|' + s.t; const o = by.get(key); if (!o) { by.set(key, s); return true; } if (s.used && !o.used) o.used = s.used; return false; }); } } catch (e) { } return out; }; }

  K.LOGROS = { list: L, cats: CAT, dif: DIF, open, render, ready: (P) => readyList(P || (K.cur && K.cur())).length, scan, bump, claim: (P, ids) => claim(P, (ids || []).map(i => BY[i])), state: (P, id) => state(P, BY[id]) };
})();
