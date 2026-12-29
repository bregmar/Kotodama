"""Desde la raíz, python3 tools/retratos-fiesta.py [neko ...].
Herramienta opcional para el equipo con Chromium local y Playwright.
Solo exporta el lienzo WebGL. No usa fondos ni máscaras de color.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,base64,sys
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class HTTP(http.server.ThreadingHTTPServer):request_queue_size=256
server=HTTP(('127.0.0.1',0),H)
threading.Thread(target=server.serve_forever,daemon=True).start()
root='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1180,'height':820},service_workers='block')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:176]))
 def route(r):
  u=r.request.url
  if not u.startswith(root):return r.fulfill(status=204)
  return r.continue_()
 p.route('**/*',route)
 p.goto(root+'#fiesta',wait_until='domcontentloaded')
 p.wait_for_selector('.kt-start')
 p.evaluate("""()=>{
   K.sfx.on=false;const G=K.games,T=THREE;
   document.body.innerHTML='<main id="elenco"></main>';
   const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setClearColor(0,0);r.setSize(800,800);
   const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.08,100);
   sc.add(new T.HemisphereLight(0xfff6e6,0xddcbea,1.69));
   function luz(hex,v,x,y,z){const o=new T.DirectionalLight(hex,v);o.position.set(x,y,z);sc.add(o)}
   luz(0xfff2d9,2.05,-3,5,3.5);luz(0xc9e7ff,1.1,3,.9,2);luz(0xffdaa4,2.05,1,3,-3);
   G.FZ_LOOK.rim.value=.82;
   const cp=document.createElement('canvas');cp.width=cp.height=800;
   const g=cp.getContext('2d',{willReadFrequently:true});
   function bounds(){
     g.clearRect(0,0,800,800);g.drawImage(r.domElement,0,0);
     const a=g.getImageData(0,0,800,800).data;
     let x0=800,x1=0,y0=800,y1=0,visibles=0;
     for(let i=3;i<a.length;i+=4)if(a[i]>5){const x=(i>>2)%800,y=(i/3200)|0;visibles++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
     if(visibles<1900)throw Error('No hay silueta');
     return {x0,y0,x1,y1,visibles};
   }
   window.renderizar=async k=>{
     const m=await G._fzPjMon(k,k==="hakuryu"?0.86:2);
     if(!m)throw Error('Falta '+k);
     sc.add(m);G.FZ_LOOK.dress(m);
     m.rotation.y=({hakuryu:-.96,neko:.13,tanuki:-.12,kitsune:-.15,grulla:-.28,inoshishi:-.24,samurai:-.18,fenix:-.12})[k]??.09;
     m.userData.pose?.('idle',.26);m.userData.saludo?.(false);
     cam.position.set(0,1.38,7.9);cam.lookAt(0,1,0);cam.updateMatrixWorld();
     r.render(sc,cam);
     for(let n=0;n<(k==="hakuryu"?6:2);n++){
       const {x0,x1,y0,y1}=bounds(),scale=cam.zoom;
       const u=2*7.9*Math.tan(cam.fov*Math.PI/360)/scale/800;
       cam.position.x+=(.5*(x0+x1)-399.5)*u;cam.position.y-=(.5*(y0+y1)-399.5)*u;
       cam.zoom*=(k==="hakuryu"?688:732)/Math.max(x1-x0+1,y1-y0+1);cam.updateProjectionMatrix();r.render(sc,cam)
     }
     const box=bounds();
     const data=r.domElement.toDataURL('image/webp',.95);
     sc.remove(m);r.renderLists.dispose();
     return {box,data};
   };
   window.fin=()=>{r.dispose();r.forceContextLoss()};
 }""")
 names='neko kitsune kappa ryu komaa komaun tengu inoshishi zumian raijin geisha buda fenix grulla monje tanuki samurai hakuryu kodama'.split()
 for k in sys.argv[1:] or names:
  assert k in names
  o=p.evaluate("k=>renderizar(k)",k)
  box=o['box']
  assert min(box['x0'],box['y0'],799-box['x1'],799-box['y1'])>=8, k
  print(k,o['box'],len(o['data']),errors[:2],flush=True)
  assert o['data'].startswith('data:image/webp;base64,')
  Path('img/fiesta/pj-cut/'+k+'-luz.webp').write_bytes(base64.b64decode(o['data'].split(',')[1]))
 p.evaluate("fin()")
 b.close()
server.shutdown()
