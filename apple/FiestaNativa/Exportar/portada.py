#!/usr/bin/env python3
# Página inicial de la tele: una sola pantalla con una imagen quieta (Exportar/arte), el logo y pocos botones. Sustituye portada y menú animados; la web no cambia.
import os, shutil, sys
D = sys.argv[1]; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arte')
def v(f, *P):
    t = open(D + '/' + f).read()
    for a, b in P:
        assert t.count(a) == 1, (f, a[:90], t.count(a)); t = t.replace(a, b)
    open(D + '/' + f, 'w').write(t)
# INICIO: logo, colección y cinco botones. Los modos y cuántos juegan van en la pantalla siguiente (App/motor/entrada.js).
f = D + '/fiesta-japon.js'; t = open(f).read(); a = t.index("    app.innerHTML = T.whoScene()"); b = t.index("    K.tv?.mount($('.kfj-pie'));")
t = t[:a] + """    const otra = window.inicioListo; window.inicioListo = true;
    app.innerHTML = `<div class="kin${otra ? ' ya' : ''}"><img class="kin-f" src="img/inicio/portada.jpg" alt=""></div><div class="kfj-menu"><h1 class="kin-l"><b>Kotodama</b><i>Fiesta</i><small>${L('Japón', 'Japan')}</small></h1>
      <div class="kfj-bs">${boton('fjJ', L('Jugar', 'Play'), '', 'pri')}${boton('fjC', L('Cargar partida guardada', 'Load saved game'), '')}${boton('fjH', L('Personajes', 'Characters'), '')}${boton('fjM', L('Mapas', 'Maps'), '')}${boton('fjU', L('Jugadores','Players')+' · '+G.FZ_FAMILIA.nombre(S.current), '')}${boton('fjI', en ? 'Español' : 'English', '')}</div>
      <div class="kfj-pie"></div></div>`;
    const P = () => K.cur(), $ = (s) => app.querySelector(s);
    $('#fjJ').onclick = () => { sonInicio('elegir'); modosTele(); };
    $('#fjH').onclick = () => { sonInicio('elegir'); G.FZ_ESTAMPAS.sala(false); };
    $('#fjM').onclick = () => { sonInicio('elegir'); G.FZ_ESTAMPAS.sala(true); };
    $('#fjC').onclick = () => { sonInicio('elegir'); K.partidas.screen(P(), 'fz', 'load'); };
    $('#fjU').onclick = () => G.FZ_FAMILIA.sala();
    $('#fjI').onclick = () => { localStorage.kFjIdioma = en ? 'es' : 'en'; localStorage.kFjVozIni = en ? 'es' : 'en'; location.reload(); };
""" + t[b:]
open(f, 'w').write(t)
v('fiesta-japon.js',
  ("name: L('Jugador ', 'Player ') + (i + 1)", "name: G.FZ_FAMILIA.nombre(id)"),
  ("S.current = IDS[0]; K.order = () => IDS.slice();","S.current = IDS.includes(S.current) ? S.current : IDS[0]; K.order = G.FZ_FAMILIA.orden;"),
  ("IDS.slice(0, plazas())","K.order().slice(0, plazas())"),
  ("G.FZ_PLAZAS = () =>", "window.plazasTele = (n) => { if (n) elegidas = n; return plazas(); }; G.FZ_PLAZAS = () =>"),
  ("document.dispatchEvent(new Event('kfj-menu'));", "document.dispatchEvent(new Event('kfj-menu')); entradaTele(otra);"),
  ("  T.press(app, () => { });\n", "  T._started = true;\n"))
# ARCADE: los juegos del salón de Shibuya, en su propia lista y sin pasar por el tablero.
v('fiesta.js',
  ("const testReg = (t) => ", "const testReg = (t) => t === 'a' ? Object.fromEntries(G.FZ_ARCADE.lista.map(m => [m.id, { n: m.n, d: m.d, run: 1, min: m.min, arc: m }])) : "),
  ("const L = miniList(), key = x => x.t + ':' + x.k;", "const arc = !!window.modoArcade, L = arc ? Object.entries(testReg('a')).map(([k, M]) => ({ t: 'a', k, M })) : miniList(), key = x => x.t + ':' + x.k;"),
  ("last = localStorage.kFzLastPick || '';", "last = localStorage.kFzLastPick || ''; if (arc) ft = 'all';"),
  ("""<div class="modal fz-test">\n    <div class="fz-test-h"><h2>Minijuegos</h2>""", """<div class="modal fz-test${arc ? ' solo-arcade' : ''}">\n    <div class="fz-test-h"><h2>${arc ? 'Arcade' : 'Minijuegos'}</h2>"""),
  ("<em>${TTYPE[x.t][1]}</em>", "<em>${x.M.arc ? { equipos: '2 contra 2', duelo: 'Duelo' }[x.M.arc.modo] || 'Todos' : TTYPE[x.t][1]}</em>"),
  ("""<b aria-hidden="true">${art || mando}</b>""", """<b aria-hidden="true">${x.M.arc ? `<canvas width="320" height="188" data-arc="${x.k}"></canvas>` : art || mando}</b>"""),
  ("    list.scrollTop = 0;\n  };\n  $$('[data-ft]'", "    list.scrollTop = 0; window.fotosArcade && fotosArcade(list);\n  };\n  $$('[data-ft]'"),
  ("<small class=\"muted\">${TTYPE[x.t][1]} (${TTYPE[x.t][2]})</small>", "<small class=\"muted\">${(TTYPE[x.t] || ['', 'Arcade'])[1]}</small>"),
  ("      else if (x.t === 'd') { const ord = await playSub(M,", "      else if (x.t === 'a') { const n = Math.min(S.pl.length, M.arc.max), r = await G.FZ_ARCADE.jugar(S, x.k, S.pl.map((p, i) => i).slice(0, n)); if (!S) return; if (r && r.cancelado) { leave(); return; } }\n      else if (x.t === 'd') { const ord = await playSub(M,"),
  ("      if (!test && pl.length < 2) {", "      if (test && test.t === 'a') while (pl.length < testM(test).min) { const taken = pl.map(x => x.c && x.c.pj), k = PJ_READY.find(k => !taken.includes(k)) || 'kitsune'; pl.push({ kind: 'cpu', name: 'Compu ' + CNAME[pl.length], lvl: 1, c: { pj: k, nick: PJ[k] } }); }\n      if (!test && pl.length < 2) {"))
# Al terminar un juego suelto se pregunta qué sigue, sin textos de prueba.
v('fiesta.js', ("¿Funcionó bien? ¿Qué quieres hacer ahora?", "¿Qué quieren hacer ahora?"), ("S.test ? `Prueba · ${esc(", "S.test ? `${esc("))
s = open(D + '/fiesta-arcade-sala.js').read(); assert 'Volver al mapa' in s
open(D + '/fiesta-arcade-sala.js', 'w').write(s.replace("'Volver al mapa'", "(S.test?'Seguir':'Volver al mapa')"))
v('gamepad.js', ("      el.classList.add('gp-focus');\n      // Inicio conserva", "      el.classList.add('gp-focus'); window.sonFoco && sonFoco(el); el._verEstampa?.();\n      // Inicio conserva"))
os.makedirs(D + '/ui/img/inicio', exist_ok=True); shutil.copyfile(A + '/portada.jpg', D + '/ui/img/inicio/portada.jpg')
os.makedirs(D + '/snd/inicio', exist_ok=True)
for s in ('entrada', 'mover', 'elegir', 'volver', 'empezar'): shutil.copyfile(f'{A}/{s}.mp3', f'{D}/snd/inicio/{s}.mp3')
for m in ('clasico', 'minijuegos', 'arcade'): shutil.copyfile(f'{A}/modo-{m}.jpg', f'{D}/ui/img/inicio/modo-{m}.jpg')
# La misma imagen es la pantalla de arranque del sistema: se ve desde el primer instante, mientras se leen los guiones.
M = D + '/../Marca.xcassets/Arranque.imageset'; os.makedirs(M, exist_ok=True); shutil.copyfile(A + '/portada.jpg', M + '/portada.jpg')
open(M + '/Contents.json', 'w').write('{"images":[{"idiom":"tv","filename":"portada.jpg","scale":"1x"}],"info":{"author":"xcode","version":1}}')

# Mantener las reglas de la familia y la edición de idiomas fuera del álbum de tvOS.
v('fiesta.js',
  ('PJ_OWNER, pjOpen, pjImg });', 'PJ_OWNER, pjOpen, pjImg, PJ_STORY });'),
  ('const pjOpen = (Q) => PJ_READY.concat', 'const pjOpen = (Q) => G.FZ_ESTAMPAS?.lista() || PJ_READY.concat'),
  ("free = PJ_READY.filter(k => !taken.includes(k) && !resv(k, '')); const c", "free = (G.FZ_ESTAMPAS?.lista() || PJ_READY).filter(k => !taken.includes(k) && !resv(k, '')); const c"),
  ('  G.FZ_ALBUM?.lazos?.(S,true);', '''  G.FZ_ALBUM?.lazos?.(S,true);
  let estampa;
  try { estampa=G.FZ_ESTAMPAS?.terminar(S); if(estampa?.length&&music.on)G.FZ_FESTIVAL?.prepara('estreno'); } catch(e) { console.warn('Guardar estampa',e); }'''),
  ('G.FZ_FINAL && G.FZ_FINAL.end();', '''G.FZ_FINAL && G.FZ_FINAL.end();
  if(estampa && S===partida) {
    try { await G.FZ_ESTAMPAS.revelar(estampa,music.on); } catch(e) { console.warn('Mostrar estampa',e); }
    if(S!==partida)return;
  }'''))

# El álbum de minijuegos trabaja con las fichas ya preparadas para la tele.
import subprocess
subprocess.run([sys.executable,os.path.join(os.path.dirname(__file__),'sorteo.py'),D],check=True)
subprocess.run([sys.executable,os.path.join(os.path.dirname(__file__),'independiente.py'),D],check=True)
subprocess.run([sys.executable,os.path.join(os.path.dirname(__file__),'kabuki.py'),D],check=True)
subprocess.run([sys.executable,os.path.join(os.path.dirname(__file__),'carro.py'),D],check=True)

# La sala comparte el mismo orden y las mismas puertas de la campaña.
from pathlib import Path
p=Path(D)/'fiesta.js'
s=p.read_text()
a=s.index('  const mapScreen = () => {')
b=s.index('  // Mario (2026-12-18): ventaja',a)
p.write_text(s[:a]+Path(__file__).with_name('postales.js').read_text()+s[b:])
p=Path(D)/'gamepad.js'
s=p.read_text()
a=s.index('      const horizontal = getComputedStyle(maps[0]')
b=s.index('    const mezcla=',a)
s=s[:a]+"""      const i=maps.indexOf(focus);
      if(i<0)return select(current(maps));
      if(dx && (dx<0 ? i%3>0 : i%3<2))return select(maps[i+dx]);
      if(dy>0&&i+3>=maps.length&&i%3===2&&maps[i+2])return select(maps[i+2]);
      if(dy)return select(maps[i+3*dy]);
      return;
    }
"""+s[b:]
k="if (go && !go.disabled && visible(go)) setFocus(go);"
assert s.count(k)==1
p.write_text(s.replace(k,"if (go && !go.disabled && visible(go)) { if(el.matches('.fz-el-th'))go.click();else setFocus(go); }"))
