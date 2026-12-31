// Cabina de fotos: retrata un personaje 3D a tamaño de sprite, sin suavizar, y
// guarda por cada cuadro dos fotos iguales: color sin luz y normales.
// Solo es herramienta. No se carga en el juego. Guía: docs/tecnica-pixel-3d.md
(() => {
'use strict';
const T=THREE, modo={value:0};
let r;
// 0 = color propio sin luces, 1 = hacia dónde mira cada punto. Se añade al final del
// material que ya tiene el personaje, así respeta huesos, caras (morphs) y recortes.
const preparado=new WeakSet();
function preparar(raiz){
  raiz.traverse(o=>{
    if(!o.isMesh)return;
    for(const m of [].concat(o.material)){
      if(!m||preparado.has(m)||m.isShaderMaterial)continue;
      preparado.add(m);
      const antes=m.onBeforeCompile,clave=m.customProgramCacheKey?.bind(m);
      m.onBeforeCompile=function(s,...a){
        antes?.call(this,s,...a);
        s.uniforms.uCabina=modo;
        const n=/#include <normal_fragment_begin>/.test(s.fragmentShader)?'normalize(normal)':'vec3(0.,0.,1.)';
        s.fragmentShader='uniform float uCabina;\n'+s.fragmentShader.replace(/}\s*$/,
          'if(diffuseColor.a<.5)discard;\n gl_FragColor=uCabina>.5?vec4('+n+'*.5+.5,1.):linearToOutputTexel(vec4(diffuseColor.rgb,1.));\n}');
      };
      m.customProgramCacheKey=()=>(clave?clave():'')+'|cabina';
      m.toneMapped=false;m.needsUpdate=true;
    }
  });
}
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
// Paleta común a todos los cuadros: sin ella los colores bailan de un cuadro a otro.
function paleta(fotos,n){
  const cuenta=new Map();
  for(const d of fotos)for(let i=0;i<d.length;i+=4)if(d[i+3]){
    const k=(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3;cuenta.set(k,(cuenta.get(k)||0)+1);
  }
  const ps=[...cuenta].map(([k,w])=>[(k>>10)*8+4,(k>>5&31)*8+4,(k&31)*8+4,w]).sort((a,b)=>b[3]-a[3]);
  const dis=(a,b)=>2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2;
  // El siguiente color es el más lejano a los ya elegidos: conserva ojos y adornos pequeños.
  const cs=[ps[0].slice(0,3)];
  while(cs.length<Math.min(n,ps.length)){
    let mejor,v=-1;
    for(const p of ps){const d=Math.min(...cs.map(c=>dis(c,p)))*Math.sqrt(p[3]);if(d>v){v=d;mejor=p;}}
    cs.push(mejor.slice(0,3));
  }
  for(let k=0;k<12;k++){
    const s=cs.map(()=>[0,0,0,0]);
    for(const p of ps){let j=0;cs.forEach((c,i)=>{if(dis(c,p)<dis(cs[j],p))j=i;});for(let q=0;q<3;q++)s[j][q]+=p[q]*p[3];s[j][3]+=p[3];}
    s.forEach((a,i)=>{if(a[3])cs[i]=a.slice(0,3).map(x=>Math.round(x/a[3]));});
  }
  return p=>cs.reduce((a,c)=>dis(c,p)<dis(a,p)?c:a);
}
window.hornear=async(pj,G)=>{
  const [W,H]=G.celda,[px,py]=G.pie,esc=G.escala?.[pj]||1;
  r ||= new T.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});
  r.setPixelRatio(1);r.setSize(W,H);r.setClearColor(0,0);
  const sc=new T.Scene(),g=await K.games._fzPjMon(pj,2);
  if(!g)throw Error('No se cargó '+pj);
  sc.add(new T.HemisphereLight(0xffffff,0xffffff,1),g);
  g.rotation.y=G.giros?.[pj]??G.giro;
  // Cámara muy lejana: casi sin perspectiva, como un sprite.
  const u=2/(G.alto*esc),D=60,cam=new T.PerspectiveCamera(2*Math.atan(H*u/2/D)*180/Math.PI,W/H,1,200);
  cam.position.set((W/2-px)*u,(py-H/2)*u,D);cam.updateMatrixWorld();
  const lz=document.createElement('canvas');lz.width=W;lz.height=H;
  const c=lz.getContext('2d',{willReadFrequently:true});
  const foto=m=>{modo.value=m;r.render(sc,cam);c.clearRect(0,0,W,H);c.drawImage(r.domElement,0,0);return c.getImageData(0,0,W,H).data;};
  const color=[],normal=[],caras=[],poses={},faltan=[];
  const oa=new T.Vector3(),ob=new T.Vector3(),oc=new T.Vector3();let cabeza;
  g.traverse(o=>{if(!cabeza&&o.isBone&&/^head$/i.test(o.name))cabeza=o;});
  // A este tamaño los ojos de la textura se vuelven una mancha. Se retocan al final, en
  // el punto que la cara ya tiene medido (caras.js). Los de ojos cerrados se dejan igual.
  function mirada(tipo){
    if(!tipo||!g.userData.sienes||!g.userData.vigneta||!cabeza)return null;
    g.userData.sienes(oa,ob);cabeza.getWorldPosition(oc);
    const pts=[oa,ob].map(v=>{const z=v.z-oc.z;v.project(cam);return {x:Math.round((v.x+1)*W/2),y:Math.round((1-v.y)*H/2),z};});
    if(!tipo)return null;const ven=pts.filter(q=>q.z>0);
    if(ven.length===2&&Math.abs(ven[0].x-ven[1].x)<5)ven.sort((a,b)=>b.z-a.z).pop();
    return {tipo,ven};
  }
  for(const [nombre,p] of Object.entries(G.poses)){
    const q={...p,...(G.propias?.[pj]?.[nombre]||{})},has=g.userData.has;
    g.rotation.y=q.angulo??G.giros?.[pj]??G.giro;
    const clip=has?.(q.clip)?q.clip:has?.(q.si_falta)?q.si_falta:null;
    if(!clip){faltan.push(nombre);continue;}
    poses[nombre]={ini:color.length,n:q.cuadros.length,...(q.bucle?{fps:q.fps,bucle:true}:{ms:q.ms}),
      ...(q.mueve?{mueve:q.mueve}:{}),...(q.impacto!=null?{carga:q.carga,impacto:q.impacto}:{})};
    for(const f of q.cuadros){
      g.userData.pose(clip,Math.min(f,.9999));preparar(g);g.updateMatrixWorld(true);
      color.push(foto(0));normal.push(foto(1));caras.push(mirada(q.ojos));
    }
  }
  if(!color.length||faltan.includes('idle'))throw Error(pj+' no tiene las animaciones del guion: necesita su propia cabina');
  const viva=v=>d=>{for(let i=0;i<d.length;i+=4){const m=d[i]*.3+d[i+1]*.59+d[i+2]*.11;for(let q=0;q<3;q++)d[i+q]=Math.max(0,Math.min(255,m+(d[i+q]-m)*v));}};
  color.forEach(viva(G.viveza));
  const cerca=paleta(color,G.colores),memo=new Map(),borde=hex(G.contorno);
  const cols=8,filas=Math.ceil(color.length/cols),hojas=[0,1].map(()=>{const h=document.createElement('canvas');h.width=cols*W;h.height=filas*H;return h;});
  let cortado=0;
  color.forEach((d,k)=>{
    const n=normal[k],a=new ImageData(W,H),b=new ImageData(W,H),lleno=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=(y*W+x)*4;
      if(lleno(x,y)){
        const q=d[i]<<16|d[i+1]<<8|d[i+2];
        if(!memo.has(q))memo.set(q,cerca([d[i],d[i+1],d[i+2]]));
        a.data.set([...memo.get(q),255],i);
        // Normales en 16 pasos: menos ruido y un archivo más chico.
        b.data.set([n[i],n[i+1],n[i+2]].map(v=>Math.max(1,Math.round(v/17)*17)).concat(255),i);
        if(!x||!y||x===W-1||y===H-1)cortado++;
      }else if(lleno(x-1,y)||lleno(x+1,y)||lleno(x,y-1)||lleno(x,y+1)){
        a.data.set([...borde,255],i);b.data.set([0,0,0,255],i); // 0,0,0 = contorno, no recibe luz
      }
    }
    const punto=(x,y,c)=>{const i=(y*W+x)*4;if(x<0||y<0||x>=W||y>=H||!a.data[i+3])return;a.data.set([...c,255],i);b.data.set([0,0,0,255],i);};
    for(const {x,y} of caras[k]?.ven||[]){
      if(!lleno(x-2,y)||!lleno(x+2,y))continue; // el ojo que queda en el filo de la silueta no se pinta
      if(caras[k].tipo==='abiertos'){for(let j=-1;j<3;j++)for(let i=-1;i<2;i++)punto(x+i,y+j,borde);punto(x-1,y-1,[255,250,255]);punto(x,y-1,[255,250,255]);punto(x-1,y,[255,250,255]);punto(x+1,y+2,[120,110,190]);}
      else{const f=caras[k].tipo==='felices';punto(x-1,y+(f?1:0),borde);punto(x,y+(f?0:1),borde);punto(x+1,y+(f?0:1),borde);punto(x+2,y+(f?1:0),borde);}
    }
    const x=k%cols*W,y=Math.floor(k/cols)*H;
    hojas[0].getContext('2d').putImageData(a,x,y);hojas[1].getContext('2d').putImageData(b,x,y);
  });
  sc.remove(g);
  return {ficha:{pj,w:W,h:H,px,py,alto:G.alto,cols,poses},color:hojas[0].toDataURL(),normal:hojas[1].toDataURL(),faltan,cortado};
};
})();
