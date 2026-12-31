// Guías de sobremesa y del plano. Una sola búsqueda de huecos al abrir
// el plano. En 3D solo se actualiza la orientación de las piezas visibles.
(()=>{
'use strict';
const G=K.games,oro='#ffcf60',noche='#181432',rojo='#ba233b',marfil='#fff2ce';
const estaciones=(s,k)=>G.FZ_BOARDS[s.bi].id==='katsuoji'?G.FZ_POSTAL.estacion(k,s):-1;
function sitios(s){
  const lista=[];
  for(let k=0;k<s.nodes.length;k++){
    const n=estaciones(s,k);
    if(n>=0||k===s.shrineAt&&!G.FZ_POSTAL.carrera(s))lista.push({k,n});
  }
  return lista;
}
function placa(g,r){
  g.fillStyle=rojo;g.fillRect(-r,-r,r*2,r*2);
  g.strokeStyle=oro;g.lineWidth=r*.09;g.strokeRect(-r*.89,-r*.89,r*1.78,r*1.78);
  // Puerta, dos postes y sol.
  g.fillStyle=marfil;
  for(const lado of [-1,1])g.fillRect(lado*r*.38-r*.08,-r*.39,r*.16,r*1.03);
  g.fillRect(-r*.7,-r*.52,r*1.4,r*.2);
  g.fillRect(-r*.62,-r*.14,r*1.24,r*.12);
  disco(g,0,r*.36,r*.17,oro);
}
function disco(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}
function templo(T){
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const g=cv.getContext('2d');g.translate(64,64);placa(g,64);
  const map=new T.CanvasTexture(cv);
  if(T.SRGBColorSpace)map.colorSpace=T.SRGBColorSpace;
  const base=new T.Group();
  const marco=new T.Mesh(new T.BoxGeometry(1.24,1.24,.35),new T.MeshStandardMaterial({color:0xe29536,roughness:.48}));
  const geo=new T.PlaneGeometry(1.13,1.13),mat=new T.MeshBasicMaterial({map});
  for(const d of [-1,1]){
    const placa=new T.Mesh(geo,mat);placa.position.z=d*.181;placa.rotation.y=d<0?Math.PI:0;
    marco.add(placa);
  }
  marco.position.y=.74;base.add(marco);
  return base;
}
function montar(s){
  const {st}=s,T=window.THREE;
  if(!T||!s.board||s.test||st.balizasTV)return;
  const modelo=sitios(s),grupo=new T.Group();
  const punto=new T.Vector3(),q=new T.Vector3(),jugadores=s.pl.map(()=>new T.Vector3());
  const flecha=new T.ConeGeometry(.21,.44,8),sol=new T.MeshBasicMaterial({color:0xffdc74});
  const verde=new T.MeshBasicMaterial({color:0x65fed4});
  let laca;
  sol.transparent=verde.transparent=true;
  sol.depthTest=verde.depthTest=sol.depthWrite=verde.depthWrite=false;
  const componer=({k,n})=>{
    const base=new T.Group(),cara=new T.Group(),p=s.pts[k];
    // El daruma de la prueba de pintura ya trae la textura y las dos pupilas.
    // La señal ocupa una fracción de pantalla. Compartir la textura de
    // adorno de 1024 px sin reducir la silueta ni las pupilas de 320 px.
    const m=n>=0?G.FZ_DARUMA3D({s:.60,lite:true,eyes:2}):templo(T);
    if(n>=0){
      m.scale.setScalar(.64/.60);
      const interior=m.children[0],sombra=interior.children[interior.children.length-1];
      if(sombra?.geometry?.type==='CircleGeometry'){
        interior.remove(sombra);sombra.geometry.dispose();sombra.material.dispose();
      }
      m.userData.body.castShadow=false;
      // El cuerpo de adorno comparte la laca con los darumas del paisaje.
      // Clonar una vez la laca de la señal para que no cambie la del bosque.
      const cuerpo=m.userData.body;
      cuerpo.material=laca??(laca=cuerpo.material.clone());
      for(const mesh of [cuerpo,...m.userData.eye]){
        mesh.material.transparent=true;mesh.material.depthTest=false;mesh.material.depthWrite=false;
        mesh.renderOrder=mesh===cuerpo?81:82;
      }
    }
    const punta=new T.Mesh(flecha,sol);punta.rotation.z=Math.PI;punta.renderOrder=80;
    base.add(punta);base.add(cara);cara.add(m);grupo.add(base);
    // Despejar las dos direcciones del camino incluso junto a un cruce.
    let mejor=-Infinity,dx=0,dz=0;
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,x=Math.cos(a)*1.68,z=Math.sin(a)*1.68;
      let espacio=6;
      for(const [u,b] of s.pts.entries()){
        if(k!==u)espacio=Math.min(espacio,Math.hypot(p.x+x-b.x,p.z+z-b.z));
        if(s.nodes[k].nx.includes(u)||s.nodes[u].nx.includes(k))espacio=Math.min(espacio,Math.hypot(x-(b.x-p.x)*.4,z-(b.z-p.z)*.4)*1.6);
      }
      const val=espacio+.004*(p.x*x+p.z*z);
      if(val>mejor){mejor=val;dx=x;dz=z}
    }
    base.position.set(p.x+dx,p.y+1.2,p.z+dz);
    return {k,n,base,cara,m,punta};
  };
  const piezas=modelo.map(componer);
  s.board.add(grupo);
  const lateral=new T.Vector3(),monje=new T.Vector3();
  const cam=st.cam,quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kFzCam==='0';
  st.balizasTV=t=>{
    grupo.visible=st.s===s.board&&!st.planoTV&&!st.render2&&!G.FZ_CURM&&!st.dead;
    if(!grupo.visible)return;
    cam.updateMatrixWorld();
    lateral.set(1,0,0).applyQuaternion(cam.quaternion);
    const mk=s.monk;
    if(mk?.visible)monje.copy(mk.position).setY(mk.position.y+1.5).project(cam);
    else monje.set(3,3,3);
    for(let i=0;i<s.pl.length;i++){
      const o=s.pl[i].obj;
      if(o?.visible&&o.parent===s.board)jugadores[i].copy(o.position).setY(o.position.y+1.45).project(cam);
      else jugadores[i].set(3,3,3);
    }
    for(const a of piezas){
      const {k,n,base,cara,m,punta}=a,p=s.pts[k];
      const altura=s.tiles?.[k]?.g.position.y??p.y;
      if(n<0){
        // En la vista cenital la vertical no separa las dos siluetas.
        punto.copy(p).project(cam);
        if(!a.lado)a.lado=monje.x>punto.x?-1:1;
        base.position.copy(p).addScaledVector(lateral,2.05*a.lado);
      }
      base.position.y=altura+1.28;
      punto.copy(base.position).project(cam);
      if(punto.z>1||punto.z< -1||Math.abs(punto.x)>1.2||Math.abs(punto.y)>1.25){base.visible=false;continue}
      base.visible=true;
      let libre=0;
      for(let j=0;j<3;j++){
        q.copy(base.position);q.y+=.8+libre;q.project(cam);
        let tapa=n<0&&Math.abs(q.x-monje.x)<.13&&Math.abs(q.y-monje.y)<.29;
        for(const v of jugadores)if(v.z<=1&&Math.abs(v.x-q.x)<.19&&Math.abs(v.y-q.y)<.33)tapa=true;
        if(!tapa)break;
        libre+=.85;
      }
      const ya=n>=0&&!G.FZ_POSTAL.falta(s,s.cur,n);
      punta.material=ya?verde:sol;
      const f=quieto?0:t;
      // Reservar aire para la parte superior del emblema en tomas cercanas.
      const distancia=cam.position.distanceTo(p);
      const techo=(.62-punto.y)*distancia*Math.tan(cam.fov*Math.PI/360);
      const alto=Math.min(Math.max(.73,techo+1.05),libre+1.28+.095*Math.sin(f*2.6+k))+altura;
      a.y=a.y==null?alto:a.y+(alto-a.y)*(alto>a.y ? .34 : .09);
      base.position.y=a.y;
      const escala=Math.max(.62,Math.min(1.35,distancia*.092));
      base.scale.setScalar(escala*(ya ? .78 : 1));
      // Si se ve el emblema pero el borde del camino está detrás de un
      // árbol, la punta sigue mirando la casilla y no la vertical del mundo.
      punto.copy(base.position).project(cam);
      punta.quaternion.copy(cam.quaternion);
      q.copy(p).project(cam);
      punta.rotateZ(Math.PI+Math.atan2((q.x-punto.x)*cam.aspect,punto.y-q.y));
      cara.quaternion.copy(cam.quaternion);
      m.rotation.y=n<0?f*1.12:.35*Math.sin(f*1.47+k);
      punta.position.y=-.24;
    }
  };
}
function colocar(centro,r,cajas,limites,radio){
  const {x,y}=centro;
  let opt=null,mejor=Infinity;
  for(let k=0;k<8;k++){
    const d=radio+r+9+k*11;
    for(let j=0;j<20;j++){
      const th=Math.PI*(j/10-.5),u=x+d*Math.cos(th),v=y+d*Math.sin(th);
      if(u-r<limites.x||v-r<limites.y||u+r>limites.x2||v+r>limites.y2)continue;
      let coste=k*10+3*Math.sin(th);
      for(const c of cajas){
        const dx=Math.max(0,Math.abs(u-c.x)-(c.w||0)),dy=Math.max(0,Math.abs(v-c.y)-(c.h||0));
        const z=r+c.r+3;
        if(dx*dx+dy*dy<z*z)coste+=300+(z-Math.sqrt(dx*dx+dy*dy))*50;
        if(c===centro)continue;
        const f=Math.min(1,Math.max(0,((c.x-x)*(u-x)+(c.y-y)*(v-y))/(d*d)));
        const ax=x+f*(u-x)-c.x,ay=y+f*(v-y)-c.y;
        if(ax*ax+ay*ay<(c.r+3)**2)coste+=95;
        if(coste>mejor)break;
      }
      if(coste<mejor){mejor=coste;opt={x:u,y:v,r,th,d}}
    }
    if(mejor<90)break;
  }
  return opt;
}
function icono(g,t,r,c){
  g.save();g.scale(r/16,r/16);
  if(t==='shrine')placa(g,11);
  else if(t==='shop'){
    g.fillStyle=marfil;g.fillRect(-10,-3,20,13);
    g.fillStyle=noche;g.fillRect(-4,1,8,10);
    for(let k=-2;k<=2;k++){g.fillStyle=k%2?'#ffd366':'#ef3947';g.fillRect(k*5-2.5,-9,5,8);disco(g,k*5,-2,2.5,g.fillStyle)}
  }else if(t==='prz'||t==='item'){
    g.fillStyle='#fd6674';g.fillRect(-9,-5,18,15);g.fillRect(-11,-8,22,6);
    g.fillStyle=oro;g.fillRect(-2,-11,4,21);g.fillRect(-10,-3,20,2);
  }else if(t==='fox'){
    g.fillStyle='#ff8648';g.beginPath();g.moveTo(-11,-11);g.lineTo(0,-5);g.lineTo(11,-11);g.lineTo(9,5);g.lineTo(0,11);g.lineTo(-9,5);g.fill();
    for(const l of [-1,1])disco(g,5*l,0,2,noche);disco(g,0,6,2,noche);
  }else if(t==='senbei'){disco(g,0,0,10,oro);g.fillStyle='#473446';g.fillRect(-4,2,8,8)}
  else{
    g.beginPath();
    for(let k=0;k<10;k++){
      const a=Math.PI*k/5,r=k%2?6:12;
      g.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
    }
    g.closePath();g.fillStyle=c;g.fill();
  }
  g.restore();
}
function plano(s,i,ov,puntos,radio,etiquetas,margen,cab,pie){
  ov.querySelector('.kt-pines')?.remove();
  const W=ov.clientWidth,H=ov.clientHeight;
  const capa=document.createElement('div'),cv=document.createElement('canvas');
  capa.className='kt-pines';cv.width=W;cv.height=H;capa.appendChild(cv);ov.appendChild(capa);
  const g=cv.getContext('2d'),a=G._fzCOLS||['#f14260','#3e8efa','#efa823','#30b77e'];
  const marco={x:margen+5,y:5+(margen?0:cab.offsetHeight),x2:W-margen-5,y2:H-5-(margen?0:pie.offsetHeight)};
  const cajas=puntos.map(p=>({...p,r:radio+3}));
  for(const e of etiquetas)cajas.push({...e,h:14,r:0});
  const datos=[];
  function pin(k,r,color,contenido,prioridad=true){
    const c=cajas[k];if(!c)return;
    const q=colocar(c,r,cajas,marco,radio);
    if(!q||!prioridad&&q.d>radio+r+48)return;
    cajas.push(q);
    datos.push({q,c,color,contenido});
  }
  const objetivos=sitios(s);
  for(const j of [i,...s.pl.map((_,j)=>j).filter(j=>j!==i)]){
    const p=s.pl[j],k=p.pos;
    if(G.FZ_SORA?.activo(s,j)||G.FZ_MIYAJIMA?.activo?.(s,j))continue;
    pin(k,j===i?29:22,a[j],{jugador:j,p});
  }
  for(const {k,n} of objetivos){
    const ya=n>=0&&!G.FZ_POSTAL.falta(s,i,n);
    pin(k,n>=0?16:19,ya?'#71f1ba':oro,{n,ya,t:'shrine'});
  }
  for(const [k,n] of s.nodes.entries()){
    if(['shop','bev','prz','senbei','item','fox','mec'].includes(n.k)&&!objetivos.some(o=>o.k===k)){
      pin(k,13,n.k==='mec'?'#bc9bff':marfil,{t:n.k},false);
    }
  }
  for(const {q,c,color} of datos){
    const {x,y,r,th,d}=q;
    g.save();g.translate(c.x,c.y);g.rotate(th);
    g.beginPath();g.moveTo(radio+1,0);g.lineTo(d-r*.6,r*.49);g.lineTo(d-r*.6,-r*.49);g.closePath();
    g.lineWidth=4;g.strokeStyle=noche;g.stroke();g.fillStyle=color;g.fill();g.restore();
    disco(g,x,y,r+2,noche);disco(g,x,y,r,color);disco(g,x,y,r-3,noche);
  }
  for(const {q,color,contenido:b} of datos){
    const {x,y,r}=q;
    g.save();g.translate(x,y);
    if(b.p){
      const img=document.createElement('img'),d=(r-4)*2;
      img.className='kt-retrato';img.alt=b.p.name;
      img.style.cssText='left:'+Math.round(x-d/2)+'px;top:'+Math.round(y-d/2)+'px;width:'+d+'px;height:'+d+'px;background:'+color;
      img.src=(b.p.c?.pj&&G.FZ_SEL?.bust?.(b.p.c.pj))||G._fzImg?.(b.p.c)||'';
      capa.appendChild(img);
      if(b.jugador===i){disco(g,0,-r,7,noche);disco(g,0,-r,5,oro)}
    }else if(b.n>=0){
      disco(g,0,0,12,b.ya?'#14554f':rojo);
      g.fillStyle=b.ya?color:marfil;g.font='900 17px system-ui';g.textAlign='center';
      g.fillText(String(b.n+1),0,6);
      if(b.ya){g.lineWidth=3;g.strokeStyle=color;g.beginPath();g.moveTo(6,9);g.lineTo(10,13);g.lineTo(17,4);g.stroke()}
    }else icono(g,b.t,r-2,color);
    g.restore();
  }
}
G.FZ_BALIZAS={montar,plano,sitios};
})();
