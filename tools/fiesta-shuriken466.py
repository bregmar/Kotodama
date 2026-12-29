"""Prueba táctil de los dos modos. Añade --capturas RUTA y --base REVISIÓN
para comparar el mismo fotograma contra otra carpeta del repositorio."""
import argparse
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
TAMANOS = [(1180, 820), (390, 844)]

PARTIDA = """async pareja=>{
  const inicial=document.querySelector('#fzov').childElementCount;
  const jugadores=['Sora','Mina','Aki','Kai'].map((name,i)=>({kind:i?'cpu':'human',name,lvl:1}));
  const G=K.games, juego=pareja?G.FZ_TEAM.estrellas:G.FZ_MINI.shuriken;
  let disparos=0, fin=0;
  const st={upd:[],cierresMini:new Set(),toma:{punto(){disparos++},cerrar(){fin++}}};
  const promesa=juego.run({st,pl:jugadores,teams:[[0,2],[1,3]]});
  for(let j=0;j<360&&st.upd.length;j++){
    if(j%5===0)document.querySelector('button')?.dispatchEvent(new PointerEvent('pointerdown'));
    if(j===104)window.kPause={paused:true};
    if(j===108)window.kPause.paused=false;
    st.upd[0](0,.1);
  }
  if(st.upd.length)throw Error('sin cierre');
  const resultado=await promesa;
  for(const salir of st.cierresMini)salir();
  if(document.querySelector('#fzov').childElementCount!==inicial||st.cierresMini.size||st.retoFiesta||!disparos)
    throw Error('Faltan impactos o la prueba dejó elementos activos');
  return {disparos,fin,resultado};
}"""

IMPACTO = """()=>{
  const d=sh.escena(document.querySelector('canvas'));
  const s=sh.iniciar(['Mina','Kai','Aki','Sora'].map(name=>({kind:'human',name})));
  s.ronda=9;s.t=.55*1.73;
  sh.lanzar(s,s.pl[2]);
  for(let n=0;n<36;n++)sh.avanzar(s);
  d.ver(s);window.ver=d;
}"""


def prueba(browser, carpeta, version, capturas):
    p = browser.new_page(has_touch=True, service_workers="block")
    errores = []
    p.on('pageerror', lambda exc: errores.append(str(exc)))
    p.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
    p.set_content('<!doctype html><style>*{margin:0;box-sizing:border-box}#fzov{position:absolute;inset:0}'
                  'body>canvas{width:100vw;height:100vh;display:block}</style><div id="fzov"></div>')
    p.evaluate("window.K={games:{FZ_MINI:{},FZ_TEAM:{},FZK:{COLS:['red','blue','gold','green']}}};")
    src = (carpeta/'fiesta-shuriken.js').read_text()
    # Exponer el dibujante sólo dentro de la página local de pruebas.
    p.add_script_tag(content=src.replace('function demostracion(o,parejas){',
                                        'window.sh={iniciar,escena,lanzar,avanzar};function demostracion(o,parejas){'))
    for ancho, alto in TAMANOS:
        p.set_viewport_size({'width': ancho, 'height': alto})
        if version == 'despues':
            for pareja in [False, True]:
                print(ancho, pareja, p.evaluate(PARTIDA, pareja), flush=True)
        if capturas:
            p.evaluate("document.body.append(document.createElement('canvas'))")
            p.evaluate(IMPACTO)
            p.screenshot(path=capturas/f'shuriken-{ancho}-{version}.jpg', quality=92)
            p.evaluate("ver.fin();document.querySelector('canvas').remove()")
        assert not errores, errores
    p.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--capturas', type=Path)
    parser.add_argument('--base', type=Path)
    args = parser.parse_args()
    if args.capturas:
        args.capturas.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(executable_path=which("chromium"),
                                    args=["--disable-gpu", "--disable-accelerated-2d-canvas"])
        if args.base and args.capturas:
            prueba(chrome, args.base, 'antes', args.capturas)
        prueba(chrome, ROOT, 'despues', args.capturas)
        chrome.close()
