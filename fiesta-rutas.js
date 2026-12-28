// Estancias de Fiesta. No se crea otro renderer ni se cambia de escena
// durante el recorrido. Las salas se montan cuando se abre la primera puerta.
(() => {
'use strict';
const G=K.games,{PI,sin,cos}=Math;
const B=()=>G.FZ_FX2.B(),oro=0xffbb41,miel=0xf97d38,laca=0xac2140,tinta=0x241731,
  mar=0x195380,nieve=0xffefd7,rosa=0xff789e,teca=0x813427,celeste=0x76ebec;
const mezcla=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
const colocar=(g,o,x=0,y=0,z=0,k=1)=>{g.add(o);o.position.set(x,y,z);o.scale.setScalar(k);return o;};
function utiles(T,s){
  const grupo=(g=s,...p)=>colocar(g,new T.Group(),...p);
  const lote=(g,b,luz=false)=>colocar(g,b.mesh({cast:false,mat:luz?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):null}));
  const camara=(cam,x,y,z,tx,ty,tz,fov=42)=>{
    const v=1-ease(.45,1.1,cam.aspect);
    cam.fov=fov+23*v;cam.updateProjectionMatrix();
    cam.position.set(x,y,z+1.8*v);
    cam.lookAt(tx,ty-.23*ease(1.52,2.28,cam.aspect),tz);
    cam.updateMatrixWorld();
  };
  const sombra=(g,x,y,z,d=1)=>{
    const o=colocar(g,new T.Mesh(new T.CircleGeometry(.52,20),new T.MeshBasicMaterial({
      transparent:true,depthWrite:false,color:tinta,opacity:.34})),x,y,z,d);
    o.scale.y=.54*d;o.rotation.x=-PI/2;return o;
  };
  return {T,s,grupo,lote,camara,sombra};
}
// Dos pasajeros hechos con piezas propias. Especie, cara, indumentaria y
// gesto distinguen a la liebre del mar y al mapache de los faroles.
function guia(a,g,x,y,z,liebre,escala=1){
  const cuerpo=a.grupo(g,x,y,z,escala),cabeza=a.grupo(cuerpo,0,1.02,0);
  const m=B(),b=B(),pelaje=liebre?0xffefd2:0xbd653f,kimono=liebre?0x038b92:0xda3444;
  m.add('tcyl',0,.38,0,.82,.65,.66,kimono).add('cyl12',0,.33,0,.81,.14,.69,oro)
   .add('box',0,.34,.34,.22,.16,.1,laca).add('sph',0,.58,.32,.23,.16,.11,nieve);
  b.add('sph',0,0,0,1.15,.94,.87,pelaje).add('sph',0,-.133,.258,.93,.53,.4,nieve);
  for(const d of [-1,1]){
    m.add('sph',d*.19,.073,.108,.28,.17,.39,tinta)
      .add('sph',d*.4,.46,.04,.285,.44,.325,kimono,0,0,d*.49)
      .add('sph',d*.46,.34,.105,.21,.23,.2,pelaje);
    const h=liebre?.82:.38;
    b.add('sph',d*.29,.29+h*.31,0,.32,h,.26,liebre?pelaje:tinta,0,0,-d*.21)
      .add('sph',d*.29,.31+h*.31,.083,.186,h*.67,.123,rosa,0,0,-d*.21);
    if(!liebre)b.add('sph',d*.247,.013,.315,.465,.385,.23,0x522d36,0,0,d*.22);
    b.add('sph',d*.208,.017,.45,.126,.196,.07,tinta)
      .add('sph',d*.194,.065,.486,.048,.064,.025,0xffffff)
      .add('sph',d*.307,-.123,.406,.137,.059,.041,rosa);
    b.seg([0,-.14,.47],[d*.064,-.164,.468],.013,.016,tinta);
  }
  b.add('sph',0,-.094,.471,.128,.089,.055,tinta);
  if(!liebre)b.add('sph',.08,.48,.11,.52,.082,.256,0x549f49,.36,0,.16);
  a.lote(cuerpo,m);a.lote(cabeza,b);a.sombra(g,x,y+.016,z,.84*escala);
  return (t,giro=0)=>{
    cuerpo.rotation.y=giro;
    cabeza.position.y=1.023+.034*sin(3*t);
    cabeza.rotation.x=.067*cos(3*t);cabeza.rotation.z=.081*sin(t*1.64);
  };
}
function farol(b,x,y,z,k,c){
  b.add('sph',x,y,z,.46*k,.59*k,.46*k,c)
   .add('cyl',x,y+.274*k,z,.275*k,.085*k,.275*k,teca)
   .add('cyl',x,y-.275*k,z,.275*k,.085*k,.275*k,teca)
   .add('sph',x,y-.356*k,z,.08*k,.18*k,.08*k,oro);
  for(const d of [-1,1])b.add('cyl12',x,y+d*.19*k,z,.385*k,.024*k,.385*k,oro);
}
function dados(b,x,y,z,color,doble){
  b.add('box',x,y,z,.459,.459,.459,nieve)
    .add('cyl12',x,y,z+.235,.158,.019,.158,color,0,PI/2);
  for(const d of [-1,1])b.add('cyl12',x+d*.098,y+.235,z+.092*d,.098,.022,.098,tinta);
  if(doble)dados(b,x+.48,y,z,mar,false);
}
function medusa(b,x,y,z,r,c){
  b.add('hemi',x,y,z,r,r*.87,r,c).add('cyl12',x,y,z,r,.069*r,r,nieve);
  for(const d of [-1,0,1])b.add('sph',x+d*r*.28,y-.265*r,z,.077*r,.58*r,.083*r,c,0,0,.216*d);
}
// Cada estancia tiene piso continuo y se ve por ambos lados de las puertas.
// Las tapas del relicario y los animales son piezas independientes.
function galerias(a){
  const g=a.grupo(a.s,0,26,0),b=B(),l=B(),objetos=[],peces=[];
  g.visible=false;
  b.add('box',0,-.4,0,35,.75,7,0x3b2536)
   .add('box',0,2.34,-5,36,8,.46,0x075775);
  for(let i=-55;i<56;i++){
    b.add('box',i*.314,-.075,0,.305,.15,6.64,i%3?0xab5044:0x984546);
    if(i%2===0)l.add('box',i*.31,.011,1.19,.104,.02,.104,oro,.785);
    const x=i*.27,y=1.84+sin(i*1.313)*1.6;
    l.add('sph',x,y,-3.9,.045,.045,.045,i%3?celeste:oro);
    if(i%3===0)b.add('ico',x,-.44,-3.95,.89,1.74,1.2,i%2?0x27c4ae:0x288696);
  }
  for(const k of [-1.34,1.3,1.54])b.add('box',0,.006,k,35,.022,.042,oro);
  for(const d of [-1,1]){
    const x=3.8*d,c=d>0?oro:celeste;
    b.add('cyl12',x,1.86,-3.35,4.16,.21,4.16,0x03325a,0,PI/2)
     .add('tor',x,1.86,-3.11,4.1,4.1,.78,oro)
     .add('box',x,4.04,-2.41,7.7,.51,.79,laca);
    for(const e of [-1,1]){
      const X=x+e*3.31;
      b.add('cyl12',X,1.82,-2.4,.45,4.08,.45,laca)
        .add('cyl12',X,.19,-2.4,.59,.38,.59,tinta);
      for(const y of [.38,3.43,3.69])b.add('cyl12',X,y,-2.4,.52,.069,.52,oro);
      for(let i=0;i<7;i++)b.add('box',X-e*(.36+i*.143),2.02,-2.71,.059,3.75,.088,teca);
      for(let i=0;i<6;i++)b.add('box',X-e*.74,.51+i*.56,-2.65,1.1,.056,.098,miel);
      farol(l,x+e*2.1,2.86,-2,1.21,c);
      b.add('cyl',x+e*2.1,3.52,-2,.036,.64,.036,oro);
      for(let i=0;i<5;i++){
        const u=PI*(i+.5)/5;
        l.add('box',x+1.86*cos(u),1.86+e*1.86*sin(u),-3,.137,.137,.13,c,0,0,.785);
      }
    }
    b.add('cyl12',x,.073,0,3.92,.132,2.58,oro).add('cyl12',x,.148,0,3.8,.076,2.47,d<0?0x118795:0xc62546);
    const base=x+d*.85;
    b.add('cyl12',base,.35,0,1.22,.36,1.22,teca).add('cyl12',base,.535,0,1.3,.108,1.3,oro);
    const o=a.grupo(g,base,.62,0),co=B();
    if(d<0){
      for(let j=0;j<8;j++){
        const t=PI*j/4;
        co.add('sph',.34*cos(t),.08,.34*sin(t),.28,.63,.18,j%2?0xfca8ad:nieve,-t,0,.68);
      }
      co.add('sph',0,.632,0,.83,.83,.83,0xa9f8ff)
        .add('sph',-.135,.785,.345,.164,.19,.064,nieve)
        .add('tor',0,.65,0,1.01,1.01,.16,oro,.52,.25);
    }else{
      co.add('box',0,.244,0,1,.47,.74,laca).add('box',0,.075,0,1.03,.072,.78,oro)
        .add('box',0,.51,0,1.1,.076,.81,oro).add('box',0,.39,.39,.21,.22,.054,oro);
      for(const e of [-1,1]){
        co.add('box',e*.374,.25,.378,.055,.498,.039,oro);
        for(let j=0;j<4;j++)co.add('cyl12',e*.24,.57+j*.067,0,.43,.07,.43,j%2?oro:miel);
      }
    }
    a.lote(o,co);objetos.push(o);
    const pez=G.FZ_DESPERTAR.carpa();
    colocar(g,pez,x,2.43,-2.41,.5);peces.push(pez);
  }
  a.lote(g,b);a.lote(g,l,true);
  const sombra=a.sombra(g,0,.21,0,1.22);
  return {g,ver(cam,actor,t,u,abre){
    const x=u*3.8;
    sombra.position.x=x-.61*u;
    actor.position.set(sombra.position.x,26+.202,0);
    actor.rotation.y=sin(u*PI)*1.46+.52*u;
    for(let j=0;j<2;j++){
      const pez=peces[j],d=j?1:-1;
      pez.position.set(d*3.8+1.29*sin(t*.83),2.45+.48*sin(t*1.71+j),-2.23);
      pez.rotation.y=PI/2*sin(1.58*cos(t*.83));
      pez.children[1].rotation.y=.37*sin(t*6);
      objetos[j].position.y=.61+abre*.45+.05*sin(t*2);
      objetos[j].rotation.y=abre*PI*2;
    }
    a.camara(cam,x,27.75,5.71-.89*abre,x,27.17,-.3,38);
  }};
}
// Dos muelles al final de la línea. La playa se va iluminando cuando
// la cría vuelve a su familia o la procesión de faroles reanuda el vuelo.
function muelle(a,medusas){
  const g=a.grupo(a.s,0,26,0),b=B(),l=B(),luces=a.grupo(g),criatura=a.grupo(g);
  g.visible=false;
  b.add('box',0,-.64,-4,85,.55,52,0x064479);
  for(let j=-10;j<=10;j++){
    const x=j*.41;
    b.add('box',x,-.095,.67,.399,.19,3.58,j%2?0x8b4350:0xb25c58);
    for(const d of [-1,1])b.add('cyl',x,.002,.67+1.42*d,.064,.018,.064,oro);
  }
  b.add('box',0,-.044,2.44,8.7,.12,.14,oro);
  for(let j=-8;j<=8;j++){
    const x=j*2.74,y=4.41+2.76*cos(3.61*j);
    b.add('box',x,y*.5-1,-15,2.73,y+1.4,1.42,j%2?0x392665:0x243972);
    for(let k=0;k<y*1.74;k++)
      b.add('box',x+(k%4-1.5)*.42,k*.43,-14.26,.27,.15,.14,k%3?0xffae65:0x46ceff);
    for(let k=0;k<8;k++)
      l.add('box',x+1.28*sin(k*1.21+j),-.337,-2-k*1.46,.24+.77*sin(j+k)**2,.015,.109,k%2?0x38c3e1:0xe891b7);
  }
  for(const d of [-1,1]){
    b.add('cyl12',2.46*d,.46,-.79,.29,1.53,.29,teca)
      .add('cyl12',2.46*d,1.24,-.79,.32,.11,.32,oro);
    farol(l,d*2.46,1.66,-.79,1.05,oro);
    b.add('box',d*3.5,.81,-.79,2,.12,.18,laca);
  }
  const fiesta=B(),cria=B();
  for(let j=0;j<17;j++){
    const x=(j-8)*.93,y=1.85+1.47*sin(j*1.96),z=-2.64-(j%3)*1.47;
    if(medusas)medusa(fiesta,x,y,z,.71+.26*sin(j),j%2?celeste:0xfda4ff);
    else farol(fiesta,x,y,z,1.29,j%2?oro:0xff5437);
  }
  if(medusas)medusa(cria,0,0,0,.86,0xffa5ea);else farol(cria,0,0,0,1.5,oro);
  a.lote(criatura,cria,true);a.lote(luces,fiesta,true);a.lote(g,b);a.lote(g,l,true);
  const mueve=guia(a,g,1.18,0,.1,medusas,.94);
  a.sombra(g,-.89,.015,.25,1.28);
  return {g,ver(cam,actor,t,acierto){
    actor.position.set(-.89,26.016,.28);
    actor.rotation.y=.64-.28*acierto;
    luces.position.set(.62*sin(t*.65),.16*sin(1.73*t)+acierto*(medusas?.31:1.42),0);
    criatura.position.set(.05+1.1*sin(acierto*PI),.88+.17*sin(t*2.3)+1.58*acierto,-2.35*acierto);
    mueve(t,-.52);
    a.camara(cam,.24*sin(t*.4),28,6.29+acierto,0,27.3+.69*acierto,-.12,40);
  }};
}
// Al subir a una plataforma se mueve con su pasajero. Las dos avanzan a
// distintas alturas, se acercan a su embarcadero y suben al cruzar.
function nubes(a){
  const g=a.grupo(a.s,0,26,0),b=B(),flores=[],playa=B();
  g.visible=false;
  const fuji=G.FZ_FX2.fuji(18,10);colocar(g,fuji,0,-3.95,-17);
  for(let j=-17;j<=17;j++){
    const x=j*.87,z=-6.55+4.13*cos(j*3.72);
    playa.add('ico1',x,-1.51+.74*cos(j),z,3.1,2.49,3.43,j%3?rosa:0xffadc1);
    playa.add('ico1',x,-.82+.74*cos(j),z,2.86,1.38,3.19,j%2?0xffd8cd:0xffbad8);
  }
  b.add('cyl12',0,-.23,0,2.67,.44,2.67,laca)
   .add('cyl12',0,-.07,0,2.79,.11,2.79,oro)
   .add('cyl12',0,-.015,0,2.58,.04,2.58,nieve);
  for(const d of [-1,1]){
    const f=a.grupo(g),c=B();
    for(let j=0;j<5;j++){
      const t=j*2*PI/5;
      const tono=d<0?(j%2?0x5abff6:0xa3f8fb):(j%2?0xffaf54:0xffda73);
      c.add('sph',.64*cos(t),-.168,.64*sin(t),1.38,.33,1.07,tono,-t)
        .add('sph',.64*cos(t),-.244,.64*sin(t),1.41,.33,1.104,d<0?0x115487:0xba2654,-t);
    }
    c.add('cyl12',0,-.02,0,1.08,.088,1.08,oro);
    for(const k of [-1,1]){
      c.add('cyl',k*.88,.439,-.422,.066,1.24,.066,tinta);
      farol(c,k*.88,1.26,-.422,.73,d<0?celeste:oro);
    }
    a.lote(f,c);flores.push(f);
  }
  a.lote(g,b);a.lote(g,playa);
  const sombra=a.sombra(g,0,.039,0,1.21);
  const lluvia=new a.T.InstancedMesh(new a.T.SphereGeometry(.5,5,4),new a.T.MeshBasicMaterial({color:0xffffff}),414);
  const tmp=new a.T.Object3D();
  for(let j=0;j<lluvia.count;j++)lluvia.setColorAt(j,new a.T.Color([0xff8fca,0xffc562,0xffabd8,0xff4269,0xffefd5][j%5]));
  g.add(lluvia);lluvia.frustumCulled=false;
  return {g,ver(cam,actor,t,op,salto,vuelo){
    const d=op===0?-1:1;
    let px=0,py=0,pz=0;
    for(let j=0;j<2;j++){
      const dir=j?1:-1,c=flores[j],u=j===op?vuelo:0;
      c.position.set(dir*(2.63+.39*cos(2*t+j)-u*.86),.42+.4*sin(2*t+j)+u*2.14,-1.36-.37*cos(1.6*t)-u*4.1);
      c.rotation.y=.18*sin(t*1.43+j);
      if(j===op){
        px=c.position.x*salto;py=(c.position.y+.031)*salto;pz=c.position.z*salto;
      }
    }
    actor.position.set(px,26.012+py+1.37*sin(PI*salto),pz);
    actor.rotation.y=d*1.96*sin(PI*salto);
    sombra.position.set(px,py+.012,pz);
    for(let j=0;j<lluvia.count;j++){
      const v=(j*.31469+t*.247)%1,ang=j*3.676+v*3.31;
      const r=v*(3.1+6.8*(j%9)/9);
      tmp.position.set(cos(ang)*r,6.23+1.24*sin(ang)+1.13*sin(v*PI*1.5)-7.01*v,-17+v*20.21);
      tmp.rotation.set(ang+4*t,ang,t*3+ang);
      const k=.09+.11*(j%13)/13;
      tmp.scale.set(k,.18*k,1.73*k);tmp.updateMatrix();
      lluvia.setMatrixAt(j,tmp.matrix);
    }
    lluvia.instanceMatrix.needsUpdate=true;
    a.camara(cam,px+.27*cos(t*.69),29.8+py,pz+7.46,px,27.14+py,-.87+pz,43);
  }};
}
// Bajo los arces de Ginkaku-ji y en el bosque de Kasuga. No se desembarca
// en otra casilla ni se cambia la distancia de nadie al goshuin.
function mercado(S,i,id){
  if(localStorage.kFzRutas==='0')return;
  const p=S.pl[i],noche=id==='kasuga';
  const costes=[7,14],articulos=['dado2','lento'];
  const posible=k=>p.f>=costes[k]&&p.items.length<3;
  const reserva=G.FZ_PRECIO_SELLO(S);
  const puedeDoble=posible(0)&&p.f>=reserva+costes[0];
  const puedeLento=posible(1)&&p.f>=reserva+costes[1];
  const lento=puedeLento&&p.items.includes('dado2')&&!p.items.includes('lento');
  const plan={
    texto:'Llevas '+p.f+' fichas. '+(p.items.length>=3?'Tu bolsa está llena.':'El doble te da dos dados. El lento te deja elegir la cara.'),
    opciones:['Doble · 7','Lento · 14','Volver gratis'],
    bloqueos:[!posible(0),!posible(1),false],
    auto:lento?1:puedeDoble?0:2,
    resultados:['Dado doble en la bolsa','Dado lento en la bolsa','Paseo entre faroles']
  };
  return {id:'mercado',plan,noche,saldo:p.f,lleno:p.items.length>=3,costes,crear:(_,T,s)=>flotante(T,s,noche),
    ficha:['舟',noche?'Lago de las luciérnagas':'Estanque de los arces','Sigue las barcas del mercado',null,'Mercado flotante','Dos barcas de dados'],
    comprar(k){
      if(k===2)return true;
      if(!articulos[k]||!posible(k))return false;
      p.items.push(articulos[k]);p.f-=costes[k];p.sx.spent+=costes[k];return true;
    }};
}
// La primera barca deja una oferta personal a los demás. Cada jugador
// la recibe al abrir su siguiente turno, con sus propios controles y saldo.
async function oferta(S,i,A,d){
  if(!Number.isInteger(d.viajero)||d.viajero===i||d.compras?.[i]!=null||S.st.dead)return;
  const trato=mercado(S,i,G.FZ_BOARDS[S.bi].id);
  if(!trato)return;
  const {plan}=trato;
  let op=2;
  if(!plan.bloqueos[0]){
    op=A.human(i)?await A.ask('<h3>Tu barca del mercado</h3><p>'+plan.texto+'</p>',
      plan.opciones,plan.bloqueos,'fz-encuentro fz-viaje-elige'):plan.auto;
  }
  if(S.st.dead||G._fz()!==S||d.compras?.[i]!=null||!trato.comprar(op))return;
  (d.compras||={})[i]=op;
  if(op!==2){
    A.hud();A.sfx?.coin?.(1);
    await A.banner('<b>'+plan.resultados[op]+'</b><small>Mercado flotante · −'+trato.costes[op]+' fichas</small>',1150,'gold nb');
  }
}
function flotante(T,s,noche){
  const luz=G.FZ_LUZ_VIAJE(T,s,noche),a=utiles(T,s),azar=luz.azar;
  const ciudad=B(),brillos=B(),agua=B(),barcas=[],cielo=noche?0x163f7a:0x137c8d;
  const tras=a.grupo(),reflejo=a.grupo(),ondas=a.grupo(),canal=a.grupo();
  const color=noche?0x7cf8ce:0xffc349;
  agua.add('box',0,-.3,0,138,.59,124,cielo);
  for(let j=0;j<530;j++){
    const x=azar()*32-16,z=azar()*21-15;
    agua.add('box',x,.003,z,.2+azar()*1.17,.012,.02+azar()*.08,j%2?(noche?0x2b5085:0x16899a):cielo);
  }
  for(let j=-8;j<=8;j++){
    const x=j*2.48,z=-12.41-2*cos(j*1.7);
    ciudad.add('ico1',x,.02,z,6,2.16,3.7,0x3d4455)
      .add('ico',x,-.2,z-8,11,6+azar()*12,10,noche?0x393a74:0x965873);
    for(let i=0;i<3;i++){
      const X=x+.84*i,h=1.78+azar()*2.19;
      const follaje=noche?[0x125166,0x176565,0x224775]:[0xd23e42,0xff8536,0xf2bb3b];
      ciudad.add('tcyl',X,1.4,z,.24,3,.24,teca).add('ico1',X,h,z,2.91,2.58,2.36,follaje[i]);
      ciudad.add('ico1',X+.39,h+.86,z,1.89,1.54,1.89,follaje[(i+1)%3]);
    }
    for(let n=0;n<3;n++){
      farol(brillos,x+.63*n,1.31+.3*sin(n+j),z+2,.69,color);
      for(let k=0;k<6;k++)brillos.add('box',x+.63*n+.12*cos(j+k),.009,z+2.46+.28*k,.26-.02*k,.016,.126,color);
    }
  }
  const pagina=G.FZ_FX2.pagoda(3,{body:0xbd172f,roof:0x29254e,s:2.31,wall:0xffefbe});
  colocar(tras,pagina,4.98,1.81,-11.75,1.39);
  for(const e of [-1,1]){
    ciudad.add('cyl12',e*2.17,2.38,-7.72,.45,5.04,.45,laca)
      .add('cyl12',e*2.17,.34,-7.72,.53,.7,.53,tinta);
    farol(brillos,e*1.61,2.8,-7.72,.94,miel);
    for(let j=0;j<8;j++){
      const x=e*(.22+j*.41);
      ciudad.add('box',x,4.62+.37*(j/7)**3,-7.72,.441,.26,.74,tinta,0,0,e*(j/7)**2*.32);
      ciudad.add('box',x,4.37+.37*(j/7)**3,-7.72,.441,.22,.59,laca,0,0,e*(j/7)**2*.32);
    }
  }
  ciudad.add('box',0,3.69,-7.72,5.61,.24,.39,laca)
    .add('box',0,3.97,-7.41,.66,1.09,.14,oro)
    .add('box',0,3.97,-7.322,.51,.94,.079,tinta);
  a.lote(canal,agua);a.lote(tras,ciudad);a.lote(tras,brillos,true);
  const reflejos=B();
  for(let j=0;j<114;j++){
    const x=azar()*19-9.5,z=azar()*11-7;
    reflejos.add('box',x,.023,z,.061+azar()*.51,.009,.044,noche?0x3866ab:0x62d3cd);
  }
  for(const d of [-1,1])for(let j=0;j<27;j++)
    reflejos.add('box',d*(2.29+.17*sin(j*2.3)),.033,-6.6+j*.23,.21+.37*azar(),.011,.082,j%3===0?oro:0xfc6366);
  a.lote(reflejo,reflejos,true);
  const casco=(g,w,r)=>{
    const b=B();
    b.add('box',0,.2,0,3.09*w,.414,1.72*w,teca).add('box',0,.419,0,3.26*w,.086,1.82*w,oro);
    for(const d of [-1,1]){
      b.add('box',d*1.61*w,.274,0,.65*w,.41,1.71*w,teca,0,0,d*.39)
        .add('box',d*1.71*w,.526,0,.56*w,.09,1.76*w,oro,0,0,d*.39)
        .add('box',0,.317,d*.858*w,3.63*w,.107,.068,r);
    }
    for(let k=-7;k<=7;k++)b.add('box',k*.213*w,.47,0,.204*w,.071,1.71*w,k%2?0xe69968:0xc67649);
    a.lote(g,b);
  };
  for(const d of [-1,1]){
    const g=a.grupo(),b=B(),l=B(),r=d<0?laca:0x128f99;
    casco(g,1.1,r);
    for(const e of [-1,1]){
      b.add('cyl',1.48*e,1.82,-.74,.104,2.56,.104,teca);
      farol(l,e*1.38,2.19,.27,.78,color);
    }
    for(let j=-5;j<=5;j++){
      const x=.321*j,c=j%2?nieve:r;
      b.add('box',x,2.98,-.17,.328,.106,1.98,c,0,.19)
        .add('box',x,2.663,.801,.329,.308,.087,c)
        .add('hemi',x,2.523,.801,.333,.296,.101,c,0,PI);
    }
    b.add('box',0,.72,.61,2.93,.425,.61,r)
      .add('box',0,.95,.61,3.07,.103,.74,oro);
    dados(b,d<0?-.067:-.38,1.23,.66,r,d<0);
    a.lote(g,b);a.lote(g,l,true);
    const mueve=guia(a,g,d*.81,.539,-.19,d>0,.94);
    barcas.push({g,mueve});
  }
  const barco=a.grupo();casco(barco,.81,0xf33c44);
  a.sombra(barco,0,.52,0,1.46);
  const aguaViva=B(),luzViva=a.grupo();
  for(let j=0;j<84;j++){
    const x=azar()*24-12,y=.15+azar()*5,z=-1-azar()*8;
    aguaViva.add(noche?'sph':'ico',x,y,z,.074,noche?.069:.16,.048,j%2?color:miel,0,.7,azar()*5);
  }
  a.lote(luzViva,aguaViva,true);
  for(let j=0;j<3;j++){
    const r=colocar(ondas,new T.Mesh(new T.RingGeometry(.964,1,42),new T.MeshBasicMaterial({
      transparent:true,opacity:.6,color:celeste,side:T.DoubleSide,depthWrite:false})));
    r.rotation.x=-PI/2;
  }
  function ver(cam,actor,t,u,z=0){
    const x=4.1*u,v=sin(t*2.43),avanza=z;
    tras.position.x=-1.57*u;reflejo.position.x=.17*sin(t*2);
    luzViva.position.set(.22*sin(t),.18*sin(t*1.6),.32*cos(t));
    for(const [j,{g,mueve}] of barcas.entries()){
      const d=j?1:-1;
      g.position.set(d*3.31,.081*sin(t*1.75+d),-2.58+.21*sin(t+d));
      g.rotation.z=.024*sin(2*t+d);mueve(t+d,-.22*d);
    }
    barco.position.set(x*.574,.083*v,1.15+avanza);
    barco.rotation.y=.23*sin(PI*u);
    actor.position.copy(barco.position);actor.position.y+=.512;
    actor.rotation.y=.41*u+.19*sin(t*1.39);
    ondas.position.set(barco.position.x,.046,barco.position.z);
    ondas.children.forEach((o,k)=>{
      const w=(t*.62+k/3)%1;
      o.material.opacity=(1-w)*.63;o.scale.set(1.53+1.11*w,.7+w*.95,1);
    });
    a.camara(cam,x*.69,3.24,7.94+avanza+2.36*(1-Math.abs(u)),x*.76,1.43,-.67+avanza,42);
  }
  return {ver,frame(t,op,cam,actor){ver(cam,actor,t*8,op===0?-1:op===1?1:0,7*(1-ease(0,.5,t)));}};
}
// Control de la travesía. La pausa, el mando y la franja de botones son los
// del juego. Cambiar de puerta no confirma la recompensa ni gasta fichas.
function ampliar(p,base,T,s){
  const a=utiles(T,s),id=p.id,plan=p.plan,viaje=p.bitacora={visitas:[]};
  const previos=s.children.filter(o=>!o.isLight);
  let sala,actual=0,salto=0,fin=0,velo=0,reloj=0,cam,actor;
  let vagon=0,acompanan;
  // Conservar únicamente las últimas paradas. Visitar cien veces la sala
  // no aumenta el tamaño de la partida ni vuelve a repartir el premio.
  const guardar=op=>{
    actual=op?1:-1;
    if(viaje.visitas.length>=6)viaje.visitas.shift();
    viaje.visitas.push(op);
  };
  const menu=(e,n,t,b,aut,des=[])=>e.elegir(n,t,b,des,aut);
  function entrar(){
    for(const o of previos)o.visible=false;
    sala.g.visible=true;
    if(acompanan)acompanan.g.visible=false;
  }
  function dibujar(t){
    if(id==='mercado'){
      base.ver(cam,actor,t,actual,fin*4.61);return;
    }
    if(id==='espejo'&&sala){
      sala.ver(cam,actor,t,actual,fin);return;
    }
    if(id==='floracion'&&sala){
      sala.ver(cam,actor,t,actual>0?1:0,salto,fin);return;
    }
    if(id==='nocturno'&&sala){
      sala.ver(cam,actor,t,fin);return;
    }
    if(id==='nocturno'&&acompanan){
      const k=.6+Math.abs(vagon)*.236;
      base.frame(k,vagon<0?0:1,cam,actor);
      if(Math.abs(vagon)>.83)actor.rotation.y=(vagon<0?-1:1)*.52;
      acompanan.guias.forEach((f,j)=>f(t+j,j?-.62:.62));
    }
  }
  const cortina=async(e,crear)=>{
    let listo=false;
    return e.mover(840,t=>{
      velo=sin(PI*t);
      if(t>=.5&&!listo){listo=true;sala=crear();entrar();}
    });
  };
  async function pabellon(e){
    const puertas=['Sala de la perla','Sala del cofre'];
    let op=await menu(e,'El pabellón invertido','Elige una puerta. Podrás visitar la otra sala.',puertas,plan.auto);
    if(!e.listo()||op<0)return -1;
    guardar(op);
    e.rotulo(puertas[op],'Dentro del pabellón');
    if(!await cortina(e,()=>galerias(a)))return -1;
    while(e.listo()){
      const eleccion=await menu(e,puertas[op],op?'El cofre reparte 2 fichas a cada jugador.':
        plan.bloqueos[0]?'Todos tienen protección. Visita el cofre.':'La perla evita una casilla roja a cada jugador.',
        [op?'Abrir el cofre':'Tomar la perla',op?'Ir a la perla':'Ir al cofre'],0,[plan.bloqueos[op],plan.bloqueos[1-op]]);
      if(!e.listo()||eleccion<0)return -1;
      if(!eleccion)return op;
      op=1-op;const antes=actual;
      e.rotulo(puertas[op],'Cruzando el corredor de las carpas');
      if(!await e.mover(1760,t=>actual=antes*(1-2*ease(0,1,t))))return -1;
      guardar(op);
      e.rotulo(puertas[op],'Dentro del pabellón');
    }
  }
  async function ultimoTren(e){
    const nombres=['Mio, la liebre','Don, el mapache'];
    const g=a.grupo();
    acompanan={g,guias:[guia(a,g,-6.43,.057,-2.65,true,.91),guia(a,g,6.43,.057,-2.65,false,1)]};
    let op=await menu(e,p.ficha[4],plan.texto,plan.opciones,plan.auto);
    while(e.listo()&&op>=0){
      const desde=vagon,hasta=op?1:-1;
      e.rotulo(plan.opciones[op],'Busca a '+nombres[op]);
      if(!await e.mover(desde?2360:1410,t=>vagon=mezcla(desde,hasta,t)))return -1;
      guardar(op);
      const acierta=op===p.acierto;
      e.rotulo(nombres[op],acierta?'Tu billete coincide':'Tu billete es del otro vagón');
      const decide=await menu(e,'¿Dónde te bajas?',acierta?'¡Ese es tu asiento! En el muelle me vendría bien tu ayuda.':
        'Puedes cambiar de vagón o ayudarme en el muelle por una ficha para cada uno.',
        ['Bajar al muelle',op?'Ir a la luna':'Ir al sol'],0);
      if(!e.listo()||decide<0)return -1;
      if(decide===0)break;
      op=1-op;
    }
    if(!e.listo()||op<0)return -1;
    const medusas=p.medusas;
    const sitio=medusas?'Bahía de las medusas':'Puerto de los faroles';
    e.rotulo(sitio,medusas?'Una cría se ha perdido':'La luz del puerto se apaga');
    if(!await cortina(e,()=>muelle(a,medusas)))return -1;
    const accion=await menu(e,nombres[medusas?0:1],medusas?
      'La pequeña medusa está lejos del agua. ¿Me ayudas a reunirla con su familia?':
      'Las barcas buscan el puerto. ¿Me ayudas a iluminar el cielo?',
      [medusas?'Devolverla al mar':'Soltar los faroles','Volver al tren'],0);
    if(!e.listo()||accion<0)return -1;
    viaje.auxilio=accion===0;viaje.muelle=medusas?'bahía':'puerto';
    if(viaje.auxilio&&op!==p.acierto)plan.resultados[op]='Gracias por ayudar · +1 para todos';
    return op;
  }
  async function cima(e){
    if(!await cortina(e,()=>nubes(a)))return -1;
    e.rotulo('Avalancha de pétalos','Elige una flor para subir');
    const op=await menu(e,'Plataformas del Fuji','La flor azul lleva a la cascada. La dorada va a la pagoda.',
      ['Azul · cascada','Oro · pagoda'],plan.auto);
    if(!e.listo()||op<0)return -1;
    guardar(op);e.util?.noise?.(0,.55,.056,1890);
    if(!await e.mover(940,t=>salto=ease(0,1,t)))return -1;
    while(e.listo()){
      const k=+(actual>0);
      e.rotulo(k?'Flor dorada':'Flor azul','El primer paso estará abierto dos rondas');
      const cambiar=await menu(e,k?'Pagoda del este':'Cascada del oeste',
        'Abre este atajo para todos. Dos rondas después se abre el otro.',
        ['Abrir el paso','Cambiar de flor'],0);
      if(!e.listo()||cambiar<0)return -1;
      if(!cambiar)return k;
      const par=actual;
      if(!await e.mover(1610,t=>{
        actual=t<.5?par:-par;
        salto=ease(0,1,Math.abs(t*2-1));
      }))return -1;
      guardar(1-k);
    }
  }
  async function comprar(e){
    e.rotulo('Mercado flotante',p.noche?'Barcas de Kasuga':'El canal de los arces');
    let k=await menu(e,'¿A qué barca navegamos?',plan.texto,['Roja · doble','Verde · lento','Salir gratis'],plan.auto);
    while(e.listo()&&k>=0&&k<2){
      const desde=actual,hasta=k?1:-1;
      e.rotulo(k?'Dado lento':'Dado doble',k?'Controla el número de tu tirada':'Tira dos dados de una vez');
      e.util?.noise?.(0,.69,.054,1360);
      if(!await e.mover(desde?1610:1180,t=>actual=mezcla(desde,hasta,ease(0,1,t))))return -1;
      guardar(k);
      const texto=plan.bloqueos[k]?p.lleno?'Tu bolsa ya tiene tres objetos.':'Faltan fichas para este dado.':'Después de comprar te quedan '+(p.saldo-p.costes[k])+' fichas.';
      const eleccion=await menu(e,k?'Barca de Mio':'Barca de Don',texto,
        [plan.opciones[k],k?'Ver doble':'Ver lento','Volver gratis'],0,[plan.bloqueos[k],false,false]);
      if(!e.listo()||eleccion<0)return -1;
      if(eleccion===0)return k;
      if(eleccion===2)return 2;
      k=1-k;
    }
    return 2;
  }
  const jugar={espejo:pabellon,nocturno:ultimoTren,floracion:cima,mercado:comprar}[id];
  if(!jugar)return base;
  let explorando=false,silencio=false,ultimo=0;
  function avanzar(){
    // El oleaje y las plataformas siguen el reloj de la partida. Al volver
    // de una pausa o al girar el dispositivo se acota el primer intervalo.
    if(!silencio){
      const ahora=performance.now();
      if(ultimo)reloj+=Math.min(.06,(ahora-ultimo)/1000);
      ultimo=ahora;
    }
    dibujar(reloj);
  }
  return {
    async explorar(e){
      explorando=true;silencio=e.quieto;reloj=4.8;
      return jugar(e);
    },
    frame(t,op,c,f){
      cam=c;actor=f;
      if(!explorando)return base.frame(t,op,c,f);
      if(t>.6){
        fin=id==='nocturno'&&!viaje.auxilio?0:ease(.6,.924,t);
      }
      avanzar();
      return {walk:(id==='nocturno'&&!sala&&Math.abs(vagon)<.97)||
        (id==='espejo'&&sala&&Math.abs(actual)<.97),gaze:actual*.43,velo};
    },
    espera(t){
      if(!explorando)return base.espera?.(t);
      avanzar();
    },
    dispose(){base.dispose?.();}
  };
}
G.FZ_RUTAS={mercado,oferta,ampliar};
})();
