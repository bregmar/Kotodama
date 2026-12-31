// Cabina de Shibuya. Los dos atlas de color y normales se empaquetan juntos.
// Un solo archivo por actor, incluso con ocho direcciones. Ver tools/cabina-pixel/shibuya.cjs.
(()=>{
'use strict';
const F=K.games.FZ_PIXEL;
const fichas=new Map(),cache=new Map(),tope=120;
const direcciones=['0','','2','3','4'];
const luzCalle={x:-.6,y:.84,z:.6,color:[255,199,156],fuerza:.75,ambiente:[152,154,211]};
const mina={x:.45,y:.75,z:.65,color:[255,190,109],fuerza:1,ambiente:[153,159,211]};
const disponible=pj=>F.reparto.includes(pj)&&pj!=='tanuki'&&pj!=='hakuryu';
async function cargar(pj,ref){
  try{
    const r=await fetch('img/fiesta/pixel3d/s1-'+pj+'.bin');
    if(!r.ok)return false;
    const a=await r.arrayBuffer(),u=new Uint8Array(a);
    const fin=u.indexOf(10);
    if(fin<=0||fin>16384||a.byteLength%4||fichas.get(pj)!==ref)return false;
    const f=JSON.parse(new TextDecoder().decode(u.subarray(0,fin)));
    const datos=new Uint32Array(a,(fin+4)&~3);
    if(f.pj!==pj||f.w*f.h>8192||!f.poses.idle||f.offsets[f.offsets.length-1]!==datos.length)return false;
    ref.f={...f,datos};return true;
  }catch(_){return false}
}
// El salón y el mapa pueden coexistir. No liberar el reparto del tablero al salir de la mina.
function abrir(grupo){
  if(window.localStorage?.kFzPixel3d==='0')return;
  const ids=[...new Set(grupo.map(q=>q.c?.pj||q.pj).filter(disponible))];
  const refs=ids.map(pj=>{
    let v=fichas.get(pj);
    if(!v){
      v={usos:0};fichas.set(pj,v);
      v.espera=cargar(pj,v);
    }
    v.usos++;return v;
  });
  let viva=true;
  return {lista:Promise.all(refs.map(v=>v.espera)),soltar(){
    if(!viva)return;viva=false;
    ids.forEach((pj,i)=>{
      if(--refs[i].usos)return;
      fichas.delete(pj);refs[i].f=null;
      for(const [clave,v] of cache)if(v.pj===pj){v.cv.width=0;cache.delete(clave)}
    });
  }};
}
function cuadro(p,t){
  if(p.bucle)return {k:Math.floor(t*p.fps)%p.n,pega:-1};
  let ms=t*1000,k=0;
  while(k<p.n-1&&ms>=p.ms[k])ms-=p.ms[k++];
  return {k,pega:k===p.impacto?ms/p.ms[k]:-1};
}
// Cachear por gesto, rumbo e intensidad. Recorrer sólo los píxeles opacos.
// En Hermes el archivo se lee como ArrayBuffer, sin copiar imágenes con getImageData.
function iluminado(f,n,luz,espejo){
  const rumbo=Math.round(Math.atan2(luz.y,espejo?-luz.x:luz.x)/Math.PI*8)&15;
  const fuerza=Math.max(0,Math.min(4,Math.round(luz.fuerza*4)));
  const clave=f.pj+'/'+n+'/'+rumbo+'/'+fuerza+'/'+(luz===mina?1:0);
  let v=cache.get(clave);
  if(v){cache.delete(clave);cache.set(clave,v);return v.cv}
  const {w,h,pal,datos,offsets}=f;
  let cv;
  if(cache.size>=tope){
    const k=cache.keys().next().value;cv=cache.get(k).cv;cache.delete(k);
  }else cv=document.createElement('canvas');
  cv.width=w;if(cv.height!==h)cv.height=h;
  const c=cv.getContext('2d'),d=c.createImageData(w,h),o=d.data;
  const a=rumbo*Math.PI/8,m=Math.hypot(1,luz.z),X=Math.cos(a)/m,Y=Math.sin(a)/m,Z=luz.z/m;
  const A=luz.ambiente,B=luz.color;
  for(let i=offsets[n];i<offsets[n+1];i++){
    const dato=datos[i],j=(dato&8191)*4,rgb=pal[(dato>>>13)&127],N=dato>>>20;
    if(!N){o[j]=rgb>>16;o[j+1]=rgb>>8&255;o[j+2]=rgb&255}
    else{
      const p=((N>>8)-7.5)*X+((N>>4&15)-7.5)*Y+((N&15)-7.5)*Z;
      const e=(p>6.15?1.25:p>3.75?.95:p>1.125?.5:0)*fuerza*.25;
      o[j]=(rgb>>16)*(A[0]+e*B[0])/255;
      o[j+1]=(rgb>>8&255)*(A[1]+e*B[1])/255;
      o[j+2]=(rgb&255)*(A[2]+e*B[2])/255;
    }
    o[j+3]=255;
  }
  c.putImageData(d,0,0);cache.set(clave,{pj:f.pj,cv});return cv;
}
function pintar(g,pj,x,y,h,pose,t,dir,luz,vista=''){
  const f=fichas.get(pj)?.f,p=f?.poses[pose+vista]||f?.poses[pose];
  if(!p)return;
  const q=cuadro(p,Math.max(0,t)),[mx,my]=p.mueve?.[q.k]||[0,0];
  const cv=iluminado(f,p.ini+q.k,luz,dir<0);
  const s=h/f.alto;
  g.save();g.imageSmoothingEnabled=false;
  g.translate(Math.round(x*2)/2,Math.round(y*2)/2);g.scale(dir<0?-s:s,s);
  g.drawImage(cv,mx-f.px,my-f.py);g.restore();return q;
}
function gesto(d,pose,t){
  if(pose!==d.pose3||t<d.desde3){d.pose3=pose;d.desde3=t}
  return pose==='correr'||pose==='idle'||pose==='ganar'||pose==='atento'?t:t-d.desde3;
}
function ciudad(g,pj,x,y,h,pose,t,d,dx,dy){
  if(Math.hypot(dx,dy)>.24){
    // Cero mira al jugador. Histéresis de seis grados cerca de las diagonales.
    const a=Math.atan2(dx,dy);
    if(d.octante==null||Math.cos(a-d.octante*Math.PI/4)<.879)d.octante=Math.round(a*4/Math.PI);
  }
  const o=d.octante??1,camina=pose==='correr'||pose==='idle'||pose==='saltar';
  const tiempo=gesto(d,pose,t);
  return pintar(g,pj,x,y,h,pose,tiempo,o<0?-1:1,luzCalle,camina?direcciones[Math.abs(o)]:'');
}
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
function pozo(g,q,x,y,t,farol,quieto){
  const dx=farol.x-x,dy=y-11-farol.y;
  mina.x=dx;mina.y=dy;
  mina.fuerza=q.magia>0?1:Math.max(.42,1-Math.hypot(dx,dy)/145);
  const golpe=t-(q.pico??-1),toca=golpe>=0&&golpe<.29&&!quieto;
  const pose=q.cd?'perder':toca?'golpe':q.atento?'atento':q.destello>0?'ganar':q.meta!==q.pos?'correr':'idle';
  const tiempo=gesto(q,pose,t);
  const r=pintar(g,q.pj,x,y,22,pose,toca&&pose==='golpe'?golpe+.20:tiempo,q.mirar,mina);
  if(r&&r.pega>=0)destello(g,x+4*q.mirar,y-10,9,r.pega,q.mirar);
  return r;
}
F.luz3={abrir,ciudad,pozo,get guardados(){return cache.size},get actores(){return fichas.size}};
})();
