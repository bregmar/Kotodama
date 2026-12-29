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
// La seda de cada nube es una superficie continua. Los mismos vértices
// dibujan la sombra del borde, la cresta cálida y los rizos de la copa.
function relieve(filas,columnas,muestra){
  const xyz=[],rgb=[],ind=[],c=new THREE.Color();
  for(let i=0;i<=filas;i++)for(let j=0;j<=columnas;j++){
    xyz.push(...muestra(i,j,c));rgb.push(c.r,c.g,c.b);
    if(!i||!j)continue;
    const a=i*(columnas+1)+j,b=a-columnas-1;
    ind.push(b-1,a-1,a,b-1,a,b);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  g.setIndex(ind);
  return g;
}
function nube(b,x,y,z,k=1){
  const perfil=[[0,-.67,0x8d80c5],[.67,-.58,0xafa1df],[.91,-.34,0xd3b6ed],
    [.997,-.1,0xffc0bd],[1,0,0xffe0be],[.943,.17,0xfff6d9],
    [.76,.25,0xfff3df],[.54,.35,0xffdac6],[.39,.46,0xfff0d9],[0,.52,0xfff9ed]];
  const g=relieve(perfil.length-1,38,(i,j,c)=>{
    const [r,h,col]=perfil[i],a=j*PI/19;
    const surco=sin(5*a+x)+.57*sin(8*a+z)+.34*sin(11*a);
    const l=r*(1+surco*.047),p=i>3?.073:.044;
    c.set(col).multiplyScalar(1+surco*.052-.095*cos(a));
    return [l*cos(a)*1.87+.24*h,h+p*surco*r,l*sin(a)*1.28];
  });
  b.addG(g,x,y,z,0,null,k);
}
// Lejos del camino, un solo mar ondulado. Los colores están horneados
// en la malla indexada y el movimiento es de toda la capa, sin filtros.
function marNubes(cielo,ahorro){
  const raiz=grupo(cielo),m=ahorro?48:74,n=ahorro?78:112;
  const matices=[0x7765b8,0xb792d7,0xeeafcf,0xffd2b3,0xfff2ce,0xfffcf7].map(v=>new THREE.Color(v));
  function altura(x,z){
    const a=.7*sin(.43*x+.21*z)+.64*cos(.81*z-.21*x)+.31*sin(1.03*x+.48*z);
    const b=.31*sin(1.9*x+.73*z)+.22*cos(2*z-.36*x);
    return a+b+.071*sin(3.49*z+2.1*x);
  }
  const g=relieve(m,n,(i,j,c)=>{
    const x=68*j/n-34,z=46*i/m-34,h=altura(x,z),pendiente=altura(x+.38,z-.33)-h;
    const u=Math.min(4.999,Math.max(0,2.37+h*1.43+pendiente*.83)),l=Math.floor(u);
    c.copy(matices[l]).lerp(matices[l+1],u-l);
    return [x,-5.2+h-.07*Math.min(z,0),z];
  });
  const mar=poner(raiz,new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
  mar.name='Mar de nubes';
  return raiz;
}
// Cinco pétalos, con muesca en la punta. Se usan como emblema del puerto,
// en los racimos y en la corriente que acompaña a Sora.
function flor(){
  const pos=[];
  for(let k=0;k<5;k++){
    const a=k*PI*.4;
    const puntos=[[-.17,.26],[-.39,.64],[-.27,.98],[0,.87],[.27,.98],[.39,.64],[.17,.26]];
    const girar=([x,y])=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),-.09*(y-.56)**2];
    for(let j=0;j<puntos.length-1;j++)pos.push(0,0,-.064,...girar(puntos[j+1]),...girar(puntos[j]));
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  return g;
}
function cerezo(b,flor,x,y,z,k,semilla,ahorro){
  const p=(a,h,l=0)=>[x+a*k,y+h*k,z+l*k];
  const ramita=(a,b1,r)=>b.seg(a,b1,r*k,0,0x592e55);
  ramita(p(0,-.41),p(-.24,.91),.154);
  ramita(p(-.24,.91),p(.28,1.68),.107);
  const paleta=[0xb73673,0xec4e7b,0xf47895,0xffb1ba,0xffd2cd,0xffeed6];
  for(let j=0;j<6;j++){
    const lado=j%2?-1:1,r=1.65-.35*(j>>1),
      h=.92+(j>>1)*.51+.23*(j%2),l=.45*sin(semilla+j*9);
    const n=p(lado*r,h+.39,l);
    ramita(p(j>2?.19:-.21,j>2?1.5:.85),p(lado*r*.72,h,l),.07);
    ramita(p(lado*r*.72,h,l),n,.045);
    const racimo=relieve(5,17,(a,i,c)=>{
      const t=i*PI*2/17,r=sin(PI*a/5)*(1+.16*cos(t*5+j)+.093*sin(t*8+semilla));
      c.set(paleta[a]).multiplyScalar(.91+.13*cos(5*t+j));
      return [r*cos(t)*.99,a*.19-.38+.09*r*sin(t*3),r*sin(t)*.81];
    });
    b.addG(racimo,...n,0,null,k);
    for(let m=0;m<(ahorro?3:6);m++){
      const a=m*2.4+j,brote=.13+.14*(1+sin(a*7))*.5;
      b.add(flor,n[0]+.74*cos(a)*k,n[1]+(.15+.27*sin(a))*k,n[2]+.67*k,
        brote*k,brote*k,brote*k,paleta[3+(m+j)%3],.24*sin(a),-.32,a);
    }
  }
}
function santuario(b,x,y,z,pisos){
  b.add('box',x,y-.11,z,3.16,.31,2.9,tinta);
  for(let j=0;j<pisos;j++){
    const w=2.54-j*.32,h=y+j*1.19;
    b.add('box',x,h+.54,z,w,.99,w*.9,0xffdc9d);
    for(let m=-2;m<=2;m++){
      for(const d of [-1,1])b.add('box',x+d*w*.5,h+.54,z+m*w*.224,.108,1,.092,0xb82c49);
      b.add('box',x+m*w/4,h+.54,z+w*.46,.105,1,.14,0xc33049)
       .add('box',x+m*w/4,h+.26,z+w*.565,.07,.52,.071,0xdf2540);
    }
    b.add('box',x,h+.23,z+w*.563,w+.25,.09,.1,0xe23353)
     .add('box',x,h+.5,z+w*.563,w+.25,.065,.1,oro)
     .add('box',x,h+.91,z,w+.25,.18,w,0xa71c43);
    G.FZ_FX2.roof(b,x,h+.97,z,w+1.42,w+1.42,.61,
      {col:0x2d4268,trim:0x50809a,soffit:0x8d2745,lift:.32,tile:.29,t1:j===pisos-1?1:.57});
  }
  const h=y+pisos*1.19+.39;
  b.add('cone',x,h+.57,z,.151,1.23,.151,oro);
  for(let i=0;i<6;i++)b.add('cyl12',x,h+.19+i*.12,z,.43-i*.052,.06,.43-i*.052,oro);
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
function camino(s,casillas,T,ahorro){
  const sakura=flor();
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
    nube(cielo,x,y-.703,z,.81+.055*cos(j));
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
      luz.add(sakura,x,y+.082,z,.78,.78,1,marfil,0,-PI/2);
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
      const r=-8.3-.8*cos(j),w=x-1.32;
      nube(cielo,w,-2.06,r,1.98);
      const casa=j===6||j===12;
      if(casa)santuario(b,w,-1.24,r,j===12?3:1);
      for(const d of [-1,1]){
        cerezo(flores,sakura,w+d*(casa?2.77:1.43),-1.32,r+(casa?-.28:1.14*sin(j+d)),
          (casa?.56:.84)+d*.12,j+d,ahorro);
      }
    }
  }
  lote(s,b);lote(s,luz,true);lote(s,cielo,true);lote(s,flores,true);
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
// Una misma malla ligera para los pliegues de cada ala. La grulla despega
// con el regalo sólo si el viajero eligió enviarlo, sin detener su turno.
function viento(s,ligero){
  const T=THREE,v=grupo(s),alas=[],tronco=B(),postal=grupo(v);
  const pliegues=(puntos,paleta)=>{
    const g=new T.BufferGeometry(),rgb=[],c=new T.Color();
    for(const col of paleta)for(let j=0;j<3;j++)rgb.push(...c.set(col).toArray());
    g.setAttribute('position',new T.Float32BufferAttribute(puntos.flat(),3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    return g;
  };
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const a=[-.54,0,0],b=[.5,0,0],pecho=[.28,-.24,0],pico=[.73,.63,0];
  const cuerpo=pliegues([a,b,pecho,a,[-.88,.43,0],b,b,pecho,pico,pico,[.69,.51,0],[.93,.46,0]],
    [0xff6162,0xffc245,0xfffaf4,0xd22e53]);
  v.add(new T.Mesh(cuerpo,mat));
  const ala=pliegues([a,b,[.22,.38,.69],a,[.22,.38,.69],[-.57,.65,1.12],a,[-.57,.65,1.12],[-.4,.15,.41]],
    [0xfed68d,0xfff9ed,0xff829a]);
  for(const d of [-1,1]){
    const q=poner(v,new T.Mesh(ala,mat));
    q.scale.z=d;alas.push(q);
  }
  tronco.add('box',0,-.35,0,.41,.29,.28,0xd52d56)
    .add('box',0,-.34,0,.075,.34,.3,oro)
    .add('box',0,-.3,0,.43,.07,.29,marfil);
  lote(postal,tronco,true);
  const petalos=B(),forma=flor();
  for(let j=0;j<(ligero?27:68);j++){
    const a=j*2.399,k=.041+.037*(j%4);
    petalos.add(forma,sin(a)*8,2.78*sin(a*3.71),-3.5+2.94*cos(a),
      k,k,k,[0xff8994,0xffefc0,0xffbebe][j%3],.4*sin(j),-.6,a);
  }
  const flores=lote(s,petalos,true);
  flores.material.side=T.DoubleSide;
  v.name='Correo de Sora';
  let partida=null;
  return {
    enviar(t){partida=t;},
    animar(t,p,k,calma){
      const env=partida==null?0:Math.min(1,(t-partida)/1.53);
      const arriba=partida!=null;
      v.visible=arriba&&env<1;
      if(v.visible){
        const m=calma?.38:suave(env);
        v.position.set(p.x+.83+2.87*m,p.y+1.05+2.39*m+.28*sin(m*PI),p.z-.42-m*3);
        v.scale.setScalar(.76*(calma?1:1-suave(Math.max(0,env*4-3))));
        v.rotation.set(.12,-.45+.57*m,.32);
        alas[0].rotation.x=.56*sin(t*11);
        alas[1].rotation.x=-alas[0].rotation.x;
      }
      flores.position.set(p.x+1.31*sin(.81*t),p.y+1.42+.38*sin(.73*t),p.z);
      flores.rotation.z=.11*sin(.62*t);
      flores.scale.setScalar(.58+.42*sin(PI*k)+.51*k);
    }
  };
}
async function abrir(A,i,datos){
  const {S}=A,{board,st}=S,T=window.THREE,o=S.pl[i].obj;
  if(localStorage.kFzRutaCielo==='0'||st.dead||st.s!==board||!o||!T||!G.FZ_HORIZONTE||!G.FZ_FX2)return;
  const {desde,total,casillas}=datos,quieto=calma(),ligero=!!(st.ahorro||st.rescate||quieto),ov=st.host.closest('#fzov');
  const guardado={
    p:st.camP.clone(),at:st.camAt.clone(),dest:st.camT.clone(),orb:st.orbOn,
    pos:o.position.clone(),rot:o.quaternion.clone(),padre:o.parent,visible:o.visible,
    anterior:st._last,mons:st.mons,dof:st.dofOff
  };
  const etiqueta=document.createElement('div'),velo=document.createElement('div');
  etiqueta.className='fs-ruta';etiqueta.hidden=true;velo.className='fs-aire';
  velo.setAttribute('aria-hidden','true');ov.append(velo,etiqueta);
  let terminado=false,tiempo=0,rumbo=desde,escena,camino3d,sora,correo;
  const control=new T.Vector3(),meta=new T.Vector3();
  function reloj(_,dt){
    if(terminado||st.s!==escena||!sora)return;
    if(!quieto)tiempo+=Math.min(.08,dt||0);
    const t=tiempo,k=rumbo/total,fin=+(rumbo===total);
    const ref=camino3d[Math.min(total,Math.floor(rumbo))],prox=camino3d[Math.min(total,Math.ceil(rumbo))];
    control.lerpVectors(ref,prox,rumbo%1);
    sora.animar(t,k,fin);
    correo.animar(t,control,k,quieto);
    sora.g.position.set(control.x*.91,-.49,-1.73+control.z*.35);
    sora.migrar?.(t,k,control,st.portrait,st.rescate||st.ahorro);
    // Al llegar al muelle, Sora rodea el torii. En vertical, donde no
    // cabe a un lado, se eleva sobre el dintel sin cubrir al viajero.
    const muelle=suave(Math.max(0,1-Math.min(rumbo,total-rumbo)/1.76));
    sora.r.scale.setScalar(st.portrait?.596:.756);
    sora.r.position.set(control.x-sora.g.position.x+(st.portrait?.71:3.31+2.61*muelle)+.35*sin(k*PI)+.24*sin(t*.75),
      control.y+(st.portrait?1.69+1.89*muelle:1.12)+.08*sin(k*PI)+.13*sin(1.55*t)+.49,control.z-sora.g.position.z-4.25-.41*cos(t));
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
      camino3d=camino(escena,casillas,T,ligero);
      // Sólo las losas centrales atraviesan la corriente de las crías.
      const migracion=!ligero&&desde<12&&localStorage.kFzMigracion!=='0';
      sora=G.FZ_HORIZONTE.ballena({grupo,lote,s:escena,T,migracion,marNubes:c=>marNubes(c,ligero)},true);
      correo=viento(escena,ligero);
      escena.add(o);o.visible=true;o.rotation.set(0,0,0);posicion(camino3d[desde]);
      st.upd.push(reloj);reloj(0,0);
      encuadre(o.position);fijar(st.camT,st.camAt);
      aviso(desde);etiqueta.hidden=false;ov.classList.add('fz-sobre-fuji');
    });
    if(st.dead||terminado)return;
    return {caminar,cerrar,premio,enviar:()=>correo.enviar(tiempo)};
  }catch(e){fin();throw e;}
}
G.FZ_CIELO={abrir,portal};
})();
