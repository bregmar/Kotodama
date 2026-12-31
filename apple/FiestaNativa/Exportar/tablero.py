#!/usr/bin/env python3
# Arreglos del tablero en la tele, de las pruebas de la familia de Mario (2026-12-30).
import sys
D = sys.argv[1]
def v(f, a, b):
    t = open(D + '/' + f).read(); assert t.count(a) == 1, (f, a[:90], t.count(a)); open(D + '/' + f, 'w').write(t.replace(a, b))
# Artículos: el mapa se puede mirar antes de elegir y al volver sigue la misma elección.
v('fiesta.js', "    const r = await ask(`<h3>${titulo}</h3>${detalle}", "    let r; for (;;) { r = await ask(`<h3>${titulo}</h3>${detalle}")
v('fiesta.js', "'Tirar un dado<small>Guarda tus artículos para después</small>', ...opciones], [], 'fz-bolsa');\n", "'Tirar un dado<small>Guarda tus artículos para después</small>', ...opciones, G.FZ_JUICE.mapBtn('')], [], 'fz-bolsa'); if (S !== partida || r !== opciones.length + 1) break; await mapPeek(i); if (S !== partida) return 1; }\n")
# Ruleta: el golpecito de cada gajo obligaba a medir toda la página unas 16 veces por segundo.
v('fiesta-ruleta.js', "SND.tick(sp); wheel.classList.remove('pk'); void wheel.offsetWidth; wheel.classList.add('pk'); }", "SND.tick(sp); }")
# La rueda ya está dibujada antes de que empiece la entrada.
v('fiesta-ruleta.js', "    SND.intro(); await sleep(30); root.classList.add('in');", "    for (let k = 0; k < 4; k++) await frame(); SND.intro(); await sleep(30); root.classList.add('in');")
# Dados dobles y triples: carrusel paralelo al piso. El que toca queda justo encima, el salto siempre es recto y el golpeado se va hacia atrás mientras entra el siguiente.
v('fiesta.js', "  let spin = true, giro = 0, esperaJugador = false, flexion = 0;\n", "  let spin = true, giro = 0, esperaJugador = false, flexion = 0, turnoDado = 0, enFila = 0, rueda = null;\n  const lugarDado = d => { const a = (d - turnoDado) * (nd === 2 ? 125 : 120) * Math.PI / 180, r = 1.55, x = Math.sin(a) * r, z = (Math.cos(a) - 1) * r; return nd < 2 ? [0, 0] : [x + ((d - (nd - 1) / 2) * espacio - x) * enFila, z * (1 - enFila)]; };\n")
v('fiesta.js', "const px = bx + (d - (nd - 1) / 2) * espacio + (die.userData.gx || 0), py = by + 3.6, pz = bz, hl", "const [rx, rz] = lugarDado(d), px = bx + rx + (die.userData.gx || 0), py = by + 3.6, pz = bz + rz, hl")
v('fiesta.js', "      const lado = vals.length - (nd - 1) / 2;\n      const movimiento", "      const lado = 0;\n      const movimiento")
v('fiesta.js', "      const lado = spin && vals.length < nd ? vals.length - (nd - 1) / 2 : 0;\n", "      const lado = 0;\n")
v('fiesta.js', "    const dx = bx + (d - (nd - 1) / 2) * espacio - x0;\n", "    const dx = bx - x0;\n")
v('fiesta.js', "    // Redistribuye 50 ms de la pausa del impacto al aterrizaje sin alargar la tirada.\n", "    if (d < nd - 1) rueda = st.tween(460, k => { turnoDado = d + k; }, miniEase);\n    // Redistribuye 50 ms de la pausa del impacto al aterrizaje sin alargar la tirada.\n")
v('fiesta.js', "    o.userData.hitK = .35;\n    o.userData.gaze = 1;\n", "    o.userData.hitK = .35;\n    o.userData.gaze = 1;\n    if (rueda) { await rueda; rueda = null; }\n")
v('fiesta.js', "  if (nd > 1 && DZ && !dbl) { await S.st.tween(260,", "  if (nd > 1) await S.st.tween(340, k => { enFila = k; }, miniEase);\n  if (nd > 1 && DZ && !dbl) { await S.st.tween(260,")
# Cada quien ve los botones de SU mando: en el tablero, los de quien tiene el turno; en las instrucciones, los de todos los que juegan.
# Antes salían los del primero de la lista o los del último que pulsó, y a quien jugaba con PlayStation le aparecía el de Nintendo.
v('gamepad-ayuda.js', "  const active = () => G.GP ? G.GP.activePad(pads()) : pads()[0];", """  const turno = () => { const s = G._fz && G._fz(); if (!G.GP || !s || s.who == null || G.FZ_CURM || s.pl[s.who]?.kind !== 'human') return null; return pads().find((g, k) => G.GP.playerOf(k) === s.who) || null; };
  const active = () => turno() || (G.GP ? G.GP.activePad(pads()) : pads()[0]);
  const jugando = () => { const s = G._fz && G._fz(), f = G.GP && s && !turno() ? [...new Set(pads().filter((g, k) => G.GP.playerOf(k) != null).map(famOf))] : []; return f.length ? f : [actFam()]; };""")
v('gamepad-ayuda.js', "one, pos, famOf, actFam,", "one, pos, famOf, actFam, turno, jugando,")
v('gamepad.js', "    const gp = activePad(gps), f = famOf(gp);", "    const gp = G.FZ_GPSVG?.turno?.() || activePad(gps), f = famOf(gp);")
v('fiesta-dado.js', "if (!gp.length) return '<i class=\"fz-key tap\"><b></b></i>'; const id = gp[0].id || '';", "if (!gp.length) return '<i class=\"fz-key tap\"><b></b></i>'; const V = G.FZ_GPSVG; if (V) return `<i class=\"fz-key\" style='box-shadow:none;background:url(\"data:image/svg+xml;charset=utf-8,${encodeURIComponent(V.one(0, V.actFam())).replace(/'/g, '%27')}\") center/contain no-repeat'></i>`; const id = gp[0].id || '';")
v('fiesta-como.js', "  const glyph = (t, M) => { const S = G.FZ_GPSVG, f = G.FZ_GPFAM && G.FZ_GPFAM();", "  const glyph = (t, M) => { const V = G.FZ_GPSVG, F = V && V.jugando ? V.jugando() : [G.FZ_GPFAM && G.FZ_GPFAM()]; return [...new Set(F.map(f => glyph1(t, M, f)))].join(''); };\n  const glyph1 = (t, M, f) => { const S = G.FZ_GPSVG;")
v('fiesta-como.js', "G.GP.familyName[pad] :", "(G.FZ_GPSVG?.jugando?.() || [pad]).map(x => G.GP.familyName[x]).join(' · ') :")
