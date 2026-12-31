"""Ensayo de la exportación de la tele. Uso: python3 tools/fiesta-practica-tv.py RUTA_EXPORTADA [CARPETA_FOTOS]."""
from pathlib import Path
from runpy import run_path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
tv=Path(argv[1])
fotos=Path(argv[2]) if len(argv)>2 else None
if fotos: fotos.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which("chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
    p=browser.new_page(viewport={"width":1280,"height":720})
    p.route("**/*",lambda r:r.fulfill(body='<html class="kfj-tv"><body><div id="fzov" class="fz fz-mini-on"></div></body></html>',content_type="text/html"))
    p.goto("http://127.0.0.1/")
    errores=[]
    p.on("pageerror",lambda e:errores.append(str(e)))
    p.on("console",lambda m:errores.append(m.text) if m.type=='error' else None)
    p.add_style_tag(content=(root/'index.html').read_text().split('<style>')[1].split('</style>')[0])
    for css in ['arena','games','fiesta-arcade']:
        p.add_style_tag(path=root/(css+'.css'))
    p.add_style_tag(path=root/'apple/FiestaNativa/Exportar/tele-menu.css')
    p.evaluate(run_path(str(root/'tools/fiesta-arcade462.py'))['MOTOR'])
    for js in ['pixel-reparto','arcade','arcade-juegos','arcade-mina','arcade-pista','arcade-paisajes','arcade-sala','arcade-red']:
        p.add_script_tag(path=tv/('fiesta-'+js+'.js'))
    p.add_script_tag(path=tv/'practica.js')
    p.evaluate("""()=>{
      window.KFJ={en:false};
      const R=K.games.FZ_ARCADE;
      window.probar=(id,en=false)=>{
        KFJ.en=en;
        const n=R.lista.find(q=>q.id===id).max;
        const pl=['neko','kitsune','kappa','fenix'].slice(0,n).map((pj,i)=>({
          kind:i===1?'cpu':'human',name:['Mika','Taro','Yui','Ren'][i],lvl:1,c:{pj}}));
        window.respuesta=null;
        R.jugar({pl,st:{}},id,null,{semilla:413}).then(r=>respuesta=r);
        paso(2);mando(-1);
        const boton=document.querySelector('.fxa-practica');
        if(!boton||boton.hidden||!boton.offsetWidth||boton.textContent!==(en?'Practice':'Practicar'))throw Error(id+' botón');
        mando(0);mando(-1);paso(29);
        if(modo()!=='juego')throw Error(id+' práctica');
      };
      window.revisarCierre=()=>{
        if(modo()!=='cierre'||respuesta||document.querySelectorAll('.tv-fin-practica').length!==1)
          throw Error('Cierre ausente o premio indebido');
        mando(0);mando(-1);mando(1);mando(-1);
        paso(8);
        if(modo()!=='cierre'||respuesta)throw Error('El cierre se saltó');
      };
      window.guia=()=>{
        if(modo()!=='guia'||respuesta||document.querySelector('.tv-fin-practica')||
          !document.querySelector('.fxa-entrar.fxa-sel'))throw Error('Retorno');
        R.cerrar();paso(2);
        if(ciclos()||modo())throw Error('Quedó abierta');
      };
    }""")
    ids=p.evaluate('K.games.FZ_ARCADE.lista.map(f=>f.id)')
    assert len(ids)==35
    for k,id in enumerate(['cuatro']+[j for j in ids if j!='cuatro']):
        p.evaluate('([id,en])=>probar(id,en)',[id,bool(k%2)])
        if k==0 and fotos: p.screenshot(path=fotos/'juego.jpg',quality=90)
        if k==0:
            p.evaluate("()=>{for(let i=0;modo()==='juego'&&i<700;i++)paso()}")
        else:
            p.evaluate("()=>{mando(1);mando(-1)}")
        p.evaluate('revisarCierre()')
        if k<2 and fotos:p.screenshot(path=fotos/('cierre-en.jpg' if k else 'cierre.jpg'),quality=90)
        p.evaluate('paso(12)')
        if k==0 and fotos:p.screenshot(path=fotos/'guia.jpg',quality=90)
        p.evaluate('guia()')
        assert not errores,(id,errores)
    p.evaluate("""async()=>{
      probar('cuatro'); mando(1);K.games.FZ_ARCADE.cerrar();paso(25);
      if(modo()||ciclos())throw Error('Retorno tardío');
      const anterior=K.games.GP_SEL,st={};
      const listo=K.games.FZ_FIN_PRACTICA(st,document.getElementById('fzov'));
      paso(3);st.dead=true;paso(1);await listo;
      if(K.games.GP_SEL!==anterior||ciclos()||document.querySelector('.tv-fin-practica'))throw Error('Limpieza');
    }""")
    assert not errores,errores
    print(len(ids),'arcades con práctica, fin natural, volver con mando, salida y cierre interrumpido.')
    browser.close()
