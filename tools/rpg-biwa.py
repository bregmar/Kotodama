"""Desde la raíz, con python3 -m http.server 8000 y Playwright instalado para QA:
python3 tools/rpg-biwa.py
Usa contextos efímeros. No toca las partidas del navegador del jugador.
"""
import json
import shutil
from playwright.sync_api import sync_playwright

URL = 'http://127.0.0.1:8000/rpg-mapa.html'


def abrir(navegador, capitulo, posicion):
    pagina = navegador.new_page(viewport={'width': 1180, 'height': 820}, has_touch=True)
    pagina.on('pageerror', lambda exc: errores.append(str(exc)))
    pagina.on('console', lambda msg: errores.append(msg.text) if msg.type == 'error' else None)
    pagina.clock.install(time='2026-01-01T12:00:00Z')
    pagina.add_init_script(f"""
        localStorage.kotodama_mus = '0';
        localStorage.kRpgM = JSON.stringify({{rpg:{{ch:{capitulo}}}}});
    """)

    def configurar(ruta):
        respuesta = ruta.fetch()
        html = respuesta.text()
        # Mismos scripts de la página de prueba, con el punto de partida de Biwa.
        inicio = html.index('<script>const q=')
        fin = html.index('</script>', inicio)
        codigo = """<script>
          const art = K.rpgMapa.ART, crear = art.muelle;
          art.muelle = () => { const s = crear(); window.tablas = s.cv; return s; };
          K.rpgMapa.open({posicion: %s});
          window.d = K.rpgMapa._dbg;
        """ % json.dumps(posicion)
        ruta.fulfill(response=respuesta, body=html[:inicio]+codigo+html[fin:])

    pagina.route(URL, configurar)
    pagina.goto(URL)
    pagina.wait_for_function('d.scene && !d.busy')
    pagina.evaluate('d.ENS.forEach(e => e.alive=false)')
    pagina.clock.pause_at('2026-01-01T12:05:00Z')
    return pagina


def tocar(boton):
    caja = p.locator(boton).bounding_box()
    p.touchscreen.tap(caja['x']+caja['width']/2, caja['y']+caja['height']/2)


def avanzar(cuadros):
    for _ in range(cuadros):
        p.clock.fast_forward(40)


errores = []
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'))
    p = abrir(b, 3, {'x': 815, 'y': 529, 'giro': 3})
    # Cada par debe compartir el plano del suelo, con accesos en sentidos opuestos.
    p.evaluate("""() => {
      const ctx = CanvasRenderingContext2D.prototype, pintar = ctx.drawImage;
      window.dibujos = 0; window.fallos = 0;
      ctx.drawImage = function(imagen, ...args) {
        if (imagen === window.tablas) {
          const m = this.getTransform(), v = d.view, signo = dibujos++%2 ? -1 : 1;
          const c = Math.cos(v.a)*v.z*signo, s = Math.sin(v.a)*v.z*signo;
          if (Math.max(Math.abs(m.a-c), Math.abs(m.b-s*v.tilt),
            Math.abs(m.c+s), Math.abs(m.d-c*v.tilt)) > .00001) fallos++;
        }
        return pintar.call(this,imagen,...args);
      };
    }""")
    for boton, sentido in [('.pm-rr', 1), ('.pm-rl', -1)]:
        for _ in range(4):
            cara = p.evaluate('d.view.k')
            tocar(boton)
            avanzar(22)
            assert p.evaluate('d.view.t === 1')
            assert p.evaluate('d.view.k') == (cara+sentido) % 4
    assert p.evaluate('dibujos >= 320 && dibujos%2===0 && fallos===0')
    p.evaluate('d.hero.x=768; d.hero.y=565')
    avanzar(2)
    tocar('.pm-a')
    avanzar(5)
    assert p.evaluate("!d.can('barca') && d.sayOpen && !d.hero.ride")
    p.close()

    p = abrir(b, 4, {'x': 768, 'y': 565, 'giro': 3})
    avanzar(2)
    guardado = None
    for cara in [3, 0, 1, 2]:
        assert p.evaluate('d.view.k') == cara
        for destino in [438, 573]:
            assert p.evaluate("document.querySelector('.pm-a small').textContent") == 'Subir a la barca'
            tocar('.pm-a')
            avanzar(18)
            assert p.evaluate('d.hero.jump > 0 && !d.hero.ride')
            avanzar(16)
            assert p.evaluate("""d.hero.ride==='barca' && d.hero.x===768 &&
                d.scene.W.T[Math.floor(d.hero.y)*d.scene.w+768]===2""")
            if guardado is None:
                guardado = p.evaluate('d.posicion()')
            avanzar(36)
            assert p.evaluate('d.hero.y') == destino
            assert p.evaluate('!d.busy && !d.hero.ride && !d.scene.blocked(768,d.hero.y,768,d.hero.y)')
        tocar('.pm-rr')
        avanzar(22)
    p.close()

    p = abrir(b, 4, guardado)
    assert p.evaluate('d.hero.y===438 && d.view.k===3 && !d.posicion().viaje')
    b.close()
    assert not errores, errores
    print('Biwa OK · dos vueltas, bloqueo del capítulo 3, ocho trayectos y reanudación')
