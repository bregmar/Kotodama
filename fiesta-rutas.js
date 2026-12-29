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
// Reproducciones de los tres sellos del acertijo. La misma figura aparece
// en la puerta y en el pulsador, para que el color no sea la única pista.
const sellos=['Luna','Flor','Sol'];
const paleta=[0x8bedff,0xff8fb9,0xffce53];
function ficha(k){
  const formas=[
    '<path d="M19 2A14 14 0 1 0 30 19 12 12 0 0 1 19 2"/>',
    Array.from({length:5},(_,i)=>'<ellipse cx="16" cy="9" rx="6.4" ry="8.4" transform="rotate('+72*i+' 16 16)"/>').join('')+'<circle cx="16" cy="16" r="4" fill="#662156"/>',
    '<circle cx="16" cy="16" r="8"/>'+Array.from({length:8},(_,i)=>'<path d="m13 5 3-5 3 5z" transform="rotate('+45*i+' 16 16)"/>').join('')
  ];
  return '<span class="fz-medalla"><svg aria-hidden="true" viewBox="0 0 32 32" fill="#'+paleta[k].toString(16)+'">'+formas[k]+'</svg>'+sellos[k]+'</span>';
}
function sello(b,x,y,z,k,s=1){
  const c=paleta[k];
  b.add('cyl12',x,y,z,s,.17*s,s,tinta,0,PI/2)
    .add('tor',x,y,z+.068*s,.9*s,.9*s,.168*s,oro);
  const h=z+.119*s;
  if(!k){
    b.add('cyl12',x,y,h,.65*s,.04*s,.65*s,c,0,PI/2)
     .add('cyl12',x+.106*s,y+.085*s,h+.031*s,.47*s,.034*s,.47*s,tinta,0,PI/2);
  }else{
    const n=k===1?5:8;
    for(let j=0;j<n;j++){
      const th=2*PI*j/n,r=(k===1?.166:.296)*s;
      b.add(k===1?'sph':'ico',x+r*sin(th),y+r*cos(th),h,k===1?.257*s:.087*s,k===1?.355*s:.138*s,.058*s,c,0,0,-th);
    }
    const r=(k===1?.154:.377)*s;
    b.add('cyl12',x,y,h+.042*s,r,.04*s,r,k===1?laca:c,0,PI/2);
  }
}
const claves=[[0,1,2],[2,0,1],[1,2,0],[0,2,1],[2,1,0],[1,0,2]];
// El fondo se construye solo si se acepta el acertijo.
function camaraEco(a,clave){
  const g=a.grupo(a.s,0,26,0),t=B(),b=B(),l=B(),placas=[];
  g.visible=false;
  t.add('box',0,2,-10,40,24,.55,0x113760)
   .add('cyl12',0,-.43,0,6.7,.86,4.4,0x234467)
   .add('cyl12',0,-.079,0,6.74,.09,4.48,oro)
   .add('cyl12',0,-.039,0,6.68,.07,4.42,0x239592);
  for(const d of [-1,1]){
    for(let j=0;j<4;j++){
      const x=d*(3.31+j*.96),z=-1-j*1.77;
      t.add('cyl12',x,2.04,z,.412,6,.412,laca)
        .add('cyl12',x,1.1,z,.546,.128,.546,oro)
        .add('box',0,4.3,z,2*Math.abs(x)+.64,.32,.55,teca);
      farol(l,x-d*.51,2.23+j*.32,z,1.13,j%2?oro:celeste);
    }
    for(let j=0;j<36;j++){
      const x=d*(.68+3.54*(1+sin(j*4.32))),y=1.5+3.1*sin(j*1.26);
      l.add('tor',x,y,-2-(j%6),.195,.195,.06,j%3?0x367494:0x3d9eaf);
    }
  }
  b.add('tor',0,1.48,-3.28,5.38,5.38,.59,0x2cb8ac)
   .add('tor',0,1.48,-3.28,4.37,4.37,.37,oro);
  for(let i=0;i<3;i++){
    const x=(i-1)*1.33;
    const m=B();sello(m,x,2.67,-.83,clave[i],1.14);
    t.add('cyl',x,3.95,-.83,.034,1.9,.034,oro);
    placas.push(a.lote(g,m,true));
  }
  const pez=colocar(g,G.FZ_DESPERTAR.carpa(),0,1.16,-1.67,.68);
  const resplandor=a.lote(g,b,true);
  a.lote(g,l,true);a.lote(g,t);a.sombra(g,-.89,.01,.4,1.3);
  return {g,paso:0,ver(cam,actor,t,acierto){
    actor.position.set(-.89,26,.4);actor.rotation.y=.51;
    pez.position.set(.97+.16*sin(t),1.23+.18*cos(t*2)+.38*acierto,-.66);
    pez.rotation.y=-.62+sin(t*1.53)*.19;pez.children[1].rotation.y=.37*sin(6*t);

    resplandor.position.y=.12*sin(t*2)+acierto*.53;
    if(this.corona){
      resplandor.rotation.z=this.corona*.78;
      resplandor.material.color.set(0xffdd99);
      pez.rotation.y+=2*PI*this.corona;
    }
    placas.forEach((m,j)=>{
      const marcado=2-j<this.paso;
      m.position.y=.039*sin(2*t+j)+acierto*.3+(marcado?.16:0);
      m.material.color.set(marcado?0x9dffff:0xffffff);
    });
    const apaisado=ease(.8,1.42,cam.aspect);
    a.camara(cam,.14*sin(.75*t),27.81,5.55+acierto*.63+apaisado*2.31,0,27.53-.34*apaisado,-.23,40);
  }};
}
// Pasajeros de la línea escondida. Dos mensajeros, cada uno con una pista
// para entregar su carta. Las alas responden al despegue y al aterrizaje.
function mensajero(a,g,x,y,z,buho,s=1){
  const ave=a.grupo(g,x,y,z,s),b=B(),alas=[];
  const c=buho?0xae6849:0x2a689f,oscuro=buho?0x4e2c47:0x16356a;
  b.add('sph',0,.56,0,.96,1.08,.82,c)
   .add('sph',0,.448,.138,.845,.784,.695,nieve);
  for(const d of [-1,1]){
    b.add('sph',.206*d,.07,.08,.284,.134,.396,miel)
     .add('sph',.195*d,.718,.331,.472,.436,.152,oscuro)
     .add('sph',.195*d,.718,.353,.407,.39,.152,nieve)
     .add('sph',.182*d,.72,.418,.213,.257,.071,tinta)
     .add('sph',.163*d,.772,.453,.077,.081,.029,0xffffff)
     .add('sph',d*.315,.539,.41,.132,.059,.042,rosa);
    if(buho)b.add('cone',.32*d,.941,-.03,.29,.52,.37,c,0,0,-d*.34);
    const ala=a.grupo(ave,.416*d,.627,0),m=B();
    for(let j=0;j<3;j++)m.add('sph',.107*d,-.168-.067*j,.17-j*.158,.261,.458,.211,j===2?oscuro:c,0,0,d*.26);
    a.lote(ala,m);alas.push(ala);
  }
  b.add('cone',0,.57,.489,.194,.232,.151,miel,0,PI)
   .add('cyl12',0,1.031,0,.664,.154,.664,oscuro)
   .add('sph',0,.99,.26,.652,.092,.496,oro)
   .add('box',0,.296,.47,.56,.32,.064,laca);
  for(const d of [-1,1])b.seg([.244*d,.418,.51],[0,.268,.51],.017,.017,nieve);
  a.lote(ave,b);
  return (t,vuelo=0)=>{
    ave.position.y=y+.029*sin(t*3)+vuelo;
    ave.rotation.y=-.33+.16*sin(t*2);
    alas.forEach((q,j)=>q.rotation.z=(j?1:-1)*(.28+.23*sin(t*4)+vuelo*(.72+.57*sin(t*10))));
  };
}
function parada(a,buho,k){
  const g=a.grupo(a.s,0,26,0),b=B(),l=B(),cielo=a.grupo(g),mirador=B(),sobre=a.grupo(g);
  const azul=buho?0x3f476e:0x1f758e;
  g.visible=false;
  b.add('box',0,-.75,-4,90,.55,62,azul).add('box',0,-.19,.32,8,.38,3.56,teca);
  for(let j=-10;j<=10;j++){
    b.add('box',j*.38,.024,.32,.37,.048,3.6,j%2?0xb65e43:0xc47552);
    const x=j*1.66;
    b.add('ico',x,-.42,-11,3.87,6+3*cos(j),3.55,buho?0x654782:0x195075);
    for(let n=0;n<7;n++)l.add('box',x+.5*sin(j+n),-.46,-1.65-n,.35+.09*cos(n),.014,.067,n%3?0x3694b9:oro);
  }
  for(const d of [-1,1]){
    b.add('cyl12',2.89*d,.59,-1.22,.31,1.24,.31,laca);
    farol(l,2.89*d,1.45,-1.22,.983,oro);
    for(let j=0;j<23;j++){
      const x=d*(j*.37+.26),y=.17+2.81*sin(j*4.57);
      mirador.add('ico',x,y,-3.15-j%5,.09,.278,.083,j%2?oro:celeste);
    }
  }
  if(buho){
    for(let n=-3;n<=3;n++){
      const x=n*2.42;
      b.add('cyl12',x,1.74,-6,.19,5,.19,teca);
      for(let j=0;j<6;j++){
        const ang=j*PI/3;
        b.add('sph',x+.66*sin(ang),3.41+.66*cos(ang),-5.82,1.13,1.12,.38,j%2?rosa:0xffbac0);
      }
      b.add('sph',x,3.41,-5.59,.815,.81,.34,oro);
    }
  }else{
    for(let j=0;j<5;j++){
      const x=(j-2)*3.46;
      b.add('tcyl',x,1,-6,1.49,3.52,1.49,nieve);
      for(let n=0;n<3;n++)b.add('tcyl',x,n*.856+.04,-6,1.59-.14*n,.36,1.59-.14*n,laca);
      l.add('cyl12',x,3.14,-6,1.06,.81,1.06,oro);
      b.add('cone',x,3.83,-6,1.73,.83,1.73,mar);
    }
  }
  const signos=buho?[1,2]:[0,2];
  signos.forEach((v,j)=>{
    const x=(j?1:-1)*1.32;
    b.add('box',x,1.16,-2.55,.16,2.58,.23,teca);
    sello(l,x,2.47,-2.38,v,1.3);
  });
  const carta=B();
  carta.add('box',0,0,0,.773,.485,.107,nieve);
  for(const d of [-1,1])carta.seg([d*.345,.2,.06],[0,-.01,.06],.018,.018,laca);
  carta.add('sph',0,-.03,.065,.14,.141,.038,laca);
  a.lote(sobre,carta);a.lote(g,b);a.lote(g,l,true);a.lote(cielo,mirador,true);
  const ave=mensajero(a,g,1.05,.059,.33,buho,1.3);
  a.sombra(g,-1.07,.063,.35,1.21);a.sombra(g,1.05,.063,.33,1.34);
  return {g,ver(cam,actor,t,fin){
    actor.position.set(-1.07,26.053,.35);actor.rotation.y=.57;
    cielo.position.y=2.11+.15*cos(1.31*t)+fin;
    ave(t,fin*.65);
    sobre.position.set((k?1:-1)*1.32*fin,.928+.11*sin(t*2)+1.48*fin+.59*sin(PI*fin),.53-2.49*fin);
    sobre.rotation.z=.14*sin(t+PI*fin);
    a.camara(cam,-.17*sin(.53*t),28.05,6.3-.66*fin,0,27.38+.44*fin,-.6,40);
  }};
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
  // Dos corrientes a distinta velocidad. Los brillos y caústicas quedan
  // detrás de los peces y nunca tapan al jugador ni a los cofres.
  const reflejos=B(),burbujas=[B(),B()];
  for(let j=0;j<94;j++){
    const x=sin(89*j)*14,y=(j*1.339)%5.4,r=.045+.088*cos(j*5)**2;
    const q=burbujas[j%2];
    q.add('tor',x,y,-3.12,r,r,.024,0x69ccdb)
      .add('sph',x-r*.25,y+r*.32,-3.1,.025,.023,.023,nieve);
    reflejos.add('box',x,4.62-.3*(j%8)+.11*sin(j),-4.55,.67+.65*cos(j*3.42)**2,.027,.049,
      j%3?0x278dad:0x62b7bc,0,0,.12*cos(j));
  }
  const rayos=a.lote(g,reflejos,true),aire=burbujas.map(q=>a.lote(g,q,true));
  const sombra=a.sombra(g,0,.21,0,1.22);
  return {g,ver(cam,actor,t,u,abre){
    const x=u*3.8;
    rayos.position.x=.45*sin(t*1.27);
    for(let j=0;j<2;j++){
      aire[j].position.set(.18*sin(t*1.32+j),((t*(.41+j*.12)+j*2.7)%5.4)-2.7,-.3*j);
    }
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
// Al subir a una plataforma se mueve con su pasajero. Las tres avanzan a
// distintas alturas, se acercan a su embarcadero y suben al cruzar.
function nubes(a){
  const g=a.grupo(a.s,0,26,0),b=B(),flores=[],playa=B();
  g.visible=false;
  const fuji=G.FZ_FX2.fuji(21,11);colocar(g,fuji,0,-3.95,-24);
  for(let j=-17;j<=17;j++){
    const x=j*.87,z=-6.55+4.13*cos(j*3.72);
    playa.add('ico1',x,-1.51+.74*cos(j),z,3.1,2.49,3.43,j%3?rosa:0xffadc1);
    playa.add('ico1',x,-.82+.74*cos(j),z,2.86,1.38,3.19,j%2?0xffd8cd:0xffbad8);
  }
  b.add('cyl12',0,-.23,0,2.67,.44,2.67,laca)
   .add('cyl12',0,-.07,0,2.79,.11,2.79,oro)
   .add('cyl12',0,-.015,0,2.58,.04,2.58,nieve);
  // El fondo mantiene las tres referencias al girar la cámara. El arco
  // y la espuma son lotes independientes para poder animarlos.
  const arco=B(),bruma=B(),rio=B(),pagoda=G.FZ_FX2.pagoda(5,{body:0xd72b3e,roof:0x344362,s:1.85,wall:0xffeab1});
  colocar(g,pagoda,6.22,-.19,-8.38,.86);
  // La puerta del lago se asienta en dos pilotes con reflejo propio.
  const aguas=B();
  playa.add('box',0,-1.37,-9.2,20,1.62,7.16,0x3185a7);
  for(let j=-16;j<=16;j++){
    for(let n=0;n<5;n++)
      aguas.add('box',j*.52+.21*cos(n),-.547,-6.2-n*.61+.19*sin(j*7+n),
        .18+.41*sin(j+n)**2,.013,.061,j%3?0x58c1c6:0xf9dcca);
  }
  for(const d of [-1,1]){
    playa.add('cyl12',1.94*d,-.43,-9,.84,.44,.84,tinta);
    for(let n=0;n<13;n++)aguas.add('box',1.94*d+.07*sin(n*2.79),-.532,-8.48+.204*n,
      .31+.28*sin(n*2.39)**2,.018,.088,n%4?0xda566a:oro);
  }
  const reflejo=a.lote(g,aguas,true);
  for(let j=0;j<10;j++){
    const x=-6.51+.29*(j-5),h=2.84+.4*cos(j*.52);
    playa.add('ico',x,.45,-8,1.86,5.37+sin(j*.8),2.4,0x497083)
      .add('ico1',x,h,-7.84,1.37,1.11,1.56,j%2?0x50a884:0x72b967);
    if(j>1&&j<8){
      rio.add('box',x,.62,-6.71,.314,4.32,.27,j%2?0x9eeaff:0x56bef4);
      for(let i=0;i<4;i++)bruma.add('sph',x,.19*sin(j+i),-6.31+i*.17,.74,.514,.59,i%2?celeste:0xffffff);
    }
  }
  for(const d of [-1,1]){
    playa.add('cyl12',1.94*d,1.55,-9,.47,5.34,.47,laca)
      .add('cyl12',1.94*d,.49,-9,.58,1.13,.58,tinta)
      .add('box',1.94*d,3.89,-9,.61,.28,.61,oro);
    for(let j=0;j<9;j++){
      const x=d*(.175+.35*j),y=4.28+.35*(j/8)**3;
      playa.add('box',x,y,-9,.39,.216,.71,mar,0,0,d*(j/8)**2*.36)
        .add('box',x,y-.18,-9,.39,.158,.61,laca,0,0,d*(j/8)**2*.36);
    }
  }
  playa.add('box',0,3.42,-9,5.84,.21,.44,laca)
    .add('box',0,3.79,-8.67,.61,1,.14,oro);
  for(let j=0;j<7;j++){
    const r=3.86+.31*j,c=[0xff476a,0xff9f39,0xffda55,0x72e1aa,0x72dbff,0x9496ef,0xd89bff][j];
    for(let i=0;i<24;i++){
      const ang=PI*(i+.5)/24;
      arco.add('box',r*cos(ang),r*sin(ang),-10.4,.31,.138*r,.144,c,0,0,ang);
    }
  }
  const arcoiris=a.lote(g,arco,true),espuma=a.lote(g,bruma,true);
  a.lote(g,rio,true);
  for(const d of [-1,1,0]){
    const f=a.grupo(g),c=B();
    for(let j=0;j<5;j++){
      const t=j*2*PI/5;
      const tono=!d?(j%2?0x64debe:0x8af7c2):d<0?(j%2?0x5abff6:0xa3f8fb):(j%2?0xffaf54:0xffda73);
      c.add('sph',.64*cos(t),-.168,.64*sin(t),1.38,.33,1.07,tono,-t)
        .add('sph',.64*cos(t),-.244,.64*sin(t),1.41,.33,1.104,!d?0x137d83:d<0?0x115487:0xba2654,-t);
    }
    c.add('cyl12',0,-.02,0,1.08,.088,1.08,oro);
    for(const k of [-1,1]){
      c.add('cyl',k*.88,.439,-.422,.066,1.24,.066,tinta);
      farol(c,k*.88,1.26,-.422,.73,!d?0x94ffbd:d<0?celeste:oro);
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
    const d=op===2?0:op===0?-1:1;
    reflejo.position.x=.086*sin(1.58*t);
    arcoiris.position.y=-5.89*(1-vuelo);
    arcoiris.visible=vuelo>.022;
    espuma.position.set(.14*cos(t*1.3),.16+.14*sin(t*4),.12*cos(t*3));
    let px=0,py=0,pz=0;
    for(let j=0;j<3;j++){
      const dir=j===2?0:j?1:-1,c=flores[j],u=j===op?vuelo:0;
      const arco=sin(PI*u);
      const lateral=dir*(2.86+.26*cos(2*t+j)+arco*.47+u*.46);
      c.position.set(lateral,(j===2?.72:.42)+.31*sin(2*t+j)+u*1.52+.51*arco,(j===2?-4.41:-1.48)-.29*cos(1.6*t)-u*(j===2?1.73:3.28));
      c.rotation.y=.18*sin(t*1.43+j);
      if(j===op){
        px=c.position.x*salto;py=(c.position.y+.031)*salto;pz=c.position.z*salto;
      }
    }
    actor.position.set(px,26.012+py+1.37*sin(PI*salto),pz);
    actor.rotation.y=(d*1.96||PI)*sin(PI*salto)+.32*sin(PI*vuelo);
    sombra.position.set(px,py+.024,pz);
    sombra.material.opacity=.38*(1-.92*sin(PI*salto));
    const giro=sin(PI*vuelo),direccion=d||1;
    const ancho=ease(.89,1.54,cam.aspect);
    const rx=px+.22*cos(t*.69)+direccion*(giro*2.26+salto*.13);
    a.camara(cam,rx,29.73+py-1.86*vuelo,pz+7.46-.51*salto-.81*vuelo+2.47*ancho,
      px+.74*d*salto,27.15+py+.42*giro,-.87+pz,43-2*salto);
    // Reducir el tamaño de los pétalos que crucen la línea entre la
    // cámara y la cara. La hélice puede envolver la flor sin tapar los ojos.
    const altura=actor.position.y-26+1.05;
    for(let j=0;j<lluvia.count;j++){
      const v=(j*.31469+t*.247)%1,ang=j*3.676+v*3.31;
      const r=v*(3.1+6.8*(j%9)/9);
      const cinta=sin(PI*vuelo)*(j%3===0?1:0);
      tmp.position.set(cos(ang)*r,6.23+1.24*sin(ang)+1.13*sin(v*PI*1.5)-7.01*v,-17+v*20.21);
      if(cinta){
        const th=v*PI*4+vuelo*7;
        tmp.position.x=mezcla(tmp.position.x,px+2.34*cos(th),cinta);
        tmp.position.y=mezcla(tmp.position.y,py-1.38+3.48*v,cinta);
        tmp.position.z=mezcla(tmp.position.z,pz+2.49*sin(th),cinta);
      }
      tmp.rotation.set(ang+4*t,ang,t*3+ang);
      const q=Math.min(1,Math.max(0,(tmp.position.z-pz)/(cam.position.z-pz)));
      const x=tmp.position.x-mezcla(px,cam.position.x,q),y=tmp.position.y-mezcla(altura,cam.position.y-26,q);
      const k=(.09+.11*(j%13)/13)*ease(.86,1.44,Math.hypot(x,y,Math.min(0,tmp.position.z-pz)));
      tmp.scale.set(k,.18*k,1.73*k);tmp.updateMatrix();
      lluvia.setMatrixAt(j,tmp.matrix);
    }
    lluvia.instanceMatrix.needsUpdate=true;

  }};
}
// Bajo los arces de Ginkaku-ji y en el bosque de Kasuga. No se desembarca
// en otra casilla ni se cambia la distancia de nadie al goshuin.
function mercado(S,i,id){
  if(localStorage.kFzRutas==='0')return;
  const p=S.pl[i],noche=id==='kasuga';
  const descuento=S.mec?.pasajes?.itinerario?.canje?1:0;
  const costes=[7,14,0,(noche?3:4)-descuento],articulos=['dado2','lento'];
  const atributo=noche?'abrigoRuta':'impulsoRuta';
  const talisman=noche?'Amuleto de luz':'Amuleto de viento';
  const efecto=noche?'Te salva de la próxima casilla roja.':'Tu próximo dado normal avanza dos pasos más.';
  const posibleTalisman=()=>!p[atributo]&&p.f>=costes[3];
  const posible=k=>p.f>=costes[k]&&p.items.length<3;
  const reserva=G.FZ_PRECIO_SELLO(S);
  const puedeDoble=posible(0)&&p.f>=reserva+costes[0];
  const puedeLento=posible(1)&&p.f>=reserva+costes[1];
  const lento=puedeLento&&p.items.includes('dado2')&&!p.items.includes('lento');
  const plan={
    texto:'Tienes '+p.f+' fichas. '+(noche?'Luz evita una roja.':'Viento suma 2 al dado normal.')+
      (p.items.length>=3?' La bolsa está llena.':' Doble tira dos dados. Lento elige la cara.'),
    opciones:['Doble · 7','Lento · 14','Volver gratis',(noche?'Luz · ':'Viento · ')+costes[3]],
    bloqueos:[!posible(0),!posible(1),false,!posibleTalisman()],
    auto:lento?1:puedeDoble?0:posibleTalisman()&&p.f>=reserva+costes[3]?3:2,
    resultados:['Dado doble en la bolsa','Dado lento en la bolsa','Paseo entre faroles',talisman+' · '+(noche?'evita una roja':'+2 al dado normal')]
  };
  return {id:'mercado',plan,noche,talisman,efecto,
    clave:((S.mec.rito?.semilla??0)>>>0)%3, rebajar(){
      costes[3]--;plan.bloqueos[3]=!posibleTalisman();
      plan.opciones[3]=(noche?'Luz · ':'Viento · ')+costes[3];
    },yaTiene:!!p[atributo],saldo:p.f,lleno:p.items.length>=3,costes,crear:(_,T,s)=>flotante(T,s,noche),
    ficha:['舟',noche?'Lago de las luciérnagas':'Estanque de los arces','Sigue las barcas del mercado',null,'Mercado flotante','Dos barcas y un amuleto'],
    comprar(k){
      if(k===2)return true;
      if(k===3){
        if(!posibleTalisman())return false;
        p[atributo]=true;
      }else{
        if(!articulos[k]||!posible(k))return false;
        p.items.push(articulos[k]);
      }
      p.f-=costes[k];p.sx.spent=(p.sx.spent||0)+costes[k];return true;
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
  if(!plan.bloqueos[0]||!plan.bloqueos[3]){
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
  // La reliquia se guarda en el torii central. Se puede visitar aunque
  // la bolsa esté llena, se equipa directamente si se acepta la compra.
  const talisman=a.grupo(),nudo=B(),adorno=B();
  nudo.add('box',0,0,0,1.06,1.37,.168,noche?0x166250:0xba3347)
    .add('box',0,-.01,.083,.934,1.25,.036,oro)
    .add('box',0,-.01,.108,.871,1.19,.046,noche?0x095253:0x96234f);
  for(const d of [-1,1]){
    nudo.add('tor',.139*d,.72,0,.276,.24,.31,oro,0,0,d*.31)
      .add('box',.1*d,-.814,0,.056,.3,.09,oro);
    nudo.add('tcyl',.103*d,-1.08,0,.169,.284,.188,laca);
    if(noche)adorno.add('sph',.155*d,.108,.18,.315,.497,.102,celeste,0,0,-d*.47);
    else for(let j=0;j<2;j++)adorno.add('box',j*.294-.136,.149*d,.175,.356,.104,.111,oro,0,0,-d*.77);
  }
  if(noche)adorno.add('sph',0,-.123,.22,.27,.456,.19,0xffec88)
    .add('sph',0,.14,.214,.243,.247,.154,tinta);
  a.lote(talisman,nudo);const adornoVivo=a.lote(talisman,adorno,true);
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
  // Faroles flotantes, cada corriente se mueve junto con su reflejo.
  const flotilla=[-1,1].map(d=>{
    const f=B();
    for(let j=0;j<13;j++){
      const x=d*(1.72+j*.66),z=-6.85+2.39*sin(j*7.39+d);
      const color=[0xff996d,0xffd582,0xff95a2][j%3];
      f.add('box',x,.091,z,.42,.106,.42,teca)
       .add('box',x,.318,z,.31,.407,.31,color)
       .add('box',x,.526,z,.348,.04,.348,laca)
       .add('sph',x,.314,z+.157,.125,.181,.022,nieve);
      for(let k=1;k<5;k++)f.add('box',x+.052*sin(j+k),.029,z+.225*k,.31-.049*k,.009,.08,k===1?nieve:color);
    }
    return a.lote(canal,f,true);
  });
  function ver(cam,actor,t,u,z=0,visita=0){
    flotilla[0].position.x=.52*sin(t*.54);flotilla[1].position.x=.48*cos(t*.64);
    const x=4.1*u,v=sin(t*2.43),avanza=z-1.68*visita;
    talisman.position.set(.89*visita,1.85+.12*sin(t*1.8),-6.68+3.96*visita);
    talisman.rotation.y=.28*sin(t*1.42)+z*1.36;
    tras.position.x=-1.57*u;reflejo.position.x=.17*sin(t*2);
    luzViva.position.set(.22*sin(t),.18*sin(t*1.6),.32*cos(t));
    for(const [j,{g,mueve}] of barcas.entries()){
      const d=j?1:-1;
      g.position.set(d*3.31,.081*sin(t*1.75+d),-2.58+.21*sin(t+d));
      g.rotation.z=.024*sin(2*t+d);mueve(t+d,-.22*d);
    }
    barco.position.set(x*.574-.77*visita,.083*v,1.15+avanza);
    barco.rotation.y=.23*sin(PI*u);
    actor.position.copy(barco.position);actor.position.y+=.512;
    actor.rotation.y=.41*u+.19*sin(t*1.39)+.59*visita;
    ondas.position.set(barco.position.x,.046,barco.position.z);
    ondas.children.forEach((o,k)=>{
      const w=(t*.62+k/3)%1;
      o.material.opacity=(1-w)*.63;o.scale.set(1.53+1.11*w,.7+w*.95,1);
    });
    a.camara(cam,x*.69,3.24,7.94+avanza+2.36*(1-Math.abs(u))-3.18*visita,x*.76,1.43,-.67+avanza,42);
  }
  return {ver,celebrar(t){
    talisman.scale.setScalar(1+.32*sin(t*PI));
    adornoVivo.rotation.y=2*PI*ease(0,1,t);
  },frame(t,op,cam,actor){ver(cam,actor,t*8,op===0?-1:op===1?1:0,7*(1-ease(0,.5,t)));}};
}
// Control de la travesía. La pausa, el mando y la franja de botones son los
// del juego. Cambiar de puerta no confirma la recompensa ni gasta fichas.
function ampliar(p,base,T,s){
  // El modo ligero recorre el mismo árbol de decisiones sin crear mallas.
  const a=s?utiles(T,s):null,id=p.id,plan=p.plan,viaje=p.bitacora={visitas:[]};
  const previos=s?.children.filter(o=>!o.isLight);
  let sala,actual=0,salto=0,fin=0,velo=0,reloj=0,cam,actor;
  let vagon=0,acompanan,visita=0,cristal,eco,flor=0,desvio,gatito;
  const nuevo=G.FZ_HORIZONTE&&localStorage.kFzHorizonte!=='0';
  // Conservar únicamente las últimas paradas. Visitar cien veces la sala
  // no aumenta el tamaño de la partida ni vuelve a repartir el premio.
  const guardar=op=>{
    actual=op===3?0:op?1:-1;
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
    if(desvio){desvio.ver(cam,actor,t,fin);return;}
    if(id==='mercado'){
      base.ver(cam,actor,t,actual,fin*4.61,visita);return;
    }
    if(id==='espejo'&&sala){
      if(cristal)sala.ver(cam,actor,t,fin);
      else sala.ver(cam,actor,t,actual,fin);
      return;
    }
    if(id==='floracion'&&sala){
      sala.ver(cam,actor,t,flor,salto,fin);return;
    }
    if(id==='nocturno'&&sala){
      sala.ver(cam,actor,t,fin);return;
    }
    if(id==='nocturno'&&acompanan){
      const k=.6+Math.abs(vagon)*.236;
      base.frame(k,vagon<0?0:1,cam,actor);
      if(Math.abs(vagon)>.83)actor.rotation.y=(vagon<0?-1:1)*.52;
      acompanan.guias.forEach((f,j)=>f(t+j,j?-.62:.62));
      acompanan.aves.forEach((f,j)=>f(t+j));
      if(gatito){
        gatito.raiz.visible=Math.abs(vagon)>.48;
        gatito.mover((vagon<0?-1:1)*5.91,.07,-1.78,(vagon<0?1:-1)*.46,t);
      }
    }
  }
  const cortina=async(e,crear)=>{
    if(!a)return e.listo();
    let listo=false;
    return e.mover(840,t=>{
      velo=sin(PI*t);
      if(t>=.5&&!listo){
        listo=true;
        if(sala)sala.g.visible=false;
        sala=crear();entrar();
      }
    });
  };
  async function reflejo(e,op){
    const anterior=sala,clave=claves[p.clave];
    e.rotulo('El espejo de las carpas','Lee de derecha a izquierda');
    // Si se regresa al acertijo, se reutiliza su única escena.
    if(!await cortina(e,()=>{
      if(!eco)eco=camaraEco(a,clave);
      cristal=eco;
      return eco;
    }))return -1;
    // El texto ofrece la misma pista que los discos aunque se esté jugando
    // con movimiento reducido o se distinga mal alguno de los tres colores.
    if(sala)sala.paso=0;
    const serie=clave.map(k=>sellos[k]).join(' · ');
    const opciones=sellos.map((_,i)=>ficha(i));
    let intentos=0,acierto=false;
    for(let paso=0;paso<2;paso++){
      const respuesta=clave[2-paso],orden=paso?'segundo':'primero';
      let escogido=-1;
      while(escogido!==respuesta){
        const pista=escogido<0?'¿Cuál es el '+orden+' al revés?':'Prueba con '+sellos[respuesta]+'.';
        const h=await menu(e,'Reflejo '+(paso+1)+' de 2',serie+'. '+pista,[...opciones,'Volver'],respuesta);
        if(!e.listo()||h<0)return -1;
        if(h===3)break;
        escogido=h;
        intentos=Math.min(255,intentos+1);
        if(h===respuesta){
          if(sala)sala.paso=paso+1;
          e.util?.bell?.(paso?920:710,0,.47,.043);
          if(!await e.mover(145,()=>{}))return -1;
          e.rotulo('El espejo de las carpas',paso?'¡Se abrió el paso del viento!':'¡Bien! Ahora, el siguiente');
        }
      }
      if(escogido!==respuesta)break;
      if(paso===1)acierto=true;
    }
    viaje.reflejo={clave:p.clave,intentos,acierto};
    if(acierto){
      const extra=nuevo?['Tercer sello']:[];
      const q=await menu(e,'La carpa del viento','Cada jugador suma 2 a su próximo dado normal. El efecto no se acumula.',
        ['Aceptar el viento','Volver a la sala',...extra],0);
      if(!e.listo()||q<0)return -1;
      if(!q){guardar(2);return 2;}
      if(q===2){
        const ultimo=clave[0];
        const k=await menu(e,'El sello que falta',serie+'. ¿Cuál queda sin tocar? Abre una bendición según tus sellos.',
          [...opciones,'Volver'],ultimo);
        if(!e.listo()||k<0)return -1;
        if(k===3){
          if(!await cortina(e,()=>{cristal=null;return anterior;}))return -1;
          return op;
        }
        if(k===ultimo){
          if(sala)sala.paso=3;
          e.rotulo('Tres sellos de oro','Las carpas vuelven al lago');
          e.util?.bell?.(1020,.08,.77,.041);
          if(!await e.mover(840,t=>{if(sala)sala.corona=ease(0,1,t);}))return -1;
          const otorgar=await menu(e,'La bendición del lago','Si tienes menos sellos que el líder, sumas 2 al dado normal. Si lideras, evitas una roja.',
            ['Aceptar','Viento para todos'],0);
          if(!e.listo()||otorgar<0)return -1;
          if(!otorgar){
            plan.opciones.push('La bendición del lago');plan.resultados.push('Protección para los líderes y viento para los demás');
            viaje.corona=true;guardar(3);return 3;
          }
        }else{
          e.rotulo('Era '+sellos[ultimo].toLowerCase(),'Aún tienes el viento de las carpas');
          if(!await e.mover(1350,()=>{}))return -1;
        }
        guardar(2);return 2;
      }
    }
    if(!await cortina(e,()=>{cristal=null;return anterior;}))return -1;
    return op;
  }
  async function pabellon(e){
    // Un solo reparto al salir. La galería anterior se puede recorrer en
    // instalaciones que habilitan los acertijos de forma explícita.
    if(localStorage.kFzAcertijos!=='1'){
      if(p.impulso){
        plan.opciones.push('Viento · +2 pasos');
        plan.bloqueos.push(false);
        plan.resultados.push('Viento · +2 al próximo dado normal');
      }
      const op=await menu(e,'El regalo de las carpas',
        'Para todos. La perla evita una roja.'+(p.impulso?' El viento suma 2 al próximo dado normal.':''),
        plan.opciones,plan.auto,plan.bloqueos);
      if(!e.listo()||op<0||plan.bloqueos[op]||!plan.opciones[op])return -1;
      guardar(op);
      e.rotulo(plan.resultados[op],'El pabellón invertido');
      if(op===2)return op;
      if(!await cortina(e,()=>galerias(a)))return -1;
      return op;
    }
    const puertas=['Sala de la perla','Sala del cofre'];
    let op=await menu(e,'El pabellón invertido','Elige una puerta. Podrás visitar la otra sala.',puertas,plan.auto);
    if(!e.listo()||op<0)return -1;
    guardar(op);
    e.rotulo(puertas[op],'Dentro del pabellón');
    if(!await cortina(e,()=>galerias(a)))return -1;
    plan.opciones.push('El acertijo');plan.resultados.push('Viento · +2 al dado normal');
    plan.bloqueos.push(!p.impulso);
    while(e.listo()){
      const opciones=[op?'Abrir el cofre':'Tomar la perla',op?'Ir a la perla':'Ir al cofre'];
      if(p.impulso)opciones.push('El acertijo');
      const eleccion=await menu(e,puertas[op],op?'El cofre reparte 2 fichas a cada jugador.':
        plan.bloqueos[0]?'Todos tienen protección. Visita el cofre.':'La perla evita una casilla roja a cada jugador.',
        opciones,plan.bloqueos[op]?1:0,[plan.bloqueos[op],plan.bloqueos[1-op]]);
      if(!e.listo()||eleccion<0)return -1;
      if(!eleccion)return op;
      if(eleccion===2){
        const k=await reflejo(e,op);
        if(k!==op)return k;
        e.rotulo(puertas[op],'Dentro del pabellón');
        continue;
      }
      op=1-op;const antes=actual;
      e.rotulo(puertas[op],'Cruzando el corredor de las carpas');
      if(!await e.mover(1760,t=>actual=antes*(1-2*ease(0,1,t))))return -1;
      guardar(op);
      e.rotulo(puertas[op],'Dentro del pabellón');
    }
  }
  // El tablero comparte el orden de tres puentes. Sobre la ballena cada
  // cruce de corriente mueve dos o tres losas del circuito y da una pista.
  // Sólo se confirman los efectos al desembarcar con el último botón.
  async function circuito(e,orden,nombres){
    e.rotulo('Sora, la ballena del cielo','Una vuelta por las siete estrellas');
    if(!await cortina(e,()=>desvio=G.FZ_HORIZONTE.ballena(a)))return -1;
    const recorrido=viaje.ballena={rumbos:[],aciertos:0};
    e.util?.tone?.(146,0,.89,'sine',.055,329);
    e.util?.noise?.(.04,1.44,.049,920);
    if(!await e.mover(1840,t=>{if(desvio)desvio.entrada=ease(0,1,t);}))return -1;
    const paradas=[0,2,5,7],inicio=orden[0];
    const opciones=['Por la izquierda','Por la derecha','Aterrizar'];
    const ordenViento=[[0,1,0],[1,0,1],[1,1,0],[0,0,1],[0,1,1],[1,0,0]][p.clave];
    for(let j=0;j<3;j++){
      const direccion=ordenViento[j],lado=direccion?'derecha':'izquierda';
      const texto=['Una brisa viene de la ','La corriente gira a la ','El sol te guía a la '][j];
      if(desvio)desvio.guia=direccion?1:-1;
      e.rotulo('Sobre el Fuji',paradas[j]+' de 7 losas · '+recorrido.aciertos+' aciertos');
      const r=await menu(e,'Corriente '+(j+1)+' de 3',texto+lado+'. Sigue las tres para ganar viento para todos.',opciones,direccion);
      if(!e.listo()||r<0)return -1;
      if(r===2)break;
      recorrido.rumbos.push(r);
      if(desvio){
        if(j===0)desvio.lado=r?-1:1;
        desvio.inclina=r?1:-1;desvio.guia=0;
      }
      if(r===direccion)recorrido.aciertos++;
      e.rotulo(r===direccion?'¡Corriente a favor!':'¡Sora endereza el rumbo!',paradas[j+1]+' de 7 losas');
      e.util?.noise?.(.04,.87,.045,1620);
      if(r===direccion)e.util?.bell?.(730+140*j,.1,.57,.038);
      if(!await e.mover(j===1?1750:1370,t=>{
        if(!desvio)return;
        desvio.vuelo=mezcla(paradas[j],paradas[j+1],ease(0,1,t))/7;
        desvio.curva=sin(PI*t)*desvio.inclina;
      }))return -1;
    }
    if(desvio)desvio.guia=0;
    if(recorrido.aciertos===3){
      e.rotulo('¡Las siete estrellas!','+2 al próximo dado normal de cada jugador');
      e.util?.bell?.(1150,0,.75,.043);
      if(desvio)desvio.aciertos=3;
    }
    let siguiente=0;
    if(p.disponibles>2){
      siguiente=await menu(e,'Primero, '+nombres[inicio],'¿Qué puente quieres abrir dos rondas después?',
        [nombres[orden[1]],nombres[orden[2]]],0);
      if(!e.listo()||siguiente<0)return -1;
    }
    viaje.puentes=siguiente?[inicio,orden[2],orden[1]]:orden;
    plan.resultados[inicio]=nombres[inicio]+(recorrido.aciertos===3?' · +2 al dado normal para todos':' · Puente abierto');
    return inicio;
  }
  // Hay dos oficios en el barrio. El trío de dango se lee también en
  // texto para jugar sin colores. No se puede pedir dos veces el regalo.
  async function callejon(e,op){
    e.rotulo('Huellas de oro','Sigue a Mikan por el callejón');
    if(!await cortina(e,()=>desvio=G.FZ_HORIZONTE.barrio(a,farol,sello,p.bordado)))return -1;
    const paso=viaje.gatos={tiendas:[],aciertos:0,premio:0};
    e.util?.tone?.(810,.12,.14,'sine',.03,1030);
    e.util?.tone?.(1030,.26,.28,'sine',.03,620);
    if(!await e.mover(1830,t=>{if(desvio)desvio.entrada=ease(0,1,t);}))return -1;
    const puestos=['Dulces de Mochi','Telas de Tama','Ir al tren'];
    let actual=0;
    for(let etapa=0;etapa<2;etapa++){
      e.rotulo('El barrio de los gatos',etapa?'Ya visitaste '+puestos[paso.tiendas[0]]:'Dos puestos, dos encargos');
      const otraPista=paso.aciertos?'Resuelve el segundo encargo para elegir un amuleto en vez de fichas.':
        op===p.acierto?'Puedes ayudar en el otro puesto. Conservas las 2 fichas del tren.':
        'Aún puedes ganar 1 ficha para todos si aciertas en el otro puesto.';
      const sitio=await menu(e,'¿A quién ayudas?',etapa?otraPista:
        '¡Los gatos preparan una fiesta! Dos aciertos permiten cambiar el premio del tren por un amuleto para todos.',
        puestos,etapa?1-paso.tiendas[0]:0,[paso.tiendas.includes(0),paso.tiendas.includes(1),false]);
      if(!e.listo()||sitio<0)return -1;
      if(sitio===2)break;
      const lado=sitio?1:-1;
      paso.tiendas.push(sitio);
      e.rotulo(puestos[sitio],sitio?'El telar de los deseos':'Tres bolitas de arroz');
      if(!await e.mover(etapa?1900:1250,t=>{if(desvio)desvio.puesto=mezcla(actual,lado,ease(0,1,t));}))return -1;
      actual=lado;
      const opciones=sitio?sellos.map((_,j)=>ficha(j)):['Rosa','Blanco','Verde'];
      const respuesta=sitio?p.bordado:p.clave;
      const pista=['Es una media luna','Tiene cinco pétalos','Tiene ocho rayos'][p.bordado];
      const pregunta=sitio?'Busca el dibujo de la medalla grande. '+pista+'.':
        'Hay tres dulces de izquierda a derecha. ¿De qué color es '+['el primero?','el del centro?','el último?'][p.clave];
      const k=await menu(e,sitio?'Busca mi bordado':'Dango para tres',pregunta,opciones,respuesta);
      if(!e.listo()||k<0)return -1;
      if(k===respuesta){
        paso.aciertos++;
        e.rotulo('¡Arigatō!','Gracias por ayudar');
        e.util?.bell?.(842,.02,.54,.036);
        if(!await e.mover(980,t=>{if(desvio)desvio.fiesta=sin(t*PI);}))return -1;
      }else{
        e.rotulo('Mikan te da una pista',sitio?pista+' · '+sellos[p.bordado]:['El primero es rosa','El del centro es blanco','El último es verde'][p.clave]);
        if(!await e.mover(1570,()=>{}))return -1;
      }
    }
    if(!await e.mover(1250,t=>{if(desvio)desvio.puesto=actual*(1-ease(0,1,t));}))return -1;
    viaje.muelle='gatos';viaje.auxilio=paso.aciertos>0;
    const premio=op===p.acierto?2:viaje.auxilio?1:0;
    if(paso.aciertos===2){
      e.rotulo('La fiesta de los gatos','Un regalo para todos');
      const q=await menu(e,'Regalo de Mikan','Elige viento (+2 al próximo dado normal), luz (evita una roja) o las fichas del tren. Los poderes no se acumulan.',
        ['Viento','Luz',premio+(premio===1?' ficha':' fichas')],2,[!p.viento,!p.luz,false]);
      if(!e.listo()||q<0)return -1;
      paso.premio=[1,2,0][q];
    }
    plan.resultados[op]=paso.premio?['','Viento para todos · +2 al dado','Luz para todos · evita una roja'][paso.premio]:
      premio?'Premio del tren · +'+premio+' para todos':'Hasta pronto, Mikan';
    return op;
  }
  async function correo(e,op){
    const buho=!op,nombre=buho?'Yoru, el búho':'Umi, la golondrina';
    const sitio=buho?'Isla de las flores':'Isla de los faros';
    const historia=buho?'Mamá espera en el buzón del sol. ¿Le mandas mi carta?':'Mi hermano olvidó su mapa. ¡Su faro tiene un sol!';
    const relato=buho?'Mi abuela cultiva flores. ¿Le das mi carta?':'Mi hermana cuida el faro de la luna. ¿Le llevas su mapa?';
    const k=p.clave,signos=buho?[1,2]:[0,2];
    e.rotulo(sitio,nombre);
    if(!await cortina(e,()=>parada(a,buho,k)))return -1;
    let error=false;
    while(e.listo()){
      const texto=error?'Mi carta lleva el sello de '+sellos[signos[k]].toLowerCase()+'. ¡Busca ese dibujo!':k?historia:relato;
      const accion=await menu(e,'¿A qué buzón va?',texto,[...signos.map(ficha),'Volver al tren'],k);
      if(!e.listo()||accion<0)return -1;
      if(accion===2||accion===k){
        viaje.auxilio=accion===k;
        viaje.muelle=buho?'flores':'faros';
        viaje.carta={sello:k,entregada:viaje.auxilio};
        if(op!==p.acierto)plan.resultados[op]=viaje.auxilio?'Correo entregado · +1 para todos':'Otra vez será';
        else plan.resultados[op]=(viaje.auxilio?'Correo entregado':'Billete correcto')+' · +2 para todos';
        if(viaje.auxilio)e.util?.bell?.(970,.12,.62,.054);
        return op;
      }
      error=true;
      e.rotulo(sitio,'Ese es otro buzón. ¡Mira la pista!');
    }
    return -1;
  }
  async function ultimoTren(e){
    const nombres=['Mio, la liebre','Don, el mapache'];
    if(a){
      const g=a.grupo();
      if(nuevo){gatito=G.FZ_HORIZONTE.vecino(a,g,0);gatito.raiz.scale.setScalar(.57);}
      acompanan={g,guias:[guia(a,g,-6.43,.057,-2.65,true,.91),guia(a,g,6.43,.057,-2.65,false,1)],
        aves:[mensajero(a,g,-4.26,.061,-2.47,true,.94),mensajero(a,g,4.26,.061,-2.47,false,.94)]};
    }else plan.texto=p.ficha[2]+'. Si aciertas, todos ganan 2 fichas.';
    let op=await menu(e,p.ficha[4],plan.texto,plan.opciones,plan.auto);
    while(e.listo()&&op>=0){
      const desde=vagon,hasta=op?1:-1;
      e.rotulo(plan.opciones[op],'Busca a '+nombres[op]);
      if(!await e.mover(desde?2360:1410,t=>vagon=mezcla(desde,hasta,t)))return -1;
      guardar(op);
      const acierta=op===p.acierto;
      e.rotulo(nombres[op],acierta?'Tu billete coincide':'Tu billete es del otro vagón');
      const pasajero=op?'Umi lleva mapas a la isla de los faros.':'Yoru lleva cartas a la isla de las flores.';
      const gato=nuevo?['Seguir al gato']:[];
      const decide=await menu(e,'¿Dónde te bajas?',acierta?'Todos ganan 2 fichas. '+pasajero:
        'Cambia de vagón o ayuda en el puerto o la isla para ganar 1 ficha por persona.',
        [p.medusas?'Rescatar a la medusa':'Encender faroles',op?'Ir a la luna':'Ir al sol',op?'Isla de Umi':'Isla de Yoru',...gato],0);
      if(!e.listo()||decide<0)return -1;
      if(decide===3)return callejon(e,op);
      if(decide===2)return correo(e,op);
      if(decide===0)break;
      op=1-op;
    }
    if(!e.listo()||op<0)return -1;
    const medusas=p.medusas;
    const sitio=medusas?'Bahía de las medusas':'Puerto de los faroles';
    e.rotulo(sitio,medusas?'Una cría se ha perdido':'La luz del puerto se apaga');
    if(!await cortina(e,()=>muelle(a,medusas)))return -1;
    // La decisión ya se tomó en el tren. Dejar que se vea el rescate.
    if(!await e.mover(710,()=>{}))return -1;
    viaje.auxilio=true;viaje.muelle=medusas?'bahía':'puerto';
    if(viaje.auxilio&&op!==p.acierto)plan.resultados[op]='Gracias por ayudar · +1 para todos';
    return op;
  }
  async function cima(e){
    if(!await cortina(e,()=>nubes(a)))return -1;
    e.rotulo('Avalancha de pétalos','Elige una flor para subir');
    const nombres=['Cascada','Pagoda','Lago'];
    const destino=['a la cascada','a la pagoda','al lago'];
    const flores=['Flor azul','Flor dorada','Flor de jade'];
    plan.opciones.push('Jade · lago');
    plan.resultados.push('Paso del lago');
    const op=await menu(e,'Plataformas del Fuji','El atajo ahorra 3 pasos. Distancia hasta cada entrada',
      ['Cascada','Pagoda','Lago'].map((n,j)=>{
        const r=p.accesos?.[j];
        if(!r)return n;
        return n+' · '+(r.pasos?r.pasos+(r.pasos===1?' paso':' pasos'):'aquí')+(r.coste?' · peaje '+r.coste:'');
      }),p.cercano??plan.auto);
    if(!e.listo()||op<0)return -1;
    flor=op;
    guardar(op);e.util?.noise?.(0,.55,.056,1890);
    if(!await e.mover(940,t=>salto=ease(0,1,t)))return -1;
    while(e.listo()){
      const k=flor,alternar=k===2?[0,1]:[1-k,2];
      const orden=[k,...alternar];
      e.rotulo(flores[k],'Paso '+destino[k]+' gratis para todos');
      const etapas=orden.slice(0,Math.ceil(p.disponibles/2)).map(j=>nombres[j]);
      const cambiar=await menu(e,'¿Abrimos el paso?',etapas.join(' · ')+'. Cada puente dura hasta 2 rondas.',
        ['Abrir el paso','Ir '+destino[alternar[0]],'Ir '+destino[alternar[1]],...(nuevo?['Subir a la ballena']:[])],0);
      if(!e.listo()||cambiar<0)return -1;
      if(cambiar===3)return circuito(e,orden,nombres);
      if(!cambiar){
        viaje.puentes=orden;
        e.util?.noise?.(0,1.67,.064,1770);
        return k;
      }
      if(!await e.mover(1610,t=>{
        if(t>=.5)flor=alternar[cambiar-1];
        salto=ease(0,1,Math.abs(t*2-1));
      }))return -1;
      guardar(flor);
    }
    return -1;
  }
  async function comprar(e){
    e.rotulo('Mercado flotante',p.noche?'Barcas de Kasuga':'El canal de los arces');
    while(e.listo()){
      const k=await menu(e,'Elige una parada',plan.texto,['Roja · doble','Verde · lento','Salir gratis',p.talisman],plan.auto);
      if(!e.listo()||k<0)return -1;
      if(k!==3){
        const resultado=await dadosBarca(e,k);
        if(resultado!==3)return resultado;
        const salida=actual;
        if(!await e.mover(900,t=>actual=salida*(1-ease(0,1,t))))return -1;
      }
      e.rotulo(p.talisman,'El secreto del torii');
      e.util?.noise?.(0,.82,.049,1470);
      if(!await e.mover(1570,t=>visita=ease(0,1,t)))return -1;
      const aviso=p.yaTiene?'Ya tienes este poder.':plan.bloqueos[3]?'Te faltan fichas.':'Te quedan '+(p.saldo-p.costes[3])+' fichas si compras.';
      const reto=nuevo&&!viaje.canje&&!p.yaTiene;
      const q=await menu(e,p.talisman,p.efecto+' '+aviso,
        ['Comprar · '+p.costes[3],'Ver barcas','Salir gratis',...(reto?['Ganar descuento']:[])],0,[plan.bloqueos[3],false,false]);
      if(!e.listo()||q<0)return -1;
      let confirma=q;
      if(q===3){
        const clave=p.clave;
        const pista=['Es de noche. Solo se ve media cara.','Tengo pétalos y atraigo abejas.','Doy luz durante el día.'][clave];
        const j=await menu(e,'Adivina y ahorra una ficha',pista+' El descuento vale para todos.',[...sellos.map((_,k)=>ficha(k)),'Volver'],clave);
        if(!e.listo()||j<0)return -1;
        if(j===clave){
          p.rebajar();viaje.canje=true;
          e.util?.bell?.(765,.02,.55,.04);
          e.rotulo('El mercado celebra','Una ficha menos en cada amuleto');
          if(!await e.mover(730,t=>{if(base?.celebrar)base.celebrar(t);}))return -1;
        }
        const precio=p.costes[3],saldo=p.saldo-precio;
        const mensaje=j===clave?'¡Una ficha menos por amuleto! ':j===3?'':'Era '+sellos[clave].toLowerCase()+'. ';
        confirma=await menu(e,p.talisman,mensaje+(saldo<0?'Faltan fichas.':'Tras la compra te quedan '+saldo+' fichas.'),
          ['Comprar · '+precio,'Ver barcas','Salir gratis'],0,[plan.bloqueos[3],false,false]);
        if(!e.listo()||confirma<0)return -1;
      }
      if(confirma===0){guardar(3);return 3;}
      if(confirma===2)return 2;
      e.rotulo('Mercado flotante','Barcas de Don y Mio');
      if(!await e.mover(1260,t=>visita=1-ease(0,1,t)))return -1;
    }
    return -1;
  }
  async function dadosBarca(e,k){
    while(e.listo()&&k>=0&&k<2){
      const desde=actual,hasta=k?1:-1;
      e.rotulo(k?'Dado lento':'Dado doble',k?'Controla el número de tu tirada':'Tira dos dados de una vez');
      e.util?.noise?.(0,.69,.054,1360);
      if(!await e.mover(desde?1610:1180,t=>actual=mezcla(desde,hasta,ease(0,1,t))))return -1;
      guardar(k);
      const texto=plan.bloqueos[k]?p.lleno?'Tu bolsa ya tiene tres objetos.':'Faltan fichas para este dado.':'Después de comprar te quedan '+(p.saldo-p.costes[k])+' fichas.';
      const eleccion=await menu(e,k?'Barca de Mio':'Barca de Don',texto,
        [plan.opciones[k],k?'Ver doble':'Ver lento','Volver gratis','Amuleto'],0,[plan.bloqueos[k],false,false,false]);
      if(!e.listo()||eleccion<0)return -1;
      if(eleccion===0)return k;
      if(eleccion>=2)return eleccion;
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
        fin=id==='nocturno'&&!viaje.auxilio&&!desvio?0:ease(.6,.924,t);
      }
      avanzar();
      if(desvio){
        const paso=desvio.entrada!==0&&desvio.entrada!==1;
        return {walk:id==='nocturno'&&(paso||Math.abs(sin(PI*desvio.puesto))>.006),gaze:id==='nocturno'?.51:.15,velo};
      }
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
async function ligero(p,S,i,A){
  let cancelado=false,salir;
  const vivo=()=>!cancelado&&!S.st.dead&&G._fz()===S;
  const cierre=new Promise(resolve=>salir=()=>{cancelado=true;resolve(-1);});
  S.st.finTravesia=salir;
  try{
    return await ampliar(p).explorar({
      quieto:true,listo:vivo,rotulo(){},mover(ms,fn){if(!vivo())return false;fn(1);return true;},
      elegir(h,t,botones,des,auto){
        if(!vivo())return -1;
        if(!A.human(i))return auto;
        return Promise.race([cierre,A.ask('<h3>'+h+'</h3><p>'+t+'</p>',botones,des,'fz-encuentro fz-viaje-elige')]);
      }
    });
  }finally{
    if(S.st.finTravesia===salir)delete S.st.finTravesia;
  }
}
G.FZ_RUTAS={mercado,oferta,ampliar,ligero};
})();
