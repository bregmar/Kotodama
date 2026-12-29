"""Verifica el salón sin alterar la física, con Playwright y Chromium.

python3 tools/fiesta-arcade467.py
python3 tools/fiesta-arcade467.py --base ../revision-anterior --capturas /tmp/cartuchos
"""
import argparse
from pathlib import Path
from runpy import run_path
from shutil import which

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# El reloj y los mandos son los mismos del ensayo de repeticiones.
BANCO = run_path(str(ROOT/'tools/fiesta-arcade462.py'))
MUESTRA = [
    ('parejas', 4, 110), ('astros', 3, 83), ('foco', 4, 126),
    ('futbol', 2, 130), ('tejas', 4, 117), ('tunel', 2, 87),
    ('cometas', 3, 94), ('perlas', 2, 135), ('bici', 4, 85),
    ('merienda', 4, 93), ('estacion', 2, 92), ('velas', 4, 93),
    ('veta', 4, 86), ('arco', 2, 110), ('torre', 4, 85),
    ('campanas', 4, 108), ('cesta', 4, 100)
]
INICIO = """([id,n])=>{
  const G=K.games,R=G.FZ_ARCADE;
  const pl=['tengu','neko','fenix','kappa'].slice(0,n).map((pj,i)=>({
    c:{pj},kind:i?'cpu':'human',lvl:1,name:['Sora','Mina','Aki','Haru'][i]}));
  window.st={};window.cierre=null;window.ecos=0;
  K.VOZ={jugada:()=>ecos++};
  R.jugar({pl,st},id,null,{semilla:331}).then(res=>cierre=res);
  if(modo()!=='guia')throw Error('Guía '+id);
  paso(5);
  document.querySelector('.fxa-entrar').click();
  mando(-1);
}"""
JUGAR = """n=>{
  const gestos=new Set();
  for(let i=0;i<n;i++) {
    if(i%7===0)mando(0);
    if(i%7===3)mando(-1);
    paso();
    if(modo()==='juego')for(const c of document.querySelectorAll('.fxa-ficha'))
      gestos.add(c.dataset.gesto);
  }
  return [modo(),[...gestos]];
}"""


def revisar(browser, carpeta, version, capturas):
    pagina = browser.new_page(has_touch=True, service_workers='block')
    pagina.set_default_timeout(120_000)
    pagina.route('**/*', lambda r: r.fulfill(
        body='<!doctype html><meta charset="utf-8"><div id="fzov" class="fz fz-mini-on"></div>',
        content_type='text/html'))
    pagina.goto('http://127.0.0.1/')
    errores = []
    pagina.on('pageerror', lambda e: errores.append(str(e)))
    pagina.on('console', lambda m: errores.append(m.text) if m.type == 'error' else None)
    pagina.add_style_tag(content=(carpeta/'index.html').read_text().split('<style>')[1].split('</style>')[0])
    for css in ['arena', 'games', 'fiesta-arcade']:
        pagina.add_style_tag(path=carpeta/(css+'.css'))
    pagina.evaluate(BANCO['MOTOR'])
    for js in ['pixel-reparto', 'arcade', 'arcade-juegos', 'arcade-mina', 'arcade-pista',
               'arcade-paisajes', 'arcade-sala', 'arcade-red']:
        pagina.add_script_tag(path=carpeta/('fiesta-'+js+'.js'))
    muestras = MUESTRA if capturas else pagina.evaluate(
        '()=>K.games.FZ_ARCADE.lista.map(f=>[f.id,f.max,71])')
    for id_, n, pasos in muestras:
        pagina.set_viewport_size({'width': 1180, 'height': 820})
        pagina.evaluate(INICIO, [id_, n])
        modo, gestos = pagina.evaluate(JUGAR, pasos)
        assert modo == 'juego', (modo, id_)
        print(version, id_, gestos, flush=True)
        for w, h in [(1180, 820), (390, 844), (820, 1180)]:
            pagina.set_viewport_size({'width': w, 'height': h})
            pagina.evaluate("()=>{dispatchEvent(new Event('resize'));paso(1,5)}")
            assert pagina.evaluate("""()=>[...document.querySelectorAll('.fxa-pausa,.fxa-filo,.fxa-controles button:not([hidden])')]
                  .every(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.x>=-1&&r.y>=-1&&
                    r.bottom<=innerHeight+1&&r.right<=innerWidth+1;})"""), (id_, w)
            if capturas:
                pagina.wait_for_timeout(160)
                pagina.screenshot(path=capturas/f'{id_}-{w}-{version}.jpg', quality=92)
        pagina.evaluate('()=>K.games.FZ_ARCADE.cerrar()')
        assert pagina.evaluate('()=>cierre?.cancelado&&!modo()&&!ciclos()'), id_
        assert not errores, errores
    pagina.close()


if __name__ == '__main__':
    opciones = argparse.ArgumentParser(description=__doc__)
    opciones.add_argument('--base', type=Path)
    opciones.add_argument('--capturas', type=Path)
    args = opciones.parse_args()
    if args.capturas:
        args.capturas.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--disable-gpu', '--disable-accelerated-2d-canvas'])
        if args.base:
            revisar(browser, args.base, 'antes', args.capturas)
        revisar(browser, ROOT, 'despues', args.capturas)
        browser.close()
