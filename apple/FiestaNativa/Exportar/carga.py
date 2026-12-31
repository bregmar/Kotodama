#!/usr/bin/env python3
# Abrir un tablero en pasos, uno por cuadro, con la pantalla de carga encima (App/motor/tele.js). Entre pasos el juego no avanza: nadie ve el tablero a medias.
import sys
f = sys.argv[1] + '/fiesta.js'; t = open(f).read()
i = t.index('const open = async (players, rounds, bi = 0'); j = t.index('// ---------- menú: elegir jugadores y criaturas', i); s = t[i:j]
def v(a, b):
    global s
    assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
v("fullOn();\n", "fullOn(); window.cargaTele && cargaTele(bi, test, players);\n")
v("document.body.classList.remove('pz-on'); K.toast('Este aparato", "document.body.classList.remove('pz-on'); window.cargaFin && cargaFin(); K.toast('Este aparato")
v("buildBoard(st, S); try {", "buildBoard(st, S); await pasoCarga(.45); try {")
v("monkUp(); G.FZ_PULIDO &&", "monkUp(); await pasoCarga(.5); G.FZ_PULIDO &&")
v("G.FZ_REACT && G.FZ_REACT(", "await pasoCarga(.52); for (const f of G.FZ_OIDO_LISTO || []) { f(); await pasoCarga(.53); } if (!test && window.cargaTele && G.FZ_ICON3D) { let n = 0, inicio = nReloj(); for (const k of [...Object.keys(G._fzMini), ...Object.keys(G.FZ_TEAM || {})]) { G.FZ_ICON3D(k); if (++n >= 6 || nReloj() - inicio >= 9) { await pasoCarga(.54); n = 0; inicio = nReloj(); } } } await pasoCarga(.55); G.FZ_REACT && G.FZ_REACT(")
v("try { G.FZ_MARCAS &&", "await pasoCarga(.6); try { G.FZ_MARCAS &&")
v("G.FZ_MECA && G.FZ_MECA.setup(st, S);", "await pasoCarga(.65); G.FZ_MECA && G.FZ_MECA.setup(st, S); await pasoCarga(.7);")
v("try { S.lobby = !test", "await pasoCarga(.73); try { S.lobby = !test")
v("try { G.FZ_CESPED &&", "await pasoCarga(.78); try { G.FZ_CESPED &&")
v("    p.obj = await makeMon(p.c, 1.4);\n", "    await pasoCarga(.86 + i * .035); p.obj = await makeMon(p.c, 1.4);\n")
v("(test ? testPlay() : play())", "window.cargaFin && cargaFin(); (test ? testPlay() : play())")
# Si algo falla al abrir, la pantalla de carga no se queda puesta.
v("const open = async (players, rounds, bi = 0, test = null, res = null, rec = null) => {", "const open = async (...a) => { try { return await abre0(...a); } catch (e) { console.error(e); window.cargaFin && cargaFin(); throw e; } };\nconst abre0 = async (players, rounds, bi = 0, test = null, res = null, rec = null) => {")
open(f, 'w').write(t[:i] + s + t[j:])
