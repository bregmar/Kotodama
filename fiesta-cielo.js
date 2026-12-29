// Un turno sobre el Fuji. La escena se presta el modelo del jugador y la
// cámara del tablero. El dado conserva sus controles, sus caras y su física.
(()=>{
'use strict';
const G=K.games,{sin,cos,PI}=Math;
const calma=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||localStorage.kCine==='0'||localStorage.kFzCam==='0';
const mezcla=(x,y,k)=>x+(y-x)*k;
const poner=(padre,m,x=0,y=0,z=0)=>{padre.add(m);m.position.set(x,y,z);return m;};
const celeste=0x35bdea,oro=0xffbf35,tinta=0x20245b,marfil=0xfff1bb,cereza=0xe93057;
const B=()=>G.FZ_FX2.B();
const grupo=(p,...args)=>poner(p,new THREE.Group(),...args);
const lote=(p,b,luz=false)=>poner(p,b.mesh({cast:false,mat:luz?new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}):null}));
const suave=k=>k*k*(3-2*k);
const estaciones=new WeakMap();
function nube(b,x,y,z,k=1){
  b.add('sph',x,y-.29*k,z,3.23*k,.84*k,1.66*k,0xc1bcf6);
  for(let j=-2;j<=2;j++){
    const h=(1.4-.32*Math.abs(j)+.17*sin(3.6*j+x))*k;
    b.add('sph',x+j*.46*k,y,z+.081*k*cos(j),1.2*k,h,1.33*k,0xffe7da)
     .add('sph',x+j*.46*k,y+.118*k,z+.13*k,1.12*k,h*.83,1.23*k,0xfff9e9);
  }
}
function portico(b,x,y,z,k){
  for(const d of [-1,1]){
    const px=x+1.59*d*k;
    b.add('cyl12',px,y+1.71*k,z,.25*k,3.45*k,.25*k,0xd42d3e)
     .add('cyl12',px,y+.44*k,z,.32*k,.88*k,.32*k,tinta)
     .add('cyl12',px,y+.88*k,z,.33*k,.097*k,.33*k,oro)
     .add('box',x+2.42*d*k,y+3.77*k,z,.97*k,.21*k,.63*k,tinta,0,0,d*.24)
     .add('box',x+2.39*d*k,y+3.62*k,z,.86*k,.08*k,.65*k,oro,0,0,d*.24);
  }
  b.add('box',x,y+2.78*k,z,4.51*k,.19*k,.23*k,cereza)
   .add('box',x,y+3.37*k,z,4.31*k,.35*k,.42*k,cereza)
   .add('box',x,y+3.65*k,z,4.11*k,.22*k,.67*k,tinta)
   .add('box',x,y+3.52*k,z,4.11*k,.07*k,.69*k,oro)
   .add('box',x,y+3.07*k,z+.18*k,.48*k,.69*k,.14*k,oro)
   .add('box',x,y+3.07*k,z+.26*k,.38*k,.54*k,.04*k,tinta)
   .add('ico',x,y+3.07*k,z+.29*k,.24*k,.28*k,.05*k,marfil);
}
function portal(S,datos){
  const antes=estaciones.get(S);
  if(antes){antes(datos);return;}
  if(!datos||!S.board||!G.FZ_FX2||!S.st?.upd||!window.THREE)return;
  const raiz=grupo(S.board),puerta=grupo(raiz),b=B(),vapor=B(),avisos=[];
  const fijo=calma(),st=S.st;
  portico(b,0,0,-.73,.85);
  nube(b,-1.63,.02,-.68,.49);nube(b,1.63,.02,-.68,.49);
  lote(puerta,b);
  const arco=B();
  for(let j=0;j<36;j++){
    const a=PI*j/18;
    arco.add('ico',cos(a)*1.17,sin(a)*1.17,0,.056,j%3?.09:.23,.077,j%3?marfil:oro,0,0,a-PI/2);
  }
  const aro=lote(puerta,arco,true);aro.position.set(0,1.34,-.55);
  nube(vapor,0,0,0,.47);
  const molde=lote(raiz,vapor);molde.visible=false;
  for(const p of S.pl){const o=molde.clone();raiz.add(o);avisos.push(o);}
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));
  sprite.position.set(0,3.86,-.66);sprite.scale.set(3.6,.91,1);puerta.add(sprite);
  let t=0,dias=-1;
  function mover(_,dt){
    if(!datos||st.s!==S.board)return;
    if(!fijo)t+=Math.min(.08,dt||0);
    aro.rotation.z=t*.48;
    avisos.forEach((q,j)=>{
      const p=S.pl[j].obj;
      q.visible=!!p?.visible&&datos.viajeros[j]>=0;
      if(q.visible){q.position.copy(p.position);q.position.y+=.086+.052*sin(1.81*t+j);}
    });
  }
  function actualizar(actual){
    datos=actual;
    if(!datos){
      const j=st.upd.indexOf(mover);if(j>=0)st.upd.splice(j,1);
      raiz.removeFromParent();estaciones.delete(S);
      // Retirar las referencias incluso si se juega sin el recolector del tablero.
      const usados=new Set();
      raiz.traverse(o=>{if(o.geometry&&!o.isSprite)usados.add(o.geometry);if(o.material)usados.add(o.material);});
      sprite.material.map?.dispose();usados.forEach(m=>m.dispose());return;
    }
    puerta.visible=datos.restante>0;
    if(puerta.visible){
      puerta.position.copy(S.pts[datos.pos]);
      if(dias!==datos.restante){
        dias=datos.restante;
        sprite.material.map?.dispose();
        sprite.material.map=G.FZK.canvasTex(384,96,c=>{
          c.fillStyle='#212359';c.strokeStyle='#ffdc70';c.lineWidth=6;
          c.beginPath();if(c.roundRect)c.roundRect(6,6,372,84,34);else c.rect(6,6,372,84);c.fill();c.stroke();
          c.fillStyle='#fff0bb';c.font='900 39px system-ui';c.textAlign='center';
          c.fillText('Sora · '+dias+(dias===1?' ronda':' rondas'),192,62);
        });
      }
    }
    mover(0,0);
  }
  st.upd.push(mover);estaciones.set(S,actualizar);actualizar(datos);
}
function camino(s,casillas,T){
  const ruta=[],b=B(),luz=B(),flores=B(),cielo=B();
  const n=casillas.length-1;
  for(let j=0;j<=n;j++){
    const a=j*PI/n;
    // Herradura a dos alturas. Al no cruzarse las dos ramas se puede
    // seguir la próxima losa incluso al jugar en vertical.
    const x=(j-n/2)*2.84,z=2.08*sin(a*3.6-.92),y=.68*sin(2.14*a)+.49*sin(4.9*a);
    ruta.push(new T.Vector3(x,y,z));
    const t=casillas[j],co=t==='fichas'?celeste:t==='objeto'?0xaf54db:cereza;
    b.add('cyl12',x,y-.28,z,2.32,.38,2.32,0x383c83)
     .add('cyl12',x,y-.103,z,2.41,.094,2.41,0xf69641)
     .add('cyl12',x,y-.035,z,2.22,.06,2.22,co);
    luz.add('cyl12',x,y+.002,z,1.91,.024,1.91,marfil)
       .add('cyl12',x,y+.019,z,1.82,.027,1.82,co);
    nube(cielo,x,y-.83,z,.73+.055*cos(j));
    if(t==='fichas'){
      b.add('cyl12',x,y+.071,z,1.25,.082,1.25,oro)
       .add('cyl12',x,y+.12,z,1.057,.045,1.057,0xf39924)
       .add('box',x,y+.145,z,.39,.029,.39,marfil)
       .add('box',x,y+.16,z,.285,.028,.285,tinta);
    }else if(t==='objeto'){
      b.add('box',x,y+.091,z,.92,.16,.78,0xf94873)
       .add('box',x,y+.177,z,1.01,.054,.85,0xfa788a)
       .add('box',x,y+.21,z,1.034,.032,.14,oro)
       .add('box',x,y+.21,z,.16,.03,.88,oro);
      for(const d of [-1,1])b.add('tor',x+d*.19,y+.26,z,.47,.32,.36,marfil,0,0,d*.38);
    }else{
      for(let m=0;m<5;m++){
        const u=m*PI*.4;
        luz.add('sph',x+.37*sin(u),y+.087,z+.37*cos(u),.48,.063,.63,0xfff2cb,u);
      }
      b.add('cyl',x,y+.14,z,.32,.082,.32,oro);
      // El muelle sostiene los dos pies del torii sin invadir la senda.
      b.add('cyl12',x,y-.58,z-1.09,3.74,.42,2.35,0x45457c)
       .add('cyl12',x,y-.375,z-1.09,3.78,.075,2.38,oro)
       .add('cyl12',x,y-.317,z-1.09,3.66,.06,2.29,0xa64248);
      portico(b,x,y-.29,z-1.35,.81);
    }
    if(j){
      const p=ruta[j-1];
      for(let k=1;k<=4;k++){
        const u=k/5;
        luz.add('ico',mezcla(p.x,x,u),mezcla(p.y,y,u)-.037,mezcla(p.z,z,u),.14,.14,.14,marfil);
      }
    }
    if(j%3===0){
      const r=-7.6-.8*cos(j),w=x-1.04;
      nube(cielo,w,-2.11,r,1.73);
      for(let k=0;k<4;k++){
        const u=w+sin(k*2+j)*1.91,h=-.29+sin(j*7+k)*.528;
        flores.add('cyl',u,-1.16,r,.13,1.98,.13,0x703a58);
        for(let m=-1;m<=1;m++)flores.add('sph',u+m*.43,h-.32*Math.abs(m),r,1.42,1.33,1.58,m?0xff96b0:0xffc9ce);
      }
    }
  }
  lote(s,b);lote(s,luz,true);lote(s,cielo,true);lote(s,flores);
  return ruta;
}
// Nunca hay dos tableros pintándose en paralelo. Bajo el banco de nubes
// opaco cambiamos de escena una sola vez y soltamos el escenario de paso.
async function fundido(st,velo,quieto,cambio){
  if(!velo||st.dead)return cambio();
  const poner=(v,altura)=>{
    velo.style.opacity=v;
    if(!quieto)velo.style.setProperty('--altura',altura+'%');
  };
  if(!quieto)G.FZK.fxNoise?.(0,.69,.033,790);
  await st.tween(quieto?205:358,k=>poner(k,21*(1-k)));
  if(st.dead)return;
  poner(1,0);cambio();
  await st.tween(quieto?215:449,k=>poner(1-k,-17*k));
}
async function abrir(A,i,datos){
  const {S}=A,{board,st}=S,T=window.THREE,o=S.pl[i].obj;
  if(st.dead||st.s!==board||!o||!T||!G.FZ_HORIZONTE||!G.FZ_FX2)return;
  const {desde,total,casillas}=datos,quieto=calma(),ov=st.host.closest('#fzov');
  const guardado={
    p:st.camP.clone(),at:st.camAt.clone(),dest:st.camT.clone(),orb:st.orbOn,
    pos:o.position.clone(),rot:o.quaternion.clone(),padre:o.parent,visible:o.visible,
    anterior:st._last,mons:st.mons,dof:st.dofOff
  };
  const etiqueta=document.createElement('div'),velo=document.createElement('div');
  etiqueta.className='fs-ruta';etiqueta.hidden=true;velo.className='fs-aire';
  velo.setAttribute('aria-hidden','true');ov.append(velo,etiqueta);
  let terminado=false,tiempo=0,rumbo=desde,escena,camino3d,sora;
  const control=new T.Vector3(),meta=new T.Vector3();
  function reloj(_,dt){
    if(terminado||st.s!==escena||!sora)return;
    if(!quieto)tiempo+=Math.min(.08,dt||0);
    const t=tiempo,k=rumbo/total,fin=+(rumbo===total);
    const ref=camino3d[Math.min(total,Math.floor(rumbo))],prox=camino3d[Math.min(total,Math.ceil(rumbo))];
    control.lerpVectors(ref,prox,rumbo%1);
    sora.animar(t,k,fin);
    sora.g.position.set(control.x*.91,-.49,-1.73+control.z*.35);
    sora.r.position.set(control.x-sora.g.position.x+(st.portrait?1.20:3.31)+.35*sin(k*PI)+.24*sin(t*.75),
      control.y+.74+.08*sin(k*PI)+.13*sin(1.55*t)+.49,control.z-sora.g.position.z-4.25-.41*cos(t));
  }
  function aviso(n){
    const palabra={fichas:'Fichas',objeto:'Regalo',salida:'Puerto del cielo',goshuin:'Goshuin de las nubes'};
    etiqueta.innerHTML='<b>Sora</b> · '+n+' / '+total+'<small>'+palabra[casillas[n]]+'</small>';
  }
  function fijar(pos,at){
    st.camAt.copy(at);st.camP.copy(pos);st.camT.copy(pos);
    st._la?.copy(at);st._cp?.copy(pos);st._lift=0;
  }
  function volver(){
    if(terminado)return;
    terminado=true;
    const j=st.upd.indexOf(reloj);if(j!==-1)st.upd.splice(j,1);
    if(st.finCielo===fin)delete st.finCielo;
    ov.classList.remove('fz-sobre-fuji');etiqueta.remove();
    if(!st.dead){
      if(o.parent===escena){
        guardado.padre?.add(o);o.position.copy(guardado.pos);o.quaternion.copy(guardado.rot);
        o.visible=guardado.visible;
      }
      if(escena===st.s){
        st.setScene(board);st.mons=guardado.mons;st.orbOn=guardado.orb;
        st._last=guardado.anterior;st.dofOff=guardado.dof;
        fijar(guardado.p,guardado.at);st.camT.copy(guardado.dest);
      }
    }
  }
  function fin(){volver();velo.remove();}
  async function cerrar(){
    try{
      if(!terminado&&st.s===escena&&!st.dead){
        etiqueta.hidden=true;
        await fundido(st,velo,quieto,volver);
      }
    }finally{fin();}
  }
  st.finCielo=fin;
  function posicion(p){
    o.position.copy(p);o.position.y+=.155;
  }
  // Interpolar el centro sobre las losas, nunca sobre el salto. La cámara
  // traza una sola curva aunque el personaje dé seis brincos seguidos.
  function encuadre(p){
    meta.copy(p);meta.y+=1.68;meta.x+=st.portrait?.31:1.09;
    st.look(meta,st.portrait?9.14:10.42,st.portrait?3.05:4.01);
  }
  async function premio(texto,linea){
    if(terminado)return;
    etiqueta.hidden=false;
    const titulo=document.createElement('b'),pie=document.createElement('small');
    titulo.textContent=texto;pie.textContent=linea;
    etiqueta.replaceChildren(titulo,pie);
    await A.sleep(1840);
  }
  async function caminar(inicio,hasta,num){
    if(terminado||st.s!==escena)return;
    aviso(inicio);etiqueta.hidden=false;
    const pasos=hasta-inicio;
    if(pasos<=0)return;
    const actor=o.rotation.y;
    const mirar=st.camAt.clone(),ojo=st.camP.clone(),punto=new T.Vector3();
    let previo=0;
    const partir=()=>st.tween(quieto?pasos*228:pasos*368+338,k=>{
      if(terminado||st.s!==escena)return;
      const f=Math.max(0,Math.min(1,(k-.062)/.89));
      const a=Math.min(pasos-1,Math.floor(f*pasos)),u=f*pasos-a;
      const p=camino3d[inicio+a],q=camino3d[inicio+a+1];
      rumbo=inicio+a+suave(u);
      punto.lerpVectors(p,q,suave(u));posicion(punto);
      if(!quieto)o.position.y+=.66*4*u*(1-u);
      const ang=Math.atan2(q.x-p.x,q.z-p.z),v=suave(Math.min(1,k*7)),w=suave(Math.max(0,k*7-6));
      const ant=a?Math.atan2(p.x-camino3d[inicio+a-1].x,p.z-camino3d[inicio+a-1].z):ang;
      o.rotation.y=mezcla(mezcla(actor,mezcla(ant,ang,suave(Math.min(1,3.4*u))),v),0,w);
      const avance=pasos*suave(k)*.34+pasos*k*.66,m=Math.min(pasos-1,Math.floor(avance));
      punto.lerpVectors(camino3d[inicio+m],camino3d[inicio+m+1],avance-m);
      encuadre(punto);
      const l=suave(Math.min(1,4*k));st.camAt.lerp(mirar,1-l);st.camT.lerp(ojo,1-l);
      fijar(st.camT,st.camAt);
      const aterriza=Math.floor(f*pasos+.000001);
      if(aterriza>previo){
        previo=aterriza;aviso(inicio+previo);
        if(previo<pasos)num?.userData.set(pasos-previo);
        else if(num)num.visible=false;
        G.FZK.tone?.(464+(inicio+previo)*23,0,.13,'sine',.036,741+(inicio+previo)*23);
      }
    },k=>k);
    await partir();
    if(terminado||st.s!==escena)return;
    posicion(camino3d[hasta]);rumbo=hasta;
    o.userData.saludo?.(true);
    if(!quieto&&!st.ahorro)st.burst(o.position.clone().add(new T.Vector3(0,1,0)),['#ffdf62','#fffde9','#ff9ea2'],hasta===total?26:12,{size:.31,life:914,spd:2.25,g:2.06});
  }
  try{
    await fundido(st,velo,quieto,()=>{
      if(st.dead||terminado)return;
      escena=st.newScene('#444da4','#ffafbd','#ffe593',false);
      st.orbOn=false;st.setScene(escena);st.dofOff=true;
      escena.fog=new T.Fog(0xffd8ce,18,58);
      camino3d=camino(escena,casillas,T);
      sora=G.FZ_HORIZONTE.ballena({grupo,lote,s:escena,T},true);
      escena.add(o);o.visible=true;o.rotation.set(0,0,0);posicion(camino3d[desde]);
      st.upd.push(reloj);reloj(0,0);
      encuadre(o.position);fijar(st.camT,st.camAt);
      aviso(desde);etiqueta.hidden=false;ov.classList.add('fz-sobre-fuji');
    });
    if(st.dead||terminado)return;
    return {caminar,cerrar,premio};
  }catch(e){fin();throw e;}
}
G.FZ_CIELO={abrir,portal};
})();
