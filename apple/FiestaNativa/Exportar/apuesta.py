#!/usr/bin/env python3
# Engancha App/motor/apuesta.js: en la casilla VS los dos apuestan a la vez, cada botón una cantidad.
import sys
f = sys.argv[1] + '/fiesta.js'; t = open(f).read()
a = "  const b1 = await bet(i), b2 = await bet(v), stake = "
assert t.count(a) == 1
open(f, 'w').write(t.replace(a, "  const apuestasTV = G.FZ_APUESTA && !p.dev && !q.dev ? await G.FZ_APUESTA({ duo: [i, v], humano: human, fichas: j => S.pl[j].f, nombre: j => S.pl[j].name, cara: j => img(S.pl[j].c), col: j => COLS[j], compu: bet }) : [await bet(i), await bet(v)];\n  if (!apuestasTV || S?.pl[i] !== p || S.pl[v] !== q) return;\n  const [b1, b2] = apuestasTV, stake = "))
