// Reglas de Sensō-ji, tomadas del juego web (fiesta.js, fiesta-mecanica.js, fiesta-scene.js, fiesta-ruleta.js).
// La partida es un generador: entrega un paso, la app lo muestra y devuelve la respuesta. No corre en cada cuadro.
var S = null, P = null;
var SELLO = 20, PREMIOS = [9, 3, 1, 0], CORRE = 6, ZORRO = 3;
var ART = {
  dado2: { n: ['Dado doble', 'Double dice'], d: ['Golpeas dos dados', 'Hit two dice'], c: 8 },
  dado3: { n: ['Dado triple', 'Triple dice'], d: ['Golpeas tres dados', 'Hit three dice'], c: 15 },
  azar: { n: ['Portal sorpresa', 'Surprise portal'], d: ['Te lleva a un lugar al azar', 'Takes you to a random space'], c: 6 },
  cambio: { n: ['Portal de cambio', 'Swap portal'], d: ['Cambias de lugar con otro jugador al azar', 'Swap places with a random player'], c: 10 },
  lento: { n: ['Dado lento', 'Slow dice'], d: ['Eliges el número que quieras', 'Pick the number you want'], c: 18 },
  sello: { n: ['Portal del monje', 'Monk portal'], d: ['Te lleva directo al templo del sello', 'Takes you straight to the stamp temple'], c: 25 } };
var IDS = Object.keys(ART), REGALOS = IDS.filter(function (k) { return k !== 'sello'; });
function L(es, en) { return S.es ? es : en; }
function an(k, q) { return ART[k][q][S.es ? 0 : 1]; }
function az() { if (S.semilla == null) return Math.random(); S.semilla = (S.semilla * 1664525 + 1013904223) >>> 0; return S.semilla / 4294967296; }
function ri(n) { return Math.floor(az() * n); }
function humano(i) { return i < S.humanos; }
function otros(i) { return S.pl.map(function (_, j) { return j; }).filter(function (j) { return j !== i; }); }
function estado() { return { ronda: Math.min(S.ronda, S.rondas), rondas: S.rondas, bote: S.bote, pl: S.pl.map(function (p) { return { f: p.f, s: p.s, items: p.items.slice() }; }) }; }
function crear(c) { // c: casillas, inicio, n, nombres, es, rondas y ajustes de prueba
  S = { c: c.casillas, inicio: c.inicio, es: c.es, nom: c.nombres, humanos: 1, rondas: c.rondas || 10, ronda: 1, bote: 3, semilla: c.semilla == null ? null : c.semilla >>> 0, dado: c.dado || 0, pl: [] };
  S.templo = S.c.findIndex(function (n) { return n.k === 'shrine'; });
  for (var i = 0; i < c.n; i++) S.pl.push({ en: c.en != null && i === 0 ? c.en : c.inicio, f: c.fichas || 10, s: 0, items: [] });
  P = partida(); return estado();
}
function sigue(r, humanos) { S.humanos = humanos; var x = P.next(r); if (x.done) return null; x.value.estado = estado(); return x.value; }
function dist(a, b) { var q = [[a, 0]], v = {}; v[a] = 1; while (q.length) { var x = q.shift(); if (x[0] === b) return x[1]; S.c[x[0]].nx.forEach(function (y) { if (!v[y]) { v[y] = 1; q.push([y, x[1] + 1]); } }); } return 99; }
function hasta(i) { var p = S.pl[i]; return p.en === S.templo ? 1 + dist(S.c[p.en].nx[0], S.templo) : dist(p.en, S.templo); }

function* fichas(i, n) { n = Math.max(-S.pl[i].f, n); S.pl[i].f += n; yield { t: 'fichas', i: i, n: n }; return n; }
function* pasa(de, a, n) { n = Math.min(n, S.pl[de].f); S.pl[de].f -= n; S.pl[a].f += n; yield { t: 'fichas', i: a, n: n, de: de }; return n; }
function* aviso(i, a, b, s) { yield { t: 'aviso', i: i, titulo: a, sub: b || '', s: s || 'evento' }; }
function* menu(i, a, b, op) { return yield { t: 'menu', i: i, titulo: a, sub: b || '', op: op }; }
function* pon(l) { l.forEach(function (x) { S.pl[x[0]].en = x[1]; }); yield { t: 'pon', l: l }; }
function* da(i, k) { S.pl[i].items.push(k); yield { t: 'objeto', i: i, k: k, titulo: L('¡Artículo nuevo!', 'New item!'), sub: an(k, 'n') + ' · ' + an(k, 'd') }; }

function* paso(i, a, resta, corre) { var p = S.pl[i], de = p.en; p.en = a; yield { t: 'anda', i: i, de: de, a: a, resta: resta, corre: !!corre }; if (a === S.templo) yield* templo(i); }
function* camina(i, n) {
  for (var k = n; k > 0; k--) { var p = S.pl[i], nx = S.c[p.en].nx, q = 0;
    if (nx.length > 1) { if (humano(i)) q = yield { t: 'elige', i: i, op: nx, resta: k }; else { var d = nx.map(function (x) { return dist(x, S.templo); }); q = p.f >= SELLO ? d.indexOf(Math.min.apply(null, d)) : ri(nx.length); yield { t: 'elige', i: i, op: nx, resta: k, fijo: q }; } }
    yield* paso(i, nx[q], k - 1);
    if (S.c[p.en].k === 'shop' && k > 1 && humano(i) && (yield* menu(i, L('Pasas por la Tienda de Tanuki', "You're passing Tanuki's Shop"), '', [{ n: L('Seguir', 'Keep going') }, { n: L('Entrar', 'Go in') }])) === 1) yield* tienda(i); }
}
function* templo(i) { var p = S.pl[i];
  if (p.f < SELLO) { if (humano(i)) yield* aviso(i, L('Te faltan ' + (SELLO - p.f) + ' fichas para el sello', 'You need ' + (SELLO - p.f) + ' more coins for the stamp'), L('El monje te espera. ¡Vuelve pronto!', 'The monk will wait for you. Come back soon!'), 'monje'); return; }
  if (humano(i) && (yield* menu(i, L('Templo Sensō-ji', 'Sensō-ji Temple'), L('¿Pides el sello del templo por ' + SELLO + ' fichas?', 'Get the temple stamp for ' + SELLO + ' coins?'), [{ n: L('Ahora no', 'Not now') }, { n: L('¡Sí, por favor!', 'Yes, please!') }])) !== 1) return;
  p.f -= SELLO; p.s++; yield* aviso(i, L('¡Sello del templo!', 'Temple stamp!'), S.nom[i] + ' · ' + p.s + (p.s === 1 ? L(' sello', ' stamp') : L(' sellos', ' stamps')), 'sello'); }
function* tienda(i) { var p = S.pl[i];
  if (!humano(i)) { var can = IDS.filter(function (k) { return k !== 'azar' && ART[k].c <= p.f && (p.f - ART[k].c >= SELLO || p.f < SELLO); }).sort(function (a, b) { return ART[b].c - ART[a].c; });
    if (p.items.length < 3 && can.length && az() < .7) { p.f -= ART[can[0]].c; p.items.push(can[0]); yield { t: 'objeto', i: i, k: can[0], titulo: S.nom[i] + L(' compró', ' bought'), sub: an(can[0], 'n') }; } return; }
  while (true) { if (p.items.length >= 3) { yield* aviso(i, L('Tu bolsa está llena', 'Your bag is full'), L('Caben 3 artículos', 'It holds 3 items')); return; }
    var op = [{ n: L('Salir', 'Leave'), d: L('Tienes ' + p.f + ' fichas', 'You have ' + p.f + ' coins') }].concat(IDS.map(function (k) { return { k: k, n: an(k, 'n'), d: an(k, 'd'), c: ART[k].c, no: ART[k].c > p.f }; }));
    var r = yield* menu(i, L('Tienda de Tanuki', "Tanuki's Shop"), L('Elige un artículo', 'Pick an item'), op); if (!r) return; var k = IDS[r - 1]; if (ART[k].c > p.f) continue; p.f -= ART[k].c; yield* da(i, k); } }

var RULETA = [['lluvia', 1], ['remolino', 1], ['viento', 1], ['bache', 1], ['gran', .55], ['doble', .8], ['oni', 1], ['fiesta', 1], ['mapache', 1], ['postal', 1], ['regalo', 1]];
function gira(x) { var l = RULETA.filter(function (q) { return x === 1 || q[0] !== 'doble'; }), r = az() * l.reduce(function (a, q) { return a + q[1]; }, 0), j; for (j = 0; j < l.length; j++) { r -= l[j][1]; if (r <= 0) return l[j][0]; } return 'lluvia'; }
function ruletaTexto(k, x) { return { doble: [L('¡Otra vuelta ×2!', 'Spin again ×2!'), L('Lo que toque vale el doble', 'Your next result counts double')], lluvia: [L('¡Lluvia de fichas!', 'Coin shower!'), L('Ganas ' + 4 * x + ' fichas', 'You get ' + 4 * x + ' coins')], gran: [L('¡GRAN PREMIO!', 'GRAND PRIZE!'), L('¡Ganas ' + 8 * x + ' fichas de golpe!', 'You get ' + 8 * x + ' coins at once!')],
  mapache: [L('¡Mapache travieso!', 'Mischievous raccoon!'), L('Le quitas ' + 5 * x + ' fichas a un rival', 'You take ' + 5 * x + ' coins from a rival')], remolino: [L('¡Remolino!', 'Whirlwind!'), L('Cambias de lugar con alguien', 'You swap places with someone')], viento: [L('¡Viento a favor!', 'Tailwind!'), L('Avanzas ' + 3 * x + ' casillas', 'You move ' + 3 * x + ' spaces')],
  fiesta: [L('¡Fiesta para todos!', 'Party for everyone!'), L('Todos ganan ' + 2 * x + ' fichas', 'Everyone gets ' + 2 * x + ' coins')], regalo: [L('¡Regalo del templo!', 'Temple gift!'), x > 1 ? L('Recibes 2 artículos', 'You get 2 items') : L('Recibes un artículo', 'You get an item')], postal: [L('¡Postal de recuerdo!', 'Souvenir postcard!'), L('Un bonito recuerdo y ' + 3 * x + ' fichas', 'A lovely memory and ' + 3 * x + ' coins')],
  bache: [L('¡Bache!', 'Pothole!'), L('Pierdes ' + 4 * x + ' fichas', 'You lose ' + 4 * x + ' coins')], oni: [L('¡Oni travieso!', 'Naughty oni!'), L('Cada rival te quita ' + 2 * x + ' fichas', 'Each rival takes ' + 2 * x + ' of your coins')] }[k]; }
function* ruleta(i, x) { x = x || 1; var k = gira(x), T = ruletaTexto(k, x), o = otros(i), v = o[ri(o.length)], p = S.pl[i], j, q;
  yield { t: 'ruleta', i: i, k: k, x: x, gajos: RULETA.map(function (q) { return { k: q[0], w: q[1] }; }), titulo: T[0], sub: T[1], s: k === 'bache' || k === 'oni' ? 'mal' : 'evento' };
  if (k === 'doble') yield* ruleta(i, 2);
  else if (k === 'lluvia') yield* fichas(i, 4 * x); else if (k === 'gran') yield* fichas(i, 8 * x); else if (k === 'postal') yield* fichas(i, 3 * x); else if (k === 'bache') yield* fichas(i, -4 * x);
  else if (k === 'mapache') yield* pasa(v, i, 5 * x); else if (k === 'remolino') yield* pon([[i, S.pl[v].en], [v, p.en]]); else if (k === 'viento') yield* camina(i, 3 * x);
  else if (k === 'fiesta') { S.pl.forEach(function (q) { q.f += 2 * x; }); yield { t: 'fichas', i: i, n: 2 * x, todos: true }; }
  else if (k === 'regalo') { for (q = 0, j = 0; j < x; j++) if (p.items.length < 3) { yield* da(i, REGALOS[ri(REGALOS.length)]); q++; } if (q < x) yield* fichas(i, 4 * (x - q)); }
  else for (j = 0; j < o.length && p.f > 0; j++) yield* pasa(i, o[j], 2 * x); }
function* omikuji(i) { var F = [['大吉', L('¡Gran suerte!', 'Great fortune!'), 10, 2], ['中吉', L('Buena suerte', 'Good fortune'), 6, 3], ['小吉', L('Un poco de suerte', 'A little fortune'), 4, 3], ['末吉', L('La suerte llegará después', 'Fortune will come later'), 2, 2], ['凶', L('Mala suerte… la amarras en el árbol', 'Bad luck… you tie it to the tree'), -3, 2]], r = az() * 12, f = F[0], j;
  for (j = 0; j < F.length; j++) { r -= F[j][3]; if (r <= 0) { f = F[j]; break; } }
  yield* aviso(i, 'Omikuji', S.nom[i] + L(' agita la caja de varitas de la suerte…', ' shakes the box of fortune sticks…')); yield* aviso(i, f[0], f[1], f[2] < 0 ? 'mal' : 'evento'); yield* fichas(i, f[2]); }
function* duelo(i) { var o = otros(i), v, j; 
  if (humano(i)) v = o[yield* menu(i, L('¡Casilla VS!', 'VS space!'), L('¿A quién retas a un duelo?', 'Who do you challenge?'), o.map(function (j) { return { n: S.nom[j], d: S.pl[j].f + L(' fichas', ' coins'), j: j }; }))]; else v = o.sort(function (a, b) { return S.pl[b].f - S.pl[a].f; })[0];
  var ap = [], q = [i, v]; for (j = 0; j < 2; j++) { var m = [5, 10, 15, 20, 30].filter(function (x) { return x <= S.pl[q[j]].f; }); ap.push(!m.length ? 0 : humano(q[j]) ? m[yield* menu(q[j], S.nom[q[j]] + L(', elige tu apuesta', ', place your bet'), L('Se juega por la apuesta más pequeña de los dos', 'You play for the smaller bet'), m.map(function (x) { return { n: x + L(' fichas', ' coins') }; }))] : m[ri(m.length)]); }
  var ap1 = Math.min(ap[0], ap[1]); yield* aviso(i, L('¡Duelo!', 'Duel!'), S.nom[i] + ' vs ' + S.nom[v] + ' · ' + ap1 + L(' fichas', ' coins')); var r = yield { t: 'carrera', q: q }, g = r[0], l = g === i ? v : i;
  yield* aviso(g, L('¡Gana ', '') + S.nom[g] + L('!', ' wins!'), '', 'gana'); yield* pasa(l, g, ap1); }
function* premio(i) { var T = [['sello', 'lento'], ['dado3', 'azar'], ['dado2', 'cambio']][ri(3)], a = T[ri(2)], b = a === 'dado2' || a === 'cambio' ? 'azar' : 'dado2';
  yield* aviso(i, L('¡Casilla de premio!', 'Prize space!'), L('Corre muy bien: ', 'Run great: ') + an(a, 'n') + ' · ' + L('bien: ', 'good: ') + an(b, 'n')); var r = humano(i) ? yield { t: 'solo', i: i } : az(), k = r >= .7 ? a : r >= .35 ? b : null, p = S.pl[i];
  if (!k) { yield* aviso(i, L('Esta vez no hubo premio', 'No prize this time'), L('+3 fichas por intentarlo', '+3 coins for trying')); yield* fichas(i, 3); } else if (p.items.length >= 3) { yield* aviso(i, L('Tu bolsa está llena', 'Your bag is full'), L('Te dan ' + ART[k].c + ' fichas', 'You get ' + ART[k].c + ' coins')); yield* fichas(i, ART[k].c); } else yield* da(i, k); }

function* casilla(i) { var p = S.pl[i], n = S.c[p.en], k = n.k, j, a;
  if (k === 'blue' || k === 'jct' || k === 'start') yield* fichas(i, 1);
  else if (k === 'red') yield* fichas(i, -3);
  else if (k === 'evt') yield* ruleta(i);
  else if (k === 'shop') yield* tienda(i);
  else if (k === 'item') { if (p.items.length < 3) yield* da(i, REGALOS[ri(REGALOS.length)]); else yield* fichas(i, 3); }
  else if (k === 'fox') { yield* aviso(i, L('¡El zorro travieso!', 'The mischievous fox!'), L('Se lleva 3 fichas a su bote', 'It takes 3 coins for its pot'), 'mal'); a = yield* fichas(i, -ZORRO); S.bote -= a; }
  else if (k === 'vs') yield* duelo(i);
  else if (k === 'prz') yield* premio(i);
  else if (k === 'bev' && n.ev === 'boat') { yield* aviso(i, L('Barca del río Sumida', 'Sumida River boat'), L('A dos pasos del templo · +3 fichas', 'Two steps from the temple · +3 coins')); a = S.inicio; for (j = 0; j < 10; j++) a = S.c[a].nx[0]; yield* pon([[i, a]]); yield* fichas(i, 3); }
  else if (k === 'bev') yield* omikuji(i);
  else if (k === 'mec' && n.mec === 'rick') { yield* aviso(i, '¡Jinrikisha!'.slice(S.es ? 0 : 1), L('Corres 6 casillas más', 'You run 6 more spaces')); for (j = CORRE; j > 0; j--) { yield* paso(i, S.c[p.en].nx[0], j - 1, true); if (p.en === S.templo) break; } }
  else if (k === 'mec' && n.mec === 'tesoro') { a = Math.max(2, S.bote); yield* aviso(i, L('¡La joya del zorro!', "The fox's jewel!"), S.bote > 0 ? L('Te llevas todo el bote: ' + a + ' fichas', 'You take the whole pot: ' + a + ' coins') : L('El bote está vacío, pero el zorro te regala 2', 'The pot is empty, but the fox gives you 2')); S.bote = 0; yield* fichas(i, a); }
  else if (k !== 'shrine') yield* fichas(i, 3); }

function* turno(i) { var p = S.pl[i], k = null, nd = 1, fijo = 0, j, d; yield { t: 'turno', i: i };
  if (p.items.length) { if (humano(i)) { j = yield* menu(i, L('¿Cómo quieres jugar?', 'How do you want to play?'), '', [{ n: L('Tirar un dado', 'Roll one dice'), d: L('Guarda tus artículos para después', 'Keep your items for later') }].concat(p.items.map(function (x) { return { k: x, n: an(x, 'n'), d: an(x, 'd') }; }))); if (j > 0) k = p.items[j - 1]; }
    else { var t = function (x) { return p.items.indexOf(x) >= 0; }; d = hasta(i); k = t('sello') && p.f >= SELLO ? 'sello' : t('lento') && d <= 6 ? 'lento' : t('dado3') ? 'dado3' : t('dado2') && d > 4 ? 'dado2' : t('cambio') && az() < .5 ? 'cambio' : t('azar') && az() < .3 ? 'azar' : null; }
    if (k) { p.items.splice(p.items.indexOf(k), 1); yield { t: 'objeto', i: i, k: k, titulo: an(k, 'n'), sub: an(k, 'd') }; } }
  if (k === 'dado2') nd = 2; if (k === 'dado3') nd = 3;
  if (k === 'azar') yield* pon([[i, ri(S.c.length)]]);
  if (k === 'cambio') { d = otros(i)[ri(S.pl.length - 1)]; yield* pon([[i, S.pl[d].en], [d, p.en]]); }
  if (k === 'sello') yield* pon([[i, S.templo]]);
  if ((k === 'azar' || k === 'cambio' || k === 'sello') && p.en === S.templo) yield* templo(i);
  if (k === 'lento') fijo = humano(i) ? 1 + (yield* menu(i, L('Dado lento', 'Slow dice'), L('Elige tu número', 'Pick your number'), [1, 2, 3, 4, 5, 6].map(function (x) { return { n: '' + x }; }))) : Math.max(1, Math.min(6, hasta(i)));
  var caras = [], tot = 0; for (j = 0; j < nd; j++) { d = fijo || S.dado || 1 + ri(6); caras.push(d); tot += d; }
  yield { t: 'dado', i: i, caras: caras, total: tot }; yield* camina(i, tot); yield* casilla(i); }
function orden() { return S.pl.map(function (_, i) { return i; }).sort(function (a, b) { return S.pl[b].s - S.pl[a].s || S.pl[b].f - S.pl[a].f || a - b; }); }
function* partida() { var todos = S.pl.map(function (_, i) { return i; }), i, r;
  while (S.ronda <= S.rondas) { for (i = 0; i < S.pl.length; i++) yield* turno(i);
    r = yield { t: 'carrera', q: todos }; r.forEach(function (j, k) { S.pl[j].f += PREMIOS[k]; });
    yield { t: 'reparto', i: r[0], titulo: L('¡Gana ', '') + S.nom[r[0]] + L('!', ' wins!'), sub: r.map(function (j, k) { return S.nom[j] + ' +' + PREMIOS[k]; }).join(' · ') }; S.ronda++; }
  r = orden(); yield { t: 'fin', i: r[0], orden: r, titulo: L('¡', '') + S.nom[r[0]] + L(' gana la Fiesta!', ' wins the Party!'), sub: r.map(function (j, k) { return (k + 1) + '. ' + S.nom[j] + ' · ' + S.pl[j].s + (S.pl[j].s === 1 ? L(' sello', ' stamp') : L(' sellos', ' stamps')); }).join('   ') };
  yield* menu(r[0], L('¿Otra fiesta?', 'Another party?'), '', [{ n: L('¡Jugar otra vez!', 'Play again!') }]); }
