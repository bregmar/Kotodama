// Juega miles de partidas con respuestas al azar y comprueba las reglas. Uso: PruebaReglas.sh
const C = JSON.parse(readFile(arguments[1])), R = globalThis; load(arguments[0]);
const ok = (x, m) => { if (!x) throw new Error(m); }, v = {}, ti = {}; let sellos = 0, pasos = 0, monedas = 0, N = 3000, larga = 0;
for (let g = 0; g < N; g++) { const hum = g % 5; R.crear({ casillas: C.n, inicio: C.inicio, n: 4, es: g % 2 === 0, nombres: ['A', 'B', 'C', 'D'], rondas: 10, semilla: g * 7919 + 1 });
  let r, x, n = 0, fin = null; while ((x = R.sigue(r, hum))) { ok(++n < 5000, 'no termina'); r = undefined; v[x.t] = (v[x.t] || 0) + 1; if (x.titulo) ti[x.titulo.replace(/\d+|[ABCD]\b/g, '#')] = 1;
    x.estado.pl.forEach(p => { ok(p.f >= 0 && Number.isInteger(p.f), 'fichas ' + p.f); ok(p.items.length <= 3, 'bolsa'); }); ok(x.estado.bote >= 0, 'bote');
    if (x.t === 'menu') { ok(x.op.length && x.op.every(o => o.n), 'menú vacío'); r = Math.floor(Math.random() * x.op.length); } if (x.t === 'elige') r = x.fijo ?? Math.floor(Math.random() * x.op.length);
    if (x.t === 'anda') ok(C.n[x.de].nx.includes(x.a), 'salto inválido'); if (x.t === 'carrera') r = x.q.slice().sort(() => Math.random() - .5); if (x.t === 'solo') r = Math.random();
    if (x.t === 'fin') { fin = x; const e = x.estado.pl, o = x.orden; for (let k = 1; k < 4; k++) ok(e[o[k - 1]].s > e[o[k]].s || e[o[k - 1]].s === e[o[k]].s && e[o[k - 1]].f >= e[o[k]].f, 'orden final'); e.forEach(p => { sellos += p.s; monedas += p.f; }); } }
  ok(fin, 'sin final'); pasos += n; larga = Math.max(larga, n); }
print(`${N} partidas bien · ${(sellos / N).toFixed(1)} sellos y ${(monedas / N).toFixed(0)} fichas por partida · ${Math.round(pasos / N)} pasos`); print(JSON.stringify(v)); print(Object.keys(ti).join(' | '));
