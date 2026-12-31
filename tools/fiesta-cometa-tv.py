"""Prueba de Fútbol del Cometa en WebGL con las poses de Apple TV. Guarda capturas en /tmp."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,base64,sys,subprocess,tempfile,shutil
# Las miniaturas deben salir con los mismos apoyos que los modelos nativos.
def poses_tv():
 with tempfile.TemporaryDirectory() as carpeta:
  guiones = ('fiesta.js', 'fiesta-hakuryu.js', 'fiesta-procesion.js', 'fiesta-minis-nubes.js', 'fiesta-rig.js', 'fiesta-anim.js', 'fiesta-zancada.js')
  for nombre in guiones: shutil.copyfile(nombre, Path(carpeta)/nombre)
  subprocess.run([sys.executable, 'apple/FiestaNativa/Exportar/apoyos.py', carpeta], check=True)
  subprocess.run([sys.executable, 'apple/FiestaNativa/Exportar/dorado.py', carpeta], check=True)
  subprocess.run([sys.executable, 'apple/FiestaNativa/Exportar/estelas.py', carpeta], check=True)
  return {nombre:(Path(carpeta)/nombre).read_text() for nombre in guiones}
poses=poses_tv()
poses['fiesta.js']=poses['fiesta.js'].replace('g.userData.pose =','g.userData.avanza=A.tick;g.userData.pose =')
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class HTTP(http.server.ThreadingHTTPServer):request_queue_size=256
server=HTTP(('127.0.0.1',0),H)
threading.Thread(target=server.serve_forever,daemon=True).start()
root='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for modo in ["cometaGol","muroFuji"]:
  p=b.new_page(locale='es-ES',viewport={'width':1280,'height':720},service_workers='block')
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)[:176]))
  def route(r):
   u=r.request.url
   if not u.startswith(root):return r.fulfill(status=204)
   archivo=u[len(root):].split('?')[0]
   if archivo in poses:return r.fulfill(body=poses[archivo],content_type='application/javascript')
   return r.continue_()
  p.route('**/*',route)
  p.goto(root+'fiesta-japon.html',wait_until='domcontentloaded')
  p.wait_for_function('!!window.K?.games?._fzPjMon')
  for nom in ['vestuario','cometa']:p.add_script_tag(path='apple/FiestaNativa/App/motor/'+nom+'.js')
  p.add_style_tag(path='apple/FiestaNativa/Exportar/cometa.css')
  p.evaluate("""async id=>{
    if(KFJ.en)throw Error('idioma');K.sfx.on=false;const G=K.games,T=THREE,C=G.FZK,M=G.FZ_TEAM[id];
    document.body.innerHTML='<div id="fzov" style="position:fixed;inset:0;display:block"></div>';
    const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    r.setSize(1280,720);document.body.prepend(r.domElement);r.domElement.style='position:fixed;inset:0;width:100%;height:100%';
    const cam=new T.PerspectiveCamera(45,16/9,.1,200);
    const st={cierresMini:new Set(),camAt:new T.Vector3(),camP:new T.Vector3(),camT:new T.Vector3(),burst(){},newScene(){
      const sc=new T.Scene();sc.background=new T.Color('#faac83');
      sc.add(new T.HemisphereLight(0xfff6e6,0xddcbea,1.69));
      function luz(hex,v,x,y,z){const o=new T.DirectionalLight(hex,v);o.position.set(x,y,z);sc.add(o)}
      luz(0xfff2d9,2.05,-3,5,3.5);luz(0xc9e7ff,1.1,3,.9,2);luz(0xffdaa4,2.05,1,3,-3);
      return sc;
    },setScene(sc){this.s=sc}};
    const pl=['neko','kitsune','kappa','fenix'].map((pj,i)=>({c:{pj},kind:'human',name:['Mario','Mika','Alba','Kenji'][i]}));
    G.FZ_LOOK.rim.value=.82;
    const jugadores=[];
    C.makeMon=async(c,h)=>{
      const g=await G._fzPjMon(c.pj,h*1.05);if(!g)throw Error(c.pj);
      G.FZ_LOOK.dress(g);G.FZ_VESTUARIO.vestir(g,c.pj,M,pl.findIndex(p=>p.c===c));
      g.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{}});jugadores.push(g);return g
    };
    C.countdown=async()=>{};
    G.FZM.runLoop=async(st,fn)=>{window.avanzar=fn;await new Promise(ok=>window.terminar=ok)};
    window.partida=M.run({st,pl,teams:[[1,2,3],[0]]});
    let f=0;
    window.foto=hasta=>{
      while(f<hasta){
        f++;if(f===12||f===272){
          const filas=document.querySelectorAll('.fc-fila');
          (f===12?[2,0,1,2]:[3,0,1,2]).forEach((k,i)=>filas[i].querySelectorAll('button')[k].dispatchEvent(new PointerEvent('pointerdown')));
        }
        window.avanzar(f/60,1/60);
        for(const g of jugadores)g.userData.avanza?.(1/60);
        cam.position.lerp(st.camT,.19);cam.lookAt(st.camAt);
      }
      r.render(st.s,cam);return [r.info.render.calls,r.info.render.triangles,document.querySelector('.fc-marca').innerText];
    };
    window.limpiar=async()=>{terminar();await partida;return [document.querySelectorAll('.fc-fila').length,st.cierresMini.size]};
  }""",modo)
  p.wait_for_function('!!window.avanzar',timeout=90000)
  for f in ((10,112,144,403) if modo=="cometaGol" else (10,112,144)):
   print(f,p.evaluate('foto('+str(f)+')'))
   p.screenshot(path='/tmp/'+modo+str(f)+'.jpg',quality=92)
  assert p.evaluate('limpiar()')==[0,0]
  assert not errors,errors
  p.close()
 b.close()
server.shutdown()
