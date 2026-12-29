"""Simula Fiesta en Chromium con la misma instalación local de Playwright de fiesta-salida.py.

python3 tools/fiesta-juegos-cpu.py
python3 tools/fiesta-juegos-cpu.py --ritmo-suave d:avion d:koma d:hane
python3 tools/fiesta-juegos-cpu.py --movil g:temizu g:linternas d:zen e:mikoshi
python3 tools/fiesta-juegos-cpu.py --movil --reacciones d:avion e:kanabo g:arbol s:shateki
No dibuja cada cuadro ni estima rendimiento de un dispositivo físico.
"""
import argparse
import http.server
import json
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


# El reloj de la partida se mueve en pasos de 40 ms. Dejamos turnos al
# navegador para que pueda resolver la carga asíncrona de modelos y texturas.
SIMULAR = """(reacciones=false) => {
  const suave=!!window.pruebaRitmoSuave;
  K.sfx.on=false;
  const G=K.games;
  localStorage.kFzVolumen="0";
  G._fzShot={};
  let seed=743;
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pl=['kodama','neko','kitsune','kappa'].map((pj,i)=>({
    c:{pj,nick:pj},name:['Sora','Hana','Ren','Aki'][i],f:i?15:32,kind:'cpu',lvl:1
  }));
  const ov=document.createElement('div');
  ov.id='fzov'; ov.className='fz';
  ov.innerHTML='<div class="fz-stage" id="fzst"></div>';
  document.body.appendChild(ov); document.body.classList.add('pz-on');
  document.querySelectorAll('#app,.kt').forEach(e=>e.style.display='none');
  const st=new visual.Stage(document.querySelector('#fzst')), ss={st,pl,bi:3,board:st.s};
  visual.set(ss); G.FZ_LOOK.attach(st);
  let reloj=performance.now();
  performance.now=()=>reloj;
  st.orbOn=false; st.noLk=true; st.r.shadowMap.enabled=false;
  st.r.render=(s,c)=>c.updateMatrixWorld();
  const temporizador=setTimeout, cancelar=clearTimeout, pendientes=new Map();
  let num=0;
  window.setTimeout=(f,ms,...a)=>{
    if(!ms||typeof f!=='function')return temporizador(f,ms,...a);
    pendientes.set(--num,{at:reloj+ms,fn:()=>f(...a)});
    return num;
  };
  window.clearTimeout=n=>pendientes.delete(n)||cancelar(n);
  window.rondaCPU=async id=>{
    seed=8472;
    const {t,k,M}=visual.miniList().find(s=>s.t+':'+s.k===id);
    const n=t==='s'?1:t==='d'?2:4;
    ss.pl=pl.slice(0,n);
    const ronda=Object.create(ss);
    if(t==='e'){
      const tp=G.FZ_EQ.force(ss,k);
      Object.assign(ronda,{teams:tp.teams,mode:tp.mode,tcols:tp.cols});
    }
    const estado={id,fin:false,fuera:0,muestras:0};
    G.FZK.countdown=async()=>{estado.inicio=true};
    G.FZK.banner=async()=>{};
    K.speak=()=>{};
    const cambios=new Map(),vistos=new Set(),lector=G.FZ_MEDALLON;
    const anotar=(pj,gesto)=>{
      if(!cambios.has(pj))cambios.set(pj,new Set());
      cambios.get(pj).add(gesto);
    };
    if(reacciones){
      G.FZ_CURPL=ss.pl;
      G.FZ_MEDALLON=(img,pj,jugador)=>{
        const mostrar=lector(img,pj,jugador);
        return mostrar&&(gesto=>{anotar(pj,gesto);mostrar(gesto);});
      };
    }
    const cpu=G.FZ_CPU;
    // Una plaza humana con ayuda de CPU solo en la prueba de ritmo.
    // La CPU da las órdenes para poder comparar las trayectorias sin tocar.
    if(suave){
      G.FZ_CURPL=ss.pl;
      ss.pl[0].kind='human';
      G.FZ_CPU=p=>p===ss.pl[0]?2:cpu(p);
      G.FZ_RITMO.elegirRitmo(M,true);
    }
    visual.minOn(1,M);
    const cine=G.FZM.contraplano;
    if(suave)G.FZM.contraplano=(st,p)=>{
      estado.cine=0;
      const c=cine(st,p);
      if(!c)return;
      return {tomar(t){c.tomar(t);estado.cine++},async ver(...args){estado.ver=await c.ver(...args)}};
    };
    if(reacciones&&st.grada){
      const pintar=st.grada.pintar;
      st.grada.pintar=(c,i,x,y,d,color,gesto)=>{
        anotar(pl[i].c.pj,gesto);
        const ok=pintar(c,i,x,y,d,color,gesto);
        if(ok)vistos.add(pl[i].c.pj);
        return ok;
      };
    }
    estado.ajuste=!!st.post;
    M.run(ronda).then(o=>{
      estado.resultado=o; estado.puntos=o?.sc; estado.fin=true;
    }).catch(e=>{estado.fallo=String(e.stack); estado.fin=true});
    if(suave)estado.ritmo=st.pace;
    let pasos=0;
    for(let j=0;j<320&&!estado.fin;j++){
      for(let i=0;i<24&&!estado.fin;i++){
        reloj+=40;
        for(const [k,v] of pendientes){
          if(v.at<=reloj){pendientes.delete(k);v.fn();}
        }
        await Promise.resolve();
        st.loop(reloj);
        if(reacciones&&i%8===0){
          for(const img of ov.querySelectorAll('img[src*="gestos458"]')){
            if(img.offsetWidth&&img.naturalHeight)vistos.add(img.src.split('/').pop().split('.')[0]);
          }
        }
        if(!st.cam.position.toArray().every(Number.isFinite))throw Error(id+' cámara');
        if(estado.inicio && pasos++%6===0){
          for(const el of ov.querySelectorAll('.fz-tag,.fz-clock,.fzp-box')){
            if(!el.offsetWidth)continue;
            estado.muestras++;
            const r=el.getBoundingClientRect();
            if(r.left< -2||r.right>innerWidth+2||r.top< -2||r.bottom>innerHeight+2){
              estado.fuera++; estado.alarma=el.className+':'+el.innerText.slice(0,32);
            }
          }
        }
        await Promise.resolve();
      }
      await new Promise(r=>temporizador(r,j%8===0?2:0));
    }
    estado.hud=ov.querySelectorAll('.fz-pads,.fz-pads2,.fz-tag,.fz-clock,.fzp-box').length;
    visual.minOn(0); st.render2=null; st.setScene(ss.board);
    ov.querySelectorAll(':scope > :not(#fzst)').forEach(el=>el.remove());
    if(reacciones){
      G.FZ_MEDALLON=lector;
      estado.gestos=Object.fromEntries([...cambios].map(([pj,g])=>[pj,[...g]]));
      estado.visibles=[...vistos];
      estado.sinRetrato=ss.pl.map(p=>p.c.pj).filter(pj=>!vistos.has(pj));
      estado.sinCambios=![...cambios.values()].some(g=>g.size>=2);
      estado.retenido=!!G.FZ_GESTOS||!!st.grada;
    }
    if(suave){
      G.FZM.contraplano=cine;
      G.FZ_CPU=cpu;ss.pl[0].kind='cpu';
    }
    return estado;
  };
  window.apagar=()=>st.dispose();
  return visual.miniList().map(({t,k})=>t+':'+k);
}"""


def probar(chrome, base, args):
    ancho, alto = (390, 844) if args.movil else (1180, 820)
    pagina = chrome.new_page(viewport={"width": ancho, "height": alto}, has_touch=True,
                              service_workers="block")
    pagina.set_default_timeout(560_000 if args.reacciones else 120_000)
    errores, fallos = [], []
    pagina.on("pageerror", lambda exc: errores.append(str(exc)))
    pagina.on("console", lambda m: errores.append(m.text) if m.type == "error" or
              (m.type == "warning" and m.text.startswith("THREE.Material:")) else None)

    def ruta(r):
        if not r.request.url.startswith(base):
            return r.fulfill(status=204)
        f = r.request.url[len(base):].split("?")[0]
        if f == "fiesta.js":
            # Sólo se modifica la respuesta en la página de prueba.
            js = (RAIZ / f).read_text().replace("requestAnimationFrame(this.loop);", "")
            i = js.rfind("})();")
            assert i >= 0
            js = js[:i] + "window.visual={minOn,miniList,Stage,set:ss=>S=ss};" + js[i:]
            return r.fulfill(body=js, content_type="text/javascript")
        if f.startswith(("img/", "fotos/", "snd/")) and not (RAIZ / f).is_file():
            return r.fulfill(status=204)
        return r.continue_()

    pagina.route("**/*", ruta)
    pagina.add_init_script("window.AudioContext=window.webkitAudioContext=undefined")
    pagina.goto(base, wait_until="domcontentloaded")
    pagina.wait_for_selector(".kt-start")
    suave = getattr(args, "ritmo_suave", False)
    if suave:
        pagina.evaluate("window.pruebaRitmoSuave=true")
    ids = pagina.evaluate(SIMULAR, args.reacciones)
    assert ids and len(ids) == len(set(ids)) and set(args.ids) <= set(ids)
    assert not errores, errores
    seleccion = args.ids or (["d:avion", "d:koma", "d:hane"] if suave else sorted(ids))
    try:
        for clave in seleccion:
            errores.clear()
            ficha = pagina.evaluate("id=>rondaCPU(id)", clave)
            ficha["errores"] = errores[:2]
            print(json.dumps(ficha, ensure_ascii=False), flush=True)
            fallo_cara = args.reacciones and (
                ficha["sinRetrato"] or ficha["sinCambios"] or ficha["retenido"])
            if fallo_cara or errores or ficha["hud"] or ficha.get("fallo") or not ficha["fin"] or ficha["fuera"]:
                fallos.append(clave)
    finally:
        pagina.evaluate("apagar()")
        pagina.close()
    assert not fallos, fallos


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--movil", action="store_true")
    parser.add_argument("--reacciones", action="store_true",
                        help="Comprobar carga, cambios y retirada de retratos del marcador")
    parser.add_argument("--ritmo-suave", action="store_true",
                        help="Simular una plaza humana y medir la segunda cámara en duelos")
    parser.add_argument("ids", nargs="*")
    opciones = parser.parse_args()
    with Local(("127.0.0.1", 0), Archivos) as servidor, sync_playwright() as pw:
        threading.Thread(target=servidor.serve_forever, daemon=True).start()
        try:
            chrome = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                        args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas"])
            probar(chrome, "http://127.0.0.1:%s/" % servidor.server_port, opciones)
            chrome.close()
        finally:
            servidor.shutdown()
