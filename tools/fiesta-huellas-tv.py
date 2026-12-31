"""Muestra de las casillas de la copia tvOS en WebGL. Uso: python3 tools/fiesta-huellas-tv.py carpeta_exportada"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64
D=Path(sys.argv[1])
src=(D/'fiesta.js').read_text()
a=src.index('  S.tiles = S.nodes.map(')
b=src.index('return { g, top, k: n.k, icono:icm }; });',a)+len('return { g, top, k: n.k, icono:icm }; });')
with sync_playwright() as pw:
 bws=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=bws.new_page()
 page.evaluate('()=>{window.K={games:{}};Object.defineProperty(window,"localStorage",{value:{}})}')
 for path in ['vendor/three.js',D/'fiesta-minis-nubes.js',D/'huellas.js']:page.add_script_tag(path=path)
 capturas=page.evaluate("""()=>{
   const TH=THREE,G=K.games,H=G.FZ_HUELLAS,r=new TH.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   r.setSize(1152,390);
   const cam=new TH.PerspectiveCamera(32,1152/390,.1,100),s=new TH.Scene(),st={upd:[]};
   cam.position.set(0,5,4.1);cam.lookAt(0,0,0);
   s.background=new TH.Color('#173e40');
   const d=new TH.DirectionalLight(0xfff4ce,1.9);d.position.set(-2,6,3);
   s.add(d,new TH.HemisphereLight(0xf9f3ff,0xcfd4ef,1.48));
   const KC={blue:0x3d8bff,red:0xff4d6d},KI={blue:'+',red:'−'};
   const S={st,board:s,nodes:[-1,0,1].map((x,i)=>({x:3.32*x,y:0,z:0,k:i===1?'red':'blue',nx:[0]})),
     pl:['kappa','raijin','ryu'].map(pj=>({c:{pj}}))};
   function emojiSprite(glyph){
     const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d');
     ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 106px sans-serif';ctx.fillText(glyph,64,97);
     return {material:{map:new TH.CanvasTexture(cv)}};
   }
   """+src[a:b]+"""
   function foto(){r.render(s,cam);return r.domElement.toDataURL('image/jpeg',.93).split(',')[1]}
   const antes=foto();
   for(let k=0;k<3;k++){H.paso(S,k,0,k,true);for(let n=0;n<30;n++)st.upd[0](0,1/60)}
   return [antes,foto()];
 }""")
 for nombre,c in zip(['antes','despues'],capturas):Path('/tmp/huellas-'+nombre+'.jpg').write_bytes(base64.b64decode(c))
 bws.close()
