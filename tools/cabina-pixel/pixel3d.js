// Sprites horneados desde 3D con luz en vivo. Módulo de referencia, probado en
// demo.html. Sirve igual para la Fiesta y para el RPG: solo necesita un canvas 2D.
// Guía: docs/tecnica-pixel-3d.md
(() => {
'use strict';
const fichas=new Map(),hechos=new Map(),TOPE=160;
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
// Una hoja se lee una sola vez. Falla en silencio: quien llama sigue con el dibujo a mano.
function cargar(pj,base){
  if(fichas.has(pj))return fichas.get(pj).espera;
  const v={lista:null};fichas.set(pj,v);
  const imagen=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=base+pj+'-'+n+'.png';});
  return v.espera=Promise.all([fetch(base+pj+'.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}),imagen('color'),imagen('normal')])
    .then(([f,...ims])=>{
      const [color,normal]=ims.map(im=>{
        const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
        const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);
        const d=c.getImageData(0,0,cv.width,cv.height).data;cv.width=0;return d;
      });
      v.lista={...f,color,normal,ancho:f.w*f.cols};return true;
    }).catch(()=>{fichas.delete(pj);return false;});
}
// Qué cuadro toca. En los bucles, t es el reloj del juego. En los gestos, los segundos
// desde que empezó. Devuelve también si acaba de pegar, para el destello.
function cuadro(f,pose,t){
  const p=f.poses[pose];if(!p)return null;
  if(p.bucle)return {k:Math.floor(Math.max(0,t)*p.fps)%p.n,p,pega:-1};
  let ms=t*1000,k=0;
  while(k<p.n-1&&ms>=p.ms[k])ms-=p.ms[k++];
  return {k,p,pega:k===p.impacto?limitar(ms/p.ms[k],0,1):-1};
}
// luz: {x,y,z,color:[r,g,b],fuerza,ambiente:[r,g,b]}. x,y van del personaje a la luz, en
// pantalla (y hacia arriba), z hacia quien mira. Se redondea a 16 rumbos y 4 fuerzas:
// así cada cuadro se calcula una vez y queda guardado, y la sombra salta como en pixel art.
const NEUTRA={x:-.5,y:.7,z:.6,color:[255,244,220],fuerza:.75,ambiente:[150,140,190]};
function pintado(f,n,luz,espejo){
  const lx=(espejo?-1:1)*luz.x,rumbo=Math.round(Math.atan2(luz.y,lx)/Math.PI*8)&15;
  const fuerza=Math.round(limitar(luz.fuerza,0,1)*4),z=luz.z??.6;
  const clave=[f.pj,n,rumbo,fuerza,Math.round(z*4),luz.color,luz.ambiente].join('/');
  let cv=hechos.get(clave);
  if(cv){hechos.delete(clave);hechos.set(clave,cv);return cv;}
  const a=rumbo*Math.PI/8,l=Math.hypot(1,z),X=Math.cos(a)/l,Y=Math.sin(a)/l,Z=z/l,{w,h}=f;
  if(hechos.size>=TOPE){const k=hechos.keys().next().value;cv=hechos.get(k);hechos.delete(k);cv.width=w;}
  else{cv=document.createElement('canvas');cv.width=w;cv.height=h;}
  const c=cv.getContext('2d'),d=c.createImageData(w,h),o=d.data;
  const ox=n%f.cols*w,oy=Math.floor(n/f.cols)*h,F=fuerza/4,A=luz.ambiente,B=luz.color;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=((oy+y)*f.ancho+ox+x)*4,j=(y*w+x)*4,N=f.normal,C=f.color;
    if(!C[i+3])continue;
    o[j+3]=255;
    if(!(N[i]|N[i+1]|N[i+2])){o[j]=C[i];o[j+1]=C[i+1];o[j+2]=C[i+2];continue;}
    const v=(N[i]/127.5-1)*X+(N[i+1]/127.5-1)*Y+(N[i+2]/127.5-1)*Z;
    // Cuatro escalones, nunca un degradado.
    const e=(v>.82?1.25:v>.5?.95:v>.15?.5:0)*F;
    for(let q=0;q<3;q++)o[j+q]=C[i+q]*(A[q]/255+e*B[q]/255);
  }
  c.putImageData(d,0,0);hechos.set(clave,cv);return cv;
}
// Igual que G.FZ_PIXEL.pintar: x,y son los pies, alto es la altura del personaje.
// Devuelve null si aún no hay hoja o pose: entonces se usa el dibujo a mano.
function pintar(ctx,pj,x,y,alto=44,pose='idle',t=0,d=1,luz=NEUTRA){
  const f=fichas.get(pj)?.lista,q=f&&cuadro(f,pose,t);
  if(!q)return null;
  const s=alto/f.alto,[mx,my]=q.p.mueve?.[q.k]||[0,0];
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(x*2)/2,Math.round(y*2)/2);ctx.scale(d<0?-s:s,s);
  ctx.drawImage(pintado(f,q.p.ini+q.k,luz,d<0),mx-f.px,my-f.py);
  ctx.restore();
  return q;
}
// El destello que tapa el hueco entre la carga y el impacto: media luna de rectángulos
// que nace gruesa y se afina. u va de 0 a 1 mientras dura el cuadro de impacto.
function destello(ctx,x,y,radio,u,d=1,color='#ffd864'){
  if(u<0||u>=1)return;
  const n=Math.ceil(radio*2.6),px=Math.max(1,Math.round(radio/14));
  for(let i=0;i<n;i++){
    const v=i/(n-1);if(v<u*.6)continue;
    const a=-1.9+v*2.7,g=Math.sin(v*Math.PI)*radio*.5*(1-u*.8);
    for(let k=0;k<=g;k+=px){
      ctx.fillStyle=k<g*.5?'#fffaff':color;
      ctx.fillRect(Math.round(x+d*Math.cos(a)*(radio-k)),Math.round(y+Math.sin(a)*(radio-k)*.8),px,px);
    }
  }
}
window.PIXEL3D={cargar,pintar,destello,NEUTRA,
  dura:(pj,pose)=>(fichas.get(pj)?.lista?.poses[pose]?.ms||[]).reduce((a,b)=>a+b,0)/1000,
  tiene:(pj,pose)=>!!fichas.get(pj)?.lista?.poses[pose],
  soltar(){for(const c of hechos.values())c.width=0;hechos.clear();fichas.clear();},
  get guardados(){return hechos.size;}};
})();
