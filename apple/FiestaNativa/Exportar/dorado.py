"""Caminata de Buda y efecto del loto en las copias de tvOS."""
from pathlib import Path
import sys

def edita(archivo, *cambios, extra=''):
    p = Path(sys.argv[1]) / (archivo + '.js')
    s = p.read_text()
    for a, b in cambios:
        assert s.count(a) == 1, (archivo, a, s.count(a))
        s = s.replace(a,b)
    p.write_text(s + extra)

edita('fiesta-zancada',
      ("'guardia','salto']);", "'guardia','salto','loto']);"),
      extra='\n'+Path(__file__).with_name('loto.js').read_text())

# Sólo durante el trayecto de una casilla. Una pausa, un desvío de otro
# jugador, el dado gris o un minijuego no deben disparar el espejismo.
edita('fiesta',
      ('      ficha.viaje = G.FZ_ANIM?.viaje?.(ficha.pj);', '''      ficha.viaje = G.FZ_ANIM?.viaje?.(ficha.pj);
      if (ficha.pj === 'buda' && G.FZ_DESPLAZA.pie(ficha.pj))
        ficha.loto = G.FZ_DESPLAZA.loto(p.obj, ficha.h || 1.4, ficha.viajeCalmo || st.ahorro);'''),
      ('    o.position.y+=salto;', '''    o.position.y+=salto;
    if (o.userData.loto && !o.userData.ride) o.userData.loto.avance = .10;'''),
      ('({samurai:.34,neko:.56', '({buda:.23,samurai:.34,neko:.56'),
      ('      const want = mode;', '''      if (sv.loto?.avance > 0 && mode === 'run' && acts.walk) mode = 'walk';
      const want = mode;'''),
      ("Math.min(pace === 'run' ? 2.6 : 2, v / NAT[pace])", "Math.min(sv.loto?.avance > 0 ? 1.24 : pace === 'run' ? 2.6 : 2, v / NAT[pace])"),
      ('    const viaje = ficha.viaje?.tick(dt);', '''    if (ficha.loto) ficha.loto.pulso(dt, cur === acts.walk ? spd / h : 0,
      saltoPos || ficha.ride || ficha.aparta || ficha.post || ENMINI);
    const viaje = ficha.viaje?.tick(dt);'''),
      ("const apoyarMuestra = k === 'fenix'", "const apoyarMuestra = k === 'buda' || k === 'fenix'"))
