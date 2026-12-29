// Reglas de la muestra. Corren en JavaScriptCore, solo al tirar o elegir camino: nunca en cada cuadro.
var S = null;
function empezar(casillas, inicio, n) { S = { c: casillas, ronda: 1, turno: 0, faltan: 0, dado: 0, elige: -1, pl: [] }; for (var i = 0; i < n; i++) S.pl.push({ en: inicio, fichas: 10 }); return estado(); }
function estado() { return { ronda: S.ronda, turno: S.turno, fichas: S.pl.map(function (p) { return p.fichas; }) }; }
function tirar(dado) { S.dado = S.faltan = dado; S.elige = -1; return sigue(); }
function elegir(k) { S.elige = k; return sigue(); }
function sigue() { // avanza hasta terminar o hasta un cruce sin elegir
  var i = S.turno, p = S.pl[i], camino = [p.en];
  while (S.faltan > 0) { var nx = S.c[p.en].nx, k = 0;
    if (nx.length > 1) { if (S.elige < 0) return { jugador: i, dado: S.dado, camino: camino, faltan: S.faltan, opciones: nx, tipo: '', cambio: 0, minijuego: false, estado: estado() }; k = Math.min(S.elige, nx.length - 1); S.elige = -1; }
    p.en = nx[k]; S.faltan--; camino.push(p.en); }
  var tipo = S.c[p.en].k, cambio = tipo === 'blue' || tipo === 'jct' || tipo === 'start' ? 3 : tipo === 'red' ? -3 : tipo === 'shrine' ? 10 : 0;
  cambio = Math.max(-p.fichas, cambio); p.fichas += cambio; S.turno = (i + 1) % S.pl.length;
  return { jugador: i, dado: S.dado, camino: camino, faltan: 0, opciones: [], tipo: tipo, cambio: cambio, minijuego: S.turno === 0, estado: estado() };
}
function premio(i, fichas) { S.pl[i].fichas += fichas; S.ronda++; return estado(); }
