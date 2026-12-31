"""Desde la raíz, python3 tools/fiesta-viajes-tv.py [neko ...].
Herramienta opcional para el equipo con Chromium local y Playwright.
Solo exporta el lienzo WebGL. No usa fondos ni máscaras de color.
"""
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
  archivo=u[len(root):].split('?')[0]
  if archivo in poses:return r.fulfill(body=poses[archivo],content_type='application/javascript')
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
     const V=G.FZ_DESPLAZA,pie=V.pie(k),cl=V.soporte(k,1.55*.82,false);
     if(cl)sc.add(cl);
     const oro=k==='buda'?V.loto(m,1.55,false):null;
     const rastro=V.rastro(m,k,k==='hakuryu'?.86:1.55,false);m.userData.rastro=rastro;
     if(rastro){m.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{}});if(k==='hakuryu')m.userData.pedestal=true;}
     if(oro){oro.luz=1;m.traverse(o=>{if(o.isSkinnedMesh)o.onBeforeRender=()=>{}})}
     const dir=k==='hakuryu'?-1.35:k==='ryu'?-.84:-.52;
     const n=14,w=192,tira=document.createElement('canvas');
     tira.width=n*w;tira.height=w;
     const c=tira.getContext('2d');
     cam.zoom=1;cam.position.set(0,1.6,9.8);cam.lookAt(0,cl?.39:.71,0);
     cam.updateProjectionMatrix();cam.updateMatrixWorld();
     const pasos=[];
     let iz=240,der=0,arr=240,ab=0;
     for(let j=0;j<n;j++){
       const t=j/n,a=t*Math.PI*2;
       m.position.y=cl?.23+.065*Math.sin(a):V.salto(k,t);
       m.rotation.y=dir+.155*Math.sin(a);
       m.userData.pose?.(oro||k==='geisha'?'walk':pie?'run':'idle',t);
       if(oro){oro.avance=.1;oro.pulso(1/(1.05*n),2,false)}
       if(rastro){rastro.avance=.11;if(k==='geisha'){
         m.position.z=.245*j;rastro.pulso(.076,null,false);m.position.z=0;
       }else m.userData.snap?.(.08)}
       if(cl){
         cl.position.y=m.position.y;cl.rotation.set(0,m.rotation.y,0);
         cl.userData.animar?.(t*1.7);
       }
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
     sc.remove(m);if(cl)sc.remove(cl);r.renderLists.dispose();
     return {caja:[iz,arr,der,ab],data:tira.toDataURL('image/webp',.92)};
   };
 }""")
 folder=Path('img/fiesta/viajes-tv')
 folder.mkdir(exist_ok=True)
 names=p.evaluate("Object.keys(K.games.FZ_DESPLAZA.perfiles)")
 for k in sys.argv[1:] or names:
  assert k in names
  o=p.evaluate("k=>tira(k)",k)
  print(k,o['caja'],len(o['data']),flush=True)
  assert min(o['caja'][:2])>0 and max(o['caja'][2:])<239,k
  (folder/(k+('-v3' if k in 'raijin ryu kappa tengu grulla fenix geisha kodama monje kitsune hakuryu'.split() else '-v2' if k=='buda' else '')+'.webp')).write_bytes(base64.b64decode(o['data'].split(',')[1]))
 assert not errors,errors
 b.close()
server.shutdown()
