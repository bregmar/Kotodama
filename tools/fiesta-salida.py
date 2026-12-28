"""Prueba local del botón Terminar con perfil activo. Requiere Playwright para Python."""
import http.server
from pathlib import Path
import shutil
import threading
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]


class Archivos(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(RAIZ), **kwargs)

    def log_message(self, *args):
        pass


class Local(http.server.ThreadingHTTPServer):
    request_queue_size = 128


def probar(navegador, base, w, h):
    errores = []
    pagina = navegador.new_page(has_touch=True, service_workers="block", reduced_motion="reduce",
                                viewport={"width": w, "height": h})
    pagina.set_default_timeout(120_000)
    pagina.on("pageerror", lambda exc: errores.append(str(exc)))
    pagina.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)

    def local(ruta):
        url = ruta.request.url
        if not url.startswith(base):
            return ruta.fulfill(status=204)
        nombre = url[len(base):].split("?")[0]
        if nombre == "fiesta.js":
            codigo = (RAIZ / nombre).read_text(encoding="utf-8")
            i = codigo.rindex("})();")
            # Inyectar solo en esta pestaña. Evita jugar los 100 turnos antes de probar la salida.
            codigo = codigo[:i] + "window.probarSalida = s => {S=s;return final()};})();"
            return ruta.fulfill(body=codigo, content_type="text/javascript")
        if nombre.startswith(("img/", "fotos/", "snd/")) and not (RAIZ / nombre).is_file():
            return ruta.fulfill(status=204)
        return ruta.continue_()

    pagina.route("**/*", local)
    # La mezcla tiene su propia prueba. La copia de desarrollo puede omitir los audios.
    pagina.add_init_script("window.AudioContext=window.webkitAudioContext=undefined")
    pagina.goto(base, wait_until="domcontentloaded")
    pagina.wait_for_selector(".kt-start")
    pagina.evaluate("""() => {
        K.sfx.on=false;
        K.state.current=K.order()[0];
        // La ceremonia se prueba aparte. Conservar el marcador, el botón y la salida reales.
        K.games.FZ_FINAL.winner=async()=>{};
        window.cierres=0;
    }""")
    pagina.evaluate("""() => {
        const pl=['neko','kodama','tanuki','hakuryu'].map((pj,i)=>({
            c:{pj,nick:pj},name:pj,kind:'cpu',lan:3-i,f:10
        }));
        document.body.classList.add('pz-on');
        const o=document.createElement('div');o.id='fzov';document.body.appendChild(o);
        window.salida=probarSalida({pl,bi:3,rounds:25,round:26,test:true,st:{dispose(){cierres++}}});
    }""")
    pagina.locator(".fz-fin #ok").tap()
    pagina.evaluate("()=>salida")
    pagina.wait_for_selector(".fz-start #fzs2")
    assert pagina.evaluate("""()=>!K.games._fz() && cierres===1 &&
        !document.querySelector('.fz-fin,#fzov') && !document.body.classList.contains('pz-on')""")
    pagina.locator(".fz-start #fzsx").tap()
    pagina.wait_for_selector(".fz-start", state="detached")
    print(w, h, "Marcador cerrado, menú accesible y botón Volver operativo")
    assert not errores, errores[:3]
    assert not pagina.evaluate("()=>kErrs()")
    pagina.close()


if __name__ == "__main__":
    with Local(("127.0.0.1", 0), Archivos) as servidor, sync_playwright() as pw:
        threading.Thread(target=servidor.serve_forever, daemon=True).start()
        try:
            chrome = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                        args=["--disable-accelerated-2d-canvas", "--disable-gpu"])
            # La vuelta a Inicio puede mostrar el regalo del día. Cada caso usa una sesión nueva.
            for tam in [(1180, 820), (820, 1180), (390, 844)]:
                probar(chrome, "http://127.0.0.1:%s/" % servidor.server_port, *tam)
            chrome.close()
        finally:
            servidor.shutdown()
