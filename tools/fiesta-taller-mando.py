"""Desde la raíz, python3 tools/fiesta-taller-mando.py con Chromium y Playwright.
Ejercita el foco real de gamepad.js y la cuadrícula del taller, sin permisos de red.
"""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"), args=["--disable-dev-shm-usage"])
    page = browser.new_page(has_touch=True)
    page.set_content('<button class="fz-ropero">Abrir</button>')
    page.evaluate("""() => {
        window.K = { games:{}, fichas: p => p.fiesta, save: () => {} };
        window.G = K.games;
    }""")
    for css in ["games", "botones", "fiesta-ropero"]:
        page.add_style_tag(path=css + ".css")
    for js in ["fiesta-ropero", "gamepad"]:
        page.add_script_tag(path=js + ".js")
    for w, h in [(390, 844), (844, 390), (820, 1180), (1180, 820)]:
        page.set_viewport_size({"width": w, "height": h})
        page.evaluate("""() => {
          const {GP, FZ_ROPERO}=G;
          const test=(ok,m)=>{if(!ok) throw new Error(m)};
          const abrir=(taller,indumentaria=0)=>{
            const p={fiesta:{indumentaria,taller}};
            FZ_ROPERO.menu(p,{pj:'hakuryu'},()=>{});
            test(GP.backTarget()?.id==='bk','Volver no es la salida');
            return p.fiesta;
          };
          function prenda(i) {
            const el=GP.focus();
            test(+el.dataset.prenda===i && !el.disabled, 'No llega a '+i);
            const r=el.getBoundingClientRect(), p=el.parentElement.getBoundingClientRect();
            test(r.top>=p.top-1 && r.bottom<=p.bottom+1,'Fuera del recorte '+i);
          }
          const p=abrir(32767);
          test(GP.reachable().length===16,'Foco fuera del taller o faltan trajes');
          for(let i=0; i<15; i++){ if(i) GP.move(1,0); prenda(i); }
          GP.move(0,1);
          test(GP.focus().id==='bk','No alcanza Volver');
          GP.move(0,-1);
          prenda(14);
          GP.press();
          test(p.indumentaria===14 && GP.focus().classList.contains('fz-ropero'),'Equipar');
          abrir((1<<14)|(1<<7));
          GP.move(0,1); prenda(7);
          GP.move(0,1); prenda(14);
          GP.move(0,-1); prenda(7);
          GP.goBack(GP.backTarget());
          test(!document.querySelector('.k-vestir'),'No vuelve');
        }""")
        print(f"Taller {w} × {h}, foco, desplazamiento, elección y salida correctos.")
    browser.close()
