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
# El carrusel se comparte con iOS. La cara se congela antes de avanzar el turno.
assert 'carruselDado(nd,d,paso,fila,relativo)' in open(D + '/fiesta.js').read()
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

# Comprobar al avanzar, no solo al caer. El coste y la visita pertenecen al
# mismo paso y al mismo jugador. La postal se guarda en MEC.snap.
v('fiesta.js',
  "    if (S.mec?.lago?.peces?.includes(p.pos)",
  """    if(S.mec && G.FZ_BOARDS[S.bi]?.id==='katsuoji' && G.FZ_POSTAL?.estacion(p.pos)>=0){
      await G.FZ_POSTAL.pasar(mecA(),i);
      if(S?.pl[i]!==p)return;
    }
    if (S.mec?.lago?.peces?.includes(p.pos)""")
v('fiesta.js',
  "    turno.textContent = cielo<0 ? aviso : cielo+'/'+G.FZ_SORA.total;",
  """    const postal=G.FZ_POSTAL?.progreso(S,i);
    turno.textContent = cielo<0 ? [aviso,postal].filter(Boolean).join(' ') : cielo+'/'+G.FZ_SORA.total;""")
