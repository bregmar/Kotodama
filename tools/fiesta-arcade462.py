"""Repeticiones reales de Arcade con Chromium. No representa rendimiento físico.

python3 tools/fiesta-arcade462.py
python3 tools/fiesta-arcade462.py --base ../entrega461 --capturas /tmp/cartuchos
"""
import argparse
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CASOS = [
    ('ambar', 390, 844, 4),
    ('arco', 1180, 820, 2),
    ('parejas', 820, 1180, 4),
    ('astros', 1180, 820, 3),
    ('tejas', 390, 844, 3),
    ('pulso', 844, 390, 2),
]
MOTOR = """()=>{
  window.K={games:{}};
  let t=10, cola=new Map(), prox=1;
  performance.now=()=>t;
  window.requestAnimationFrame=fn=>{cola.set(++prox,fn);return prox;};
  window.cancelAnimationFrame=id=>cola.delete(id);
  window.paso=(n=1,dt=96)=>{
    for(let j=0;j<n;j++){
      t+=dt;
      const actual=cola;cola=new Map();
      actual.forEach(fn=>fn(t));
    }
  };
  window.mando=(boton)=>{
    const gp={index:0,buttons:[...Array(16)].map((_,i)=>({pressed:i===boton})),axes:[0,0]};
    K.games.GP_SEL(gp,0);
  };
  window.modo=()=>document.querySelector('.fxa')?.dataset.m;
  window.ciclos=()=>cola.size;
}"""
INICIO = """([id,n,practica,opciones])=>{
  const G=K.games,R=G.FZ_ARCADE;
  const pl=['tengu','neko','fenix','kappa'].slice(0,n).map((pj,i)=>({
    c:{pj},kind:i?'cpu':'human',lvl:1,name:['Sora','Mina','Aki','Haru'][i]}));
  window.st={...opciones};window.cierre=null;window.ecos=0;
  K.VOZ={jugada:()=>ecos++};
  R.jugar({pl,st},id,null,{semilla:463,practica}).then(res=>cierre=res);
  if(modo()!=='guia')throw Error('Guía '+id);
  paso(5);
  document.querySelector('.fxa-entrar').click();
  mando(-1);
  for(let i=0;i<475;i++){
    if(!modo()||modo()==='resultado'||modo()==='repeticion')break;
    if(i%7===0)mando(0);
    if(i%7===3)mando(-1);
    paso();
  }
  if(!modo())return [null,'Error','Error'];
  window.ev=ecos;
  if(modo()==='repeticion')paso(12,96);else paso(5);
  const boton=document.querySelector('.fxa-entrar');
  const r=boton.getBoundingClientRect();
  if(r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||r.width===0)throw Error('Botón fuera del área');
  return [modo(),document.querySelector('h2').textContent,boton.textContent];
}"""
SALIR = """via=>{
  const R=K.games.FZ_ARCADE;
  if(modo()==='repeticion'){
    mando(-1);
    if(via==='pausa'){
      document.querySelector('.fxa-pausa').click();
      if(modo()!=='pausa')throw Error('Pausa');
      paso(15);document.querySelector('.fxa-entrar').click();
    }
    else if(via==='toque')document.querySelector('.fxa-entrar').click();
    else if(via==='mando')mando(0);
    else if(via==='teclado')dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
    else if(via==='pantalla')document.querySelector('.fxa-filo canvas').click();
    else if(via==='interrumpir'){R.cerrar();return;}
    else paso(18);
    if(!document.querySelector('.fxa')||modo()!=='resultado')throw Error('Omitir '+via);
    if(ev!==ecos)throw Error('Voces duplicadas');
  }
  paso(6);
  document.querySelector('.fxa-entrar').click();
}"""


def revisar(browser, carpeta, version, capturas, completos):
    pagina = browser.new_page(has_touch=True, service_workers="block")
    pagina.set_default_timeout(120_000)
    pagina.route("**/*", lambda r: r.fulfill(
        body='<!doctype html><meta charset="utf-8"><div id="fzov" class="fz fz-mini-on"></div>',
        content_type="text/html"))
    pagina.goto("http://127.0.0.1/")
    errores = []
    pagina.on("pageerror", lambda e: errores.append(str(e)))
    pagina.on("console", lambda m: errores.append(m.text) if m.type == 'error' else None)
    pagina.add_style_tag(content=(carpeta/'index.html').read_text().split('<style>')[1].split('</style>')[0])
    for css in ['arena', 'games', 'fiesta-arcade']:
        pagina.add_style_tag(path=carpeta/(css+'.css'))
    pagina.evaluate(MOTOR)
    for js in ['pixel-reparto', 'arcade', 'arcade-juegos', 'arcade-mina', 'arcade-pista',
               'arcade-paisajes', 'arcade-sala', 'arcade-red']:
        pagina.add_script_tag(path=carpeta/('fiesta-'+js+'.js'))
    muestras = list(CASOS)
    if completos:
        muestras = pagina.evaluate("""()=>K.games.FZ_ARCADE.lista.flatMap(f=>
          Array.from({length:f.max-f.min+1},(_,j)=>[f.id,1180,820,f.min+j]))""")
    if completos:
        # Recorrer el ciclo de la sala con dibujo simplificado. Las seis
        # comparaciones de pantalla usan todos los trazos de cada escena.
        pagina.evaluate("""()=>{
          CanvasRenderingContext2D.prototype.fillRect=()=>{};
          CanvasRenderingContext2D.prototype.strokeText=()=>{};
          CanvasRenderingContext2D.prototype.fillText=()=>{};
        }""")
    salidas = ['toque', 'mando', 'pausa', 'teclado', 'natural', 'pantalla']
    for k, (id_, ancho, alto, n) in enumerate(muestras):
        pagina.set_viewport_size({'width': ancho, 'height': alto})
        modo, titulo, boton = pagina.evaluate(INICIO, [id_, n, False, {}])
        print(version, id_, ancho, n, modo, titulo, boton, flush=True)
        assert not errores, errores
        assert modo == ('resultado' if version == 'antes' else 'repeticion')
        if capturas and not completos:
            pagina.screenshot(path=capturas/f'{id_}-{ancho}-{version}.jpg', quality=92)
        pagina.evaluate(SALIR, salidas[k % len(salidas)])
        assert pagina.evaluate("()=>cierre&&!cierre.cancelado&&!modo()&&!ciclos()")
    if version == 'despues':
        for prueba in ['ahorro', 'practica', 'reducido', 'toma', 'ajuste', 'interrumpir']:
            pagina.emulate_media(reduced_motion='reduce' if prueba == 'reducido' else 'no-preference')
            pagina.evaluate("v=>localStorage.kFzRepetir=v", '0' if prueba == 'ajuste' else '1')
            st = {'ahorro': prueba == 'ahorro', 'toma': {'activa': prueba == 'toma'}}
            modo, _, _ = pagina.evaluate(INICIO, ['pulso', 2, prueba == 'practica', st])
            assert modo == ('repeticion' if prueba == 'interrumpir' else 'resultado'), prueba
            pagina.evaluate(SALIR, prueba)
            assert pagina.evaluate("()=>cierre&&!modo()&&!ciclos()")
    assert not errores, errores
    pagina.close()


if __name__ == '__main__':
    opciones = argparse.ArgumentParser(description=__doc__)
    opciones.add_argument('--base', type=Path)
    opciones.add_argument('--capturas', type=Path)
    opciones.add_argument('--completos', action='store_true')
    args = opciones.parse_args()
    if args.capturas:
        args.capturas.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--disable-gpu', '--disable-accelerated-2d-canvas'])
        if args.base:
            revisar(browser, args.base, 'antes', args.capturas, False)
        if args.capturas or not args.completos:
            revisar(browser, ROOT, 'despues', args.capturas, False)
        if args.completos:
            revisar(browser, ROOT, 'despues', None, True)
        browser.close()
