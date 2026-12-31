#!/usr/bin/env python3
# En la tele nadie practica idiomas: quién empieza se decide al azar y nada se anuncia como secreto o premio por practicar (pedido de Mario, 2026-12-30).
import re, sys
D = sys.argv[1]
def v(f, a, b):
    t = open(D + '/' + f).read(); assert t.count(a) == 1, (f, a[:90], t.count(a)); open(D + '/' + f, 'w').write(t.replace(a, b))
v('quien-empieza.js', "    const mins = rows.map(r => r.cpu || !r.pid ? -1 : QE.mins(r.pid));\n", "    { const todos = rows.map((r, i) => i), ord = shuffle(todos.slice()); return { ord, why: 'azar', tied: todos, mins: todos.map(() => -1), top: 0 }; }\n    const mins = [];\n")
v('quien-empieza.js', 'Empieza quien más practicó hoy', "${window.KFJ && KFJ.en ? 'Luck decides!' : '¡Lo decide la suerte!'}")
v('quien-empieza.js', '<div class="qe-bar"><i></i></div>', '')
v('quien-empieza.js', "'<b>0</b> <small>min hoy</small>'", "''")
v('quien-empieza.js', '/ 1100)', '/ 200)')
# Todo está abierto desde el principio: ninguna pista de cómo ganarlo ni aviso de tablero nuevo.
f = D + '/fiesta.js'; t = open(f).read(); i = t.index('const PJ_SECRET = ['); j = t.index('\n', i); l, n = re.subn(r"(\['\w+', '[^']+', )'[^']*'\]", r"\1'']", t[i:j]); assert n == 6, n
open(f, 'w').write(t[:i] + l + t[j:])
v('fiesta.js', '${lines.unl && nx && ', '${!K.tester && lines.unl && nx && ')
