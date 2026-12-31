"""Desde la raíz, python3 tools/fiesta-coleccion-tv.py [neko ...].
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
 p.goto(root+'fiesta-japon.html',wait_until='domcontentloaded')
 p.wait_for_function('!!window.K?.games?._fzPjMon')
 p.evaluate("""()=>{
   K.sfx.on=false;const G=K.games,T=THREE;
   document.body.innerHTML='<main id="elenco"></main>';
   const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setClearColor(0,0);r.setSize(240,240);
   const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.08,100);
   sc.add(new T.HemisphereLight(0xfff6e6,0xddcbea,1.69));
   function luz(hex,v,x,y,z){const o=new T.DirectionalLight(hex,v);o.position.set(x,y,z);sc.add(o)}
   luz(0xfff2d9,2.05,-3,5,3.5);luz(0xc9e7ff,1.1,3,.9,2);luz(0xffdaa4,2.05,1,3,-3);
   G.FZ_LOOK.rim.value=.82;
   const cp=document.createElement('canvas');cp.width=cp.height=240;
   const g=cp.getContext('2d',{willReadFrequently:true});
   function bounds(){
     g.clearRect(0,0,240,240);g.drawImage(r.domElement,0,0);
     const a=g.getImageData(0,0,240,240).data;
     let x0=240,x1=0,y0=240,y1=0,visibles=0;
     for(let i=3;i<a.length;i+=4)if(a[i]>5){const x=(i>>2)%240,y=(i/960)|0;visibles++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
     if(visibles<240)throw Error('No hay silueta');
     return {x0,y0,x1,y1,visibles};
   }
   window.tira=async k=>{
     const m=await G._fzPjMon(k,k==='hakuryu'?.86:1.55);
     if(!m)throw Error('Falta '+k);
     sc.add(m);G.FZ_LOOK.dress(m);
     const pose=k==='monje'?'orgullo':k==='komaa'||k==='neko'?'triunfoL':'triunfoR';
     const n=16,w=240,tira=document.createElement('canvas');
     tira.width=n*w;tira.height=w;
     const c=tira.getContext('2d');
     cam.zoom=1;cam.position.set(0,1.14,7.7);cam.lookAt(0,.85,0);
     cam.updateProjectionMatrix();cam.updateMatrixWorld();
     const pasos=[];
     let iz=240,der=0,arr=240,ab=0;
     for(let j=0;j<n;j++){
       const t=j/n,a=t*Math.PI*2;
       m.rotation.y=.14*Math.sin(a);
       if(!m.userData.pose(pose,t)&&!m.userData.pose('cheer',t))throw Error('Falta el festejo de '+k);
       r.render(sc,cam);
       const {x0,x1,y0,y1}=bounds();
       iz=Math.min(iz,x0);arr=Math.min(arr,y0);der=Math.max(der,x1);ab=Math.max(ab,y1);
       pasos.push(await createImageBitmap(cp));
     }
     const lado=Math.max(der-iz+1,ab-arr+1)*1.06;
     for(let j=0;j<n;j++){
       c.drawImage(pasos[j],(iz+der-lado)/2,(arr+ab-lado)/2,lado,lado,w*j,0,w,w);
       pasos[j].close();
     }
     sc.remove(m);r.renderLists.dispose();
     // Contorno opaco extraído de la primera pose. Coincide con la
     // figura que se va llenando desde los pies hasta la cabeza.
     const tinta=document.createElement('canvas');tinta.width=tinta.height=w;
     const p=tinta.getContext('2d');p.drawImage(tira,0,0);p.globalCompositeOperation='source-in';
     p.fillStyle='#100f1e';p.fillRect(0,0,w,w);
     return {sombra:tinta.toDataURL('image/webp',.97),caja:[iz,arr,der,ab],data:tira.toDataURL('image/webp',.93)};
   };
   window.fin=()=>{r.dispose();r.forceContextLoss()};
 }""" )
 folder=Path('img/fiesta/coleccion-tv')
 folder.mkdir(exist_ok=True)
 names='fenix raijin grulla geisha komaa komaun monje buda kodama neko'.split()
 for k in sys.argv[1:] or names:
  assert k in names
  o=p.evaluate("k=>tira(k)",k)
  print(k,o['caja'],len(o['data']),flush=True)
  assert min(o['caja'][:2])>0 and max(o['caja'][2:])<239,k
  (folder/(k+'.webp')).write_bytes(base64.b64decode(o['data'].split(',')[1]))
  (folder/(k+'-tinta.webp')).write_bytes(base64.b64decode(o['sombra'].split(',')[1]))
 assert not errors,errors
 p.evaluate("fin()")
 b.close()
server.shutdown()
