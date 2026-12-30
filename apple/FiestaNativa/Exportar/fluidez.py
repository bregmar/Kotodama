# Fluidez en la tele: lo que daba tirones a media partida se prepara mientras se ve el tren de carga.
import sys
D = sys.argv[1] if len(sys.argv) > 1 else 'Datos/juego'
def v(f, a, b):
    p = f'{D}/{f}'; s = open(p, encoding='utf8').read(); assert s.count(a) == 1, (f, a, s.count(a)); open(p, 'w', encoding='utf8').write(s.replace(a, b))
# Las piezas de la Ruleta del Destino, para dibujarlas una vez antes de que haga falta.
v('fiesta-ruleta.js', "G.FZ_RULETA = { spin,", "G.FZ_RULETA = { spin, piezas: () => `<div class=\"ru-bg\"><i class=\"ru-rays\"></i><i class=\"ru-vig\"></i></div><div class=\"ru-top\"><div class=\"ru-kan\">運命のルーレット</div><div class=\"ru-tit\">¡RULETA DEL DESTINO!</div></div><div class=\"ru-stage\"><div class=\"ru-wheel\"><div class=\"ru-rot\">${wheelSVG()}</div>${frameSVG(24)}<div class=\"ru-hub\"><b>運</b><span class=\"ru-mult\"></span></div><div class=\"ru-pin\">${flapSVG()}</div></div></div>`,")
v('fiesta.js', "await pasoCarga(.55);", "window.ensaya && !test && await ensaya(MINI, esc); await pasoCarga(.55);")
# Pausa: cuadros por segundo y cuadro más largo del último minuto en cada pantalla. Se calcula al abrirla y no sale del aparato.
v('fiesta-mando.js', """<div class="kmd-lugar">${esc(B.n).replace(/-/g, '&#8209;')}</div>""", """<div class="kmd-lugar">${esc(B.n).replace(/-/g, '&#8209;')}</div>${window.nRitmo ? `<div class="kmd-ritmo" data-notr>${PB._ritmo ??= nRitmo((document.documentElement.lang || '').startsWith('en'))}</div>` : ''}""")
# Música: el tema de cada tablero suena siempre. Las melodías cortas que lo callaban (Shibuya pixelado, tinta, cielo y agua) casi no se oían en la tele y dejaban el tablero en silencio.
v('fiesta-oido.js', "if(!nombre||!musica.on||", "if(true||!nombre||!musica.on||")
v('musica.js', "const VOL = { inicio: .5, minijuego: .42, duelo: .42 };", "const VOL = { inicio: .55, minijuego: .6, duelo: .6 };")
v('musica.js', "vol = VOL[k] || .46;", "vol = VOL[k] || .72;")
v('musica.js', "templo: [-.8,.78,.28]", "templo: [-.8,.9,.28]")
# Pantallas gigantes de Shibuya: fuera de cámara seguían dibujándose y dos veces por segundo se pagaba todo junto (35-39 ms). Si nadie ha visto el dibujo anterior, no se hace otro.
v('fiesta-shibuya.js', "if (acc < 1 / fps) return; acc = 0; draw(g, cw, ch, t);", "if (acc < 1 / fps || g.o?.length) return; acc = 0; draw(g, cw, ch, t);")
# Protege al Daruma en inglés: el consejo nuevo quedaba en español, pegado a una frase ya traducida.
v('fiesta-ediciones.js', '"Los sacos viajan más rápido.", "Lanza cuando el abanico esté en otro lado."', '...(window.KFJ && KFJ.en ? ["The sacks fly faster.", "Throw when the fan is on another side."] : ["Los sacos viajan más rápido.", "Lanza cuando el abanico esté en otro lado."])')
# Mikoshi veloz: la calle, los puestos y las casas se dibujaban en un solo cuadro largo (0.8 s) al entrar. Ahora van uno por cuadro, detrás de la cortina.
for a, b in (("    street(st, sc, L);\n", "    const respira = () => new Promise(r => kPause.raf(r)); G.FZ_ARMANDO = (G.FZ_ARMANDO || 0) + 1; await respira(); street(st, sc, L); await respira();\n"),
             ("    barrio(sc, L, tall);\n", "    await respira(); barrio(sc, L, tall); await respira();\n"),
             ("    // Cintas de la procesión. Cada tramo", "    await respira();\n    // Cintas de la procesión. Cada tramo"),
             ("    const P = []; for (const tm of TM) for (let j = 0;", "    await respira(); const P = []; for (const tm of TM) for (let j = 0;"),
             ("    // Una sombra compartida conserva el contacto", "    G.FZ_ARMANDO--;\n    // Una sombra compartida conserva el contacto")):
    v('fiesta-eq-mikoshi.js', a, b)
# La cortina de los minijuegos se abría a los 0.54 s aunque la escena siguiera armándose: se veían tirones y personajes que aparecían de uno en uno.
# Ahora espera a que no falte ningún personaje y haya cuatro cuadros seguidos sin trabajo pesado (3 s como mucho).
v('cine.js', "w.classList.add('out'); try { SND.back(0); } catch (er) {} setTimeout(() => w.remove(), 700);",
  "const abre = () => { w.classList.add('out'); try { SND.back(0); } catch (er) {} setTimeout(() => w.remove(), 700); }; let quieto = 0, ya = 0, antes = nReloj(); const t0 = antes; Promise.resolve(out).then(() => { ya = 1; }, () => { ya = 1; }); "
  "const mira = () => { const n = nReloj(); quieto = !(K().games?.FZ_ARMANDO > 0) && n - antes < 90 ? quieto + 1 : 0; antes = n; if (ya || quieto > 3 || n - t0 > 3000) abre(); else requestAnimationFrame(mira); }; if (k === 'grupo' || k === 'duelo') requestAnimationFrame(mira); else abre();")
v('fiesta.js', "const makeMon = async (c, h) => {", "const makeMon = async (c, h) => { G.FZ_ARMANDO = (G.FZ_ARMANDO || 0) + 1; try { return await armaMon(c, h); } finally { G.FZ_ARMANDO--; } };\nconst armaMon = async (c, h) => {")
