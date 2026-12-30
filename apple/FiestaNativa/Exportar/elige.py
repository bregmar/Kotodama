#!/usr/bin/env python3
# Engancha App/motor/elige.js: la pantalla de personajes en la que todos eligen a la vez, y el lugar que le queda a cada mando en la partida.
import sys
D = sys.argv[1]
def v(f, a, b):
    t = open(D + '/' + f).read(); assert t.count(a) == 1, (f, a[:90], t.count(a)); open(D + '/' + f, 'w').write(t.replace(a, b))
v('fiesta.js', "  const charScreen = () => {\n", "  const charScreen = () => {\n    if (G.FZ_ELIGE) { st3 && st3.dispose(); st3 = null; if (G.FZ_ELIGE({ ov, slots, chosen, ready, rz, opens, canPick, saveLv, LV0, COLS, PJ, salir: () => { close(); G.menu && G.menu(P); }, seguir: () => wipe(() => mapScreen(), '図') })) return; }\n")
# El mando con el que cada uno eligió sigue siendo el suyo en la partida; el control remoto queda para el final.
v('gamepad.js', "    const perdidas = [];\n", "    if (!prev.indices.length && G.FZ_ASIENTO) indices.forEach((id, k) => { const q = G.FZ_ASIENTO[id]; if (q != null && !orden.includes(q)) orden[k] = q; });\n    const perdidas = [];\n")
