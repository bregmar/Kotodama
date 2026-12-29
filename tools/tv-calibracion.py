"""Prueba local de Modo TV. Desde la raíz, python3 tools/tv-calibracion.py."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 256


def check(page, url):
    errors = []
    page.on('response', lambda r: print('HTTP',r.status,r.url[:96],flush=True) if r.status>=400 else None)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(url) else route.fulfill(status=204))
    page.set_default_timeout(40000)
    evaluate = page.evaluate
    press = page.keyboard.press

    def open_app():
        page.goto(url, wait_until="domcontentloaded", timeout=120000)
        page.wait_for_selector('.kt-start:visible,.ktv-open:visible')
        if page.locator('.kt-start:visible').count():
            press('Enter')
        page.wait_for_selector('.ktv-open:visible')

    def tap(q):
        s = q if q.startswith('.') else '[data-fit="' + q + '"]'
        page.locator(s).first.tap()

    def frame(full, size):
        result = evaluate('''async () => {
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
          const f=K.tv.frame(), wrap=document.querySelector('.ktv-check');
          if (!f) return null;
          if (wrap && !wrap.hidden) {
            const corner = document.querySelector('.ktv-border').getBoundingClientRect();
            if (!(corner.left>=f.left && corner.top>=f.top && corner.right<=f.right && corner.bottom<=f.bottom))
              throw Error('Guía fuera del marco');
          }
          return [f.width,f.height,f.x,f.y];
        }''')
        w, h = page.viewport_size.values()
        if w < h:
            assert not result
            return
        width = size * (w if full else min(w, h * 16/9)) / 100
        height = size * (h if full else min(h, w * 9/16)) / 100
        assert all(abs(a - b) < .1 for a, b in zip(result, [width, height, (w-width)/2, (h-height)/2])), result

    def resize(w, h):
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(140)

    def pad(index):
        # Pulsar y soltar en fotogramas distintos a través de gamepad.js.
        evaluate('''async j => {
          const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
          const b=navigator.getGamepads()[0].buttons[j];
          b.pressed=true; await tick(); b.pressed=false; await tick();
        }''', index)

    open_app()
    tap('.ktv-open')
    tap('.ktv-fit')
    for full in (False, True):
        tap('full' if full else 'wide')
        for w, h in [(1180,820),(820,1180),(390,844),(844,390),(568,320),(1920,1080)]:
            resize(w,h)
            frame(full,100)
    print('Dos proporciones y seis tamaños',flush=True)
    for _ in range(14):
        press('-')
    frame(True,88)
    press('=')
    frame(True,89)
    tap('cancel')
    assert not evaluate("K.tv.enabled || K.tv.frame() || localStorage.getItem('kTVMarco')")
    tap('.ktv-fit')
    frame(False,100)
    tap('full')
    tap('minus')
    tap('minus')
    tap('apply')
    frame(True,98)
    assert evaluate("K.tv.enabled && localStorage.kModoTV==='1' && JSON.parse(localStorage.kTVMarco).size===98")
    print('Límites, tacto, cancelar y guardar',flush=True)
    resize(844,390)
    open_app()
    frame(True,98)
    tap('.ktv-open')
    press('ArrowLeft')
    assert evaluate("document.activeElement.matches('.ktv-fit')")
    press('Enter')
    press('ArrowLeft')
    press('Enter')
    frame(False,98)
    press('Escape')
    frame(True,98)
    press('Escape')
    assert not page.locator('.ktv-backdrop').count()
    print('Persistencia y teclado',flush=True)
    evaluate('''() => {
      const gp={axes:[0,0,0,0], index:0, connected:true, id:'Xbox',
        buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[gp],configurable:true});
      const event=new Event('gamepadconnected');
      event.gamepad=gp; dispatchEvent(event);
    }''')
    tap('.ktv-open')
    page.wait_for_timeout(140)
    pad(14)
    assert evaluate("K.games.GP.focus()?.matches('.ktv-fit')")
    pad(0)
    assert evaluate("K.games.GP.focus()?.dataset.fit==='full'")
    pad(14)
    pad(0)
    frame(False,98)
    pad(13)
    assert evaluate("K.games.GP.focus()?.dataset.fit==='minus'")
    pad(0)
    frame(False,97)
    pad(1)
    frame(True,98)
    assert evaluate("K.games.GP.focus()?.matches('.ktv-fit')")
    pad(0)
    tap('reset')
    frame(False,100)
    tap('apply')
    frame(False,100)
    tap('.ktv-open')
    tap('.ktv-main')
    assert evaluate('!K.tv.frame() && !K.tv.enabled')
    assert not errors, errors[:5]
    print('Mando simulado, restablecer y desactivar. Sin errores de consola',flush=True)


if __name__ == '__main__':
    assert Path('index.html').exists()
    with Server(('127.0.0.1',0),Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'),headless=True,
                                   args=['--disable-dev-shm-usage','--disable-background-networking'])
        try:
            ctx=browser.new_context(viewport={'width':1180,'height':820},has_touch=True,
                                    service_workers='block',reduced_motion='reduce')
            check(ctx.new_page(), 'http://127.0.0.1:%d/' % server.server_port)
        finally:
            browser.close()
            server.shutdown()
