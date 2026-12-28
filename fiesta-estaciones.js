// Fiesta · Cuatro encuentros en las estrellas de Osaka, Kasuga y Zōjō-ji.
// Toda la animación depende del reloj del tablero. La escena del viaje se
// libera junto con sus texturas, sin pedir otro contexto ni otra sombra real.
(() => {
'use strict';
const G=K.games,{cos,sin,PI}=Math,tau=2*PI,lados=[-1,1];
const oro=0xffb42d,crema=0xffecb8,laca=0xcc2228,tinta=0x29172f,madera=0x88383b;
const B=()=>G.FZ_FX2.B();
function poner(g,o,x=0,y=0,z=0){
  o.position.set(x,y,z);g.add(o);return o;
}
function tramo(a,b,t){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
// Un solo molde para los rasgos suaves de los protagonistas. Los pinceles,
// hilos, ornamentos de laca, tejados y árboles se agrupan por material.
function utiles(a){
  const {T,s}=a, molde=new T.SphereGeometry(.5,24,16),materiales=new Map();
  a.grupo=(g,x,y,z)=>poner(g,new T.Group(),x,y,z);
  a.bola=(g,x,y,z,w,h,d,color,giro=0)=>{
    if(!materiales.has(color))materiales.set(color,new T.MeshStandardMaterial({
      color,roughness:color===oro?.41:.79,metalness:color===oro?.38:0
    }));
    const o=poner(g,new T.Mesh(molde,materiales.get(color)),x,y,z);
    o.scale.set(w,h,d);o.rotation.z=giro;return o;
  };
  a.luna=(x,y,z,r,color)=>{
    const l=poner(s,new T.Mesh(new T.CircleGeometry(r,40),new T.MeshBasicMaterial({color,fog:false})),x,y,z);
    a.luz(s,x,y,z-.2,7*r,color,.79).material.fog=false;return l;
  };
  // Brillo pintado y pupila agrupados para que al pestañear sigan al ojo.
  a.ojo=(g,x,y,z,w,h,c=0x302038)=>{
    const o=a.grupo(g,x,y,z);
    a.bola(o,0,0,0,w,h,w*.49,c);
    a.bola(o,-w*.15,h*.19,w*.21,w*.31,w*.31,w*.15,0xfffefe);
    a.bola(o,w*.17,-h*.22,w*.2,w*.135,w*.13,w*.08,0xffd58a);
    return o;
  };
  a.anillo=(g,x,y,z,r,grosor,color,arco=tau)=>{
    const o=poner(g,new T.Mesh(new T.TorusGeometry(r,grosor,6,26,arco),
      new T.MeshStandardMaterial({color,roughness:.55})),x,y,z);
    return o;
  };
  return a;
}
function cubierta(a,nieve){
  const {lote,s,azar}=a;
  const b=B();
  for(let i=0;i<40;i++){
    const z=-21+azar()*17,x=(i%2?1:-1)*(2+azar()*17),h=2.8+azar()*8;
    b.add('tcyl',x,h*.3-1,z,.54,h*.73,.54,0x442640);
    for(let j=0;j<3;j++){
      const r=h*(.65-.115*j),y=h*(.39+.16*j)-1;
      b.add('cone',x,y,z,r,h*.42,r,[0x1a2c53,0x114666,0x227881][j]);
      if(nieve)b.add('cone',x,y+.075*h,z,r*.77,h*.36,r*.77,[0x84b9eb,0xb8e5ff,0xebfaff][j]);
    }
  }
  lote(s,b);
}
// Dosel de papel y nubes de oro. El telón se abre en dos hojas pintadas.
function teatro(a,fiesta){
  const {s,lote,azar,luz}=a,b=B(),f=B(),telas=[],azul=fiesta?0x304660:0x714047;
  for(let j=0;j<23;j++){
    const z=3.52-j*.42;
    b.add('box',0,-.125,z,19,.21,.408,[0xa84736,0xb6593b,0xb8573d][j%3]);
    for(const x of lados)b.add('cyl',x*3.71,-.011,z,.065,.01,.065,oro);
  }
  b.add('box',0,2.2,-4.9,18,6,.22,azul);
  for(let j=-12;j<=12;j++){
    const x=.72*j;
    b.add('box',x,2.2,-4.7,.708,5.45,.09,j%2?0xf3a747:0xffc15e,j%2?.18:-.18);
    b.add('box',x,2.2,-4.69,.024,5.46,.19,0xb55631);
  }
  for(let j=0;j<25;j++){
    const x=azar()*14-7,y=azar()*5;
    for(let i=-1;i<=1;i++)b.add('sph',x+i*.47,y-.17*Math.abs(i),-4.53,1.01,.48,.04,i?0xffcc70:0xffdd8d);
  }
  for(const h of lados){
    for(let j=0;j<3;j++){
      const x=h*(3.52+j*.86),z=-1.74-j;
      b.add('cyl12',x,2.2,z,.4,5.8,.4,laca);
      for(const y of [.19,.62,3.82,4.06])b.add('cyl12',x,y,z,.46,.15,.46,oro);
    }
    const tela=B();
    for(let j=0;j<24;j++){
      const x=(j+.49)*h*.18,z=.11*cos(j*1.52);
      tela.add('box',x,2.82,z,.198,5.86,.22,j%2?azul:fiesta?0x192945:0xa73032);
      for(const y of [.23,.36,3.78])tela.add('box',x,y,z+.112,.2,.063,.03,oro);
    }
    for(let j=0;j<5;j++)tela.add('box',h*.76,2.35,.33,.34,.34,.04,oro,0,0,PI*(j+.5)/5);
    const m=lote(s,tela);m.position.z=-1.12;telas.push(m);
    for(let j=0;j<6;j++){
      const x=h*(2.36+j*.65),y=3.4+j*.162,z=-.8;
      f.add('sph',x,y,z,.56,.84,.56,j%2?0xff5637:0xffd781);
      for(let i=-3;i<=3;i++)b.add('cyl12',x,y+i*.1,z,.563*cos(i*.26),.014,.57*cos(i*.26),0x9d402d);
      for(const i of lados)b.add('cyl12',x,y+i*.4,z,.28,.106,.28,tinta);
      if(j<3)luz(s,x,y,z+.19,1.7,0xffaa32,.46);
    }
  }
  for(let i=-1;i<=1;i+=2){
    b.add('box',0,4.47+i*.2,-.82,12,.162,.34,laca);
    b.add('box',0,4.47+i*.2,-.616,12,.042,.034,oro);
  }
  b.add('box',0,4.44,-.8,12,.37,.26,tinta);
  lote(s,b);lote(s,f,true);
  return t=>{telas.forEach((m,j)=>m.position.x=lados[j]*3.42*tramo(.036,.295,t));};
}
function daruma(a){
  const {s,grupo,bola,anillo,ojo,lote,sombra,luz}=a,abrir=teatro(a,false);
  const altar=B();
  for(const h of lados){
    for(let j=0;j<3;j++){
      const y=.21+j*.74;
      altar.add('box',h*2.68,y-.11,-3.8,2.95,.24,.81,madera);
      altar.add('box',h*2.68,y,-3.37,2.95,.06,.06,oro);
      for(let i=0;i<4;i++){
        const x=h*(1.64+i*.674);
        altar.add('sph',x,y+.335,-3.69,.61,.65,.59,[0xff3642,0xc51835,0xffae1d,0x8730af][(i+j)%4]);
        altar.add('sph',x,y+.404,-3.43,.48,.315,.095,crema);
        for(const k of lados)altar.add('sph',x+k*.094,y+.42,-3.38,.081,.078,.025,tinta);
        altar.add('box',x,y+.341,-3.39,.121,.035,.035,tinta);
      }
    }
  }
  lote(s,altar);
  const g=grupo(s,.81,.02,-1.94),c=grupo(g);
  // Cuerpo de laca en forma de pera con bigote caligráfico.
  bola(c,0,1.16,0,2.68,2.31,2.53,0xd31224);
  bola(c,0,1.84,0,2.51,2.17,2.29,laca);
  bola(c,0,1.83,.82,2.32,1.86,.92,oro);
  bola(c,0,1.84,.86,2.21,1.73,.93,0xffe2a4);
  const rasgos=B();
  for(const h of lados){
    bola(c,h*.432,1.91,1.229,.66,.64,.197,0xfffded);
    bola(c,h*.427,2.284,1.15,.84,.138,.124,tinta,.35*h);
    bola(c,h*.805,2.385,1.024,.313,.101,.159,tinta,-.46*h);
    bola(c,h*.726,1.564,1.18,.26,.153,.096,0xf67269);
    bola(c,h*.23,1.4,1.289,.519,.099,.108,tinta,.36*h);
    for(let j=0;j<4;j++)rasgos.add('box',h*(.49+j*.112),.704,.997-.041*j,.073,.46-j*.07,.079,oro,0,.55,-h*.58);
  }
  lote(c,rasgos);
  bola(c,0,1.585,1.328,.33,.19,.13,0xea6840);
  bola(c,0,1.26,1.295,.212,.052,.037,laca);
  ojo(c,-.432,1.91,1.31,.36,.39);
  const negro=ojo(c,.432,1.91,1.31,.36,.39),dorado=ojo(c,.432,1.91,1.31,.36,.39,0xc16a07);
  anillo(c,0,.59,1.13,.26,.053,oro).rotation.x=.53;
  const pincel=grupo(c),p=B();
  p.add('cone',0,.166,0,.18,.34,.18,tinta,0,PI)
   .add('cyl12',0,.403,0,.202,.18,.202,oro)
   .add('cyl12',0,.93,0,.132,.87,.132,madera)
   .add('cyl12',0,1.38,0,.15,.13,.15,tinta);
  lote(pincel,p);
  const brillo=luz(c,.432,1.91,1.38,1.83,0xffb32e,.0);
  sombra(s,.81,.021,-1.94,5,3.3);
  return (t,op,seg)=>{
    abrir(t);
    g.rotation.y=-.25+.22*tramo(.35,.6,t);
    c.rotation.z=sin(seg*2)*.032+.223*sin(PI*tramo(.09,.42,t))+.128*sin(t*55)*sin(PI*tramo(.77,.98,t));
    const tocar=tramo(.6,.72,t),relleno=tramo(.702,.785,t),retira=tramo(.76,.855,t);
    pincel.position.set(.432+.56*(1-tocar+retira)+.075*sin(relleno*tau),1.91-.17*(1-tocar)+.062*cos(relleno*tau),1.391+.61*(1-tocar+retira));
    pincel.rotation.set(.45,0,-.58+.13*tocar);
    pincel.scale.setScalar(tramo(.28,.515,t)*(1-retira));
    brillo.material.opacity=.85*sin(PI*tramo(.77,.906,t));
    negro.visible=op===0&&relleno>0;dorado.visible=op===1&&relleno>0;
    negro.scale.setScalar(relleno);dorado.scale.setScalar(relleno);
  };
}
function shishi(a){
  const {s,grupo,bola,ojo,lote,sombra,luz}=a,abrir=teatro(a,true);
  // Shishimai. La mandíbula pivota detrás de las mejillas. Las patas
  // pisan el escenario por turnos mientras se mueve la tela verde.
  const g=grupo(s,.78,0,-2.21),cara=grupo(g),barba=grupo(cara,0,-.43,.11);
  bola(cara,0,0,0,2.62,2.07,1.68,0xc51c2a);
  bola(cara,0,-.34,.64,2.1,.783,1.34,laca);
  bola(cara,0,-.287,1.26,.854,.41,.46,tinta);
  bola(cara,0,-.195,1.42,.446,.077,.099,0xa16958);
  bola(barba,0,-.18,.44,1.987,.43,1.34,0x991c2f);
  bola(barba,0,-.08,.56,1.829,.19,1.24,tinta);
  const extremos=B(),boca=B(),patas=[],ojos=[];
  for(const h of lados){
    bola(cara,h*1.15,.714,0,.702,.932,.427,oro,-h*.626);
    bola(cara,h*1.183,.726,.105,.532,.726,.374,0xf7564b,-h*.626);
    bola(cara,h*.578,.197,.74,.994,.91,.431,oro);
    bola(cara,h*.575,.16,.818,.819,.764,.345,crema);
    ojos.push(ojo(cara,h*.54,.157,.968,.442,.5));
    bola(cara,h*.62,.642,.863,1.23,.242,.246,tinta,h*.3);
    bola(cara,h*1.071,.797,.826,.43,.197,.201,tinta,-h*.43);
    bola(cara,h*.947,-.278,.837,.384,.21,.231,0xff725c);
    for(let j=0;j<8;j++){
      const w=(j+.28)*.293;
      extremos.add('sph',h*1.38*sin(w),1.02*cos(w),-.136,.55,.53,.495,j%2?0xffdd8e:0xfff4d8);
      extremos.add('sph',h*1.07*sin(w),.98*cos(w)-.25,-.51,.49,.48,.46,oro);
    }
    for(let j=0;j<3;j++){
      boca.add('box',h*(.14+j*.267),-.02,1.122-j*.034,.241,.138,.142,crema);
      extremos.add('box',h*(.13+j*.263),-.69,1.003-j*.034,.243,.18,.172,0xffeda3);
    }
    const pata=grupo(g,h*.427,0,-.25),b=B();
    b.add('cyl',0,.432,0,.28,.659,.282,0x21324c);
    b.add('sph',0,.118,.03,.45,.233,.634,crema);
    b.add('cyl',0,.333,0,.314,.103,.314,laca);
    lote(pata,b);patas.push(pata);
    const tab=B(),x=h*2.786;
    for(const u of lados)tab.add('box',x+u*.183,.34,-1.97,.117,1.127,.151,madera,0,0,u*.614);
    tab.add('cyl12',x,1.061,-2,.997,1.135,.997,laca,0,PI*.415);
    tab.add('cyl12',x,1.18,-1.454,1.031,.135,1.036,tinta,0,PI*.415);
    tab.add('cyl12',x,1.208,-1.37,.917,.068,.917,crema,0,PI*.415);
    for(let j=0;j<12;j++)tab.add('sph',x+.481*sin(j*PI/6),1.192+.449*cos(j*PI/6),-1.374-.118*cos(j*PI/6),.074,.074,.074,oro);
    lote(s,tab);
  }
  lote(cara,extremos);lote(barba,boca);
  const seda=grupo(g,0,.633,-.282);
  bola(seda,0,.2,0,1.891,1.166,1.222,0x077461);
  const cascabel=grupo(seda,0,.03,.6);
  bola(cascabel,0,0,0,.31,.31,.31,oro);
  const sol=luz(s,.55,1.62,-3.14,6.8,0xffc650,.65);
  sombra(s,.711,.008,-1.884,5,2.89);
  return (t,op,seg)=>{
    abrir(t);
    const danza=sin(PI*tramo(.107,.508,t))+sin(PI*tramo(.619,.951,t));
    const ritmo=seg*6.24,alto=op===1?.065:.24;
    g.position.z=-2.34+.78*tramo(.224,.481,t);
    g.rotation.y=-.26+.338*danza*sin(ritmo*.5);
    cara.position.y=1.86+alto*danza*cos(ritmo)+.04*sin(seg*2.65);
    cara.rotation.z=.096*sin(ritmo*.5)+.167*danza*sin(ritmo);
    cara.rotation.x=op===1?.52*danza:-.08*danza;
    barba.rotation.x=.401+.26*danza*(1+sin(ritmo));
    seda.rotation.z=sin(ritmo)*.132*danza;
    patas.forEach((p,j)=>p.position.y=Math.max(0,lados[j]*sin(ritmo))*danza*.191);
    ojos.forEach(o=>o.scale.y=1-.91*tramo(.84,1,cos(seg*3.65)));
    sol.material.opacity=.52+.36*danza;
  };
}
// Un farol de papel navega entre reflejos. Un único lote para las luces
// lejanas y una sola geometría dinámica para las luciérnagas.
function hotaru(a){
  const {T,s,lote,grupo,azar,luz,luna,anillo}=a,base=B(),orilla=B(),faroles=B();
  cubierta(a,false);luna(-4.89,5.795,-19.743,1.714,0xfff5c8);
  base.add('box',0,-.704,-3,70,.51,80,0x123c66);
  // Muelle de ciprés y pasamanos de laca bermellón.
  for(let j=0;j<16;j++){
    const z=5.38-j*.405;
    base.add('box',-.68,-.096,z,3.43,.185,.389,j%3?0x925251:0xad755a);
    for(const h of lados)base.add('cyl',h*1.48-.68,0,z,.054,.01,.054,0xeb9252);
  }
  for(const h of lados){
    for(let j=0;j<4;j++){
      const x=h*1.69-.68,z=-.553+j*1.893;
      base.add('cyl12',x,.064,z,.189,1.46,.189,laca)
        .add('cyl12',x,.765,z,.216,.103,.216,oro)
        .add('sph',x,.884,z,.212,.202,.212,tinta);
    }
    for(const y of [.222,.629])base.add('box',h*1.69-.68,y,2.264,.133,.126,5.711,laca);
    const tx=h*2.71;
    orilla.add('cyl12',tx,1.247,-7.1,.395,3.597,.395,laca)
      .add('cyl12',tx,.023,-7.1,.458,.946,.458,tinta)
      .add('cyl12',tx,2.973,-7.1,.657,.183,.657,oro);
    for(let i=0;i<5;i++){
      const x=tx*.287+i*.245*h;
      orilla.add('box',x,2.125,-7.1,.106,.486,.117,crema,0,.242,-h*.255);
    }
    for(let j=0;j<22;j++){
      const x=h*(1.889+azar()*10),z=1-azar()*13,y=-.21;
      orilla.add('cyl',x,y,z,.383,.505,.383,0x103548);
      faroles.add('box',x,y+.294,z,.44,.499,.44,j%3?0xffcb65:0xff9137,j*.513);
      orilla.add('box',x,y+.559,z,.463,.073,.463,0x341840,j*.513);
      for(let k=0;k<6;k++)faroles.add('box',x+.089*sin(k+j),-.436,z+.197+k*.106,.416-.052*k,.012,.062,0xaf6646);
      if(j%4===0)luz(s,x,y+.341,z+.107,1.763,0xff9421,.673);
    }
  }
  orilla.add('box',0,2.444,-7.1,6.853,.277,.346,laca).add('box',0,3.106,-7.1,7.252,.237,.492,laca);
  for(let j=-10;j<=10;j++)orilla.add('box',j*.365,3.271+.286*(j/10)**4,-7.1,.402,.135,.597,tinta,0,0,.305*(j/10)**3);
  for(let j=0;j<341;j++)faroles.add('box',azar()*26-13,-.436,-10+azar()*16,.068+azar()*.518,.013,.027,j%2?0x479ea7:0x274895);
  lote(s,base);lote(s,orilla);lote(s,faroles,true);
  const bote=grupo(s),papel=B(),borde=B();
  borde.add('cyl12',0,.092,0,1.484,.319,1.484,madera)
    .add('cyl12',0,.231,0,1.597,.083,1.597,oro);
  for(let j=0;j<8;j++){
    const ang=j*PI/4;
    borde.add('cyl',.562*sin(ang),.997,.562*cos(ang),.062,1.469,.062,madera)
      .add('sph',.413*sin(ang),.442,.413*cos(ang),.433,.426,.897,0xff98c7,ang,-.22);
  }
  papel.add('cyl',0,.99,0,1.12,1.388,1.12,0xffda8a);
  for(let j=0;j<7;j++)borde.add('cyl',0,.44+j*.174,0,1.146,.026,1.146,0xe76f32);
  borde.add('cyl',0,1.682,0,1.289,.105,1.289,oro)
    .add('cone',0,1.966,0,1.538,.579,1.538,0x23656e)
    .add('sph',0,2.279,0,.197,.226,.197,oro);
  lote(bote,papel,true);lote(bote,borde);
  const halo=luz(bote,0,1,.474,3.92,0xffb733),eco=[];
  for(let j=0;j<3;j++){
    const o=anillo(s,0,-.422,0,.932,.023,0x62e4d3);o.rotation.x=-PI/2;
    eco.push(o);
  }
  const polvo=new T.BufferGeometry(),n=107,v=new T.Float32BufferAttribute(new Float32Array(n*3),3);
  polvo.setAttribute('position',v);
  const luciernagas=poner(s,new T.Points(polvo,new T.PointsMaterial({
    size:.086,sizeAttenuation:true,color:0xe2ff76,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
  luciernagas.frustumCulled=false;
  return (t,op,seg)=>{
    const llegada=tramo(.143,.479,t),subir=tramo(.658,.916,t);
    bote.position.set(2.371-1.406*llegada+.54*(1-llegada)*sin(seg*1.11),
      -.359+.044*sin(seg*2.31)+(op===0?1.716:.336)*subir,
      -5.713+4.286*llegada-.362*subir);
    bote.rotation.y=.237*seg;
    halo.material.opacity=.651+.129*sin(seg*2.82)+.214*subir;
    eco.forEach((o,j)=>{
      o.position.x=bote.position.x;o.position.z=bote.position.z;
      o.scale.setScalar(.697+1.32*((j/3+seg*.34)%1));
    });
    for(let j=0;j<n;j++){
      const k=(j*.043+.11*seg)%1,ang=j*2.4+seg*.862,r=.442+.123*(j%17);
      v.setXYZ(j,bote.position.x+r*sin(ang),bote.position.y+.495+3.258*k,bote.position.z+r*cos(ang));
    }
    v.needsUpdate=true;
  };
}
function yuki(a){
  const {s,grupo,lote,bola,ojo,azar,luna,luz,sombra}=a,camino=B(),ventanas=B();
  cubierta(a,true);luna(4.612,5.38,-17.33,1.59,0xfffbed);
  camino.add('box',0,-.208,0,52,.374,46,0xd4eaff);
  // Torre de Tokio, con el perfil calado para poder ver la nieve a través.
  const torre=B(),tx=-2.98;
  for(let j=0;j<12;j++){
    const h=j*.797,w=k=>.18+2.227*(1-k/12)**2;
    for(const u of lados)for(const v of lados){
      const p=[tx+u*w(j),h,-14+v*w(j)],q=[tx+u*w(j+1),h+.797,-14+v*w(j+1)];
      const tono=j%4===2?0xffffe1:0xfd6828;
      torre.seg(p,q,.063,.057,tono)
        .seg(p,[tx-u*w(j+1),h+.797,q[2]],.041,.036,tono)
        .seg(p,[tx+u*w(j),h,-14-v*w(j)],.041,.036,tono);
    }
  }
  for(const [h,w] of [[4.31,2.526],[7.31,1.61]]){
    torre.add('box',tx,h,-14,w,.321,w,0xffe7a5);
    torre.add('box',tx,h-.192,-14,w+.053,.103,w+.053,0xff9c22);
  }
  torre.add('cyl',tx,10.15,-14,.141,1.64,.141,0xffa541);
  lote(s,torre,true);
  for(let j=0;j<49;j++){
    const x=(j%2?-1:1)*(2.83+azar()*8),z=2.68-azar()*11;
    camino.add('ico1',x,0,z,1+azar()*1.52,.354+azar()*.843,1.43,0xc7e3ff);
  }
  // Cabañas con ventanales shōji y luces al pie de los aleros.
  for(let j=0;j<3;j++){
    const x=1.97+3.35*j,z=-5.57+j*.663;
    camino.add('box',x,1.286,z,3.024,2.562,2.563,madera);
    ventanas.add('box',x,1.371,z+1.308,2.63,1.59,.043,0xffbb57);
    for(let k=-4;k<=4;k++)camino.add('box',x+.306*k,1.372,z+1.347,.048,1.77,.074,madera);
    for(let k=-2;k<=2;k++)camino.add('box',x,1.365+.339*k,z+1.352,2.749,.052,.074,madera);
    G.FZ_FX2.roof(camino,x,2.522,z,3.837,3.696,1.217,{col:0xd4efff,tile:.436});
    luz(s,x,1.362,z+1.524,4.54,0xff992b);
  }
  for(let j=0;j<14;j++){
    const x=(j%2?1:-1)*2.482,z=2.761-j*.807;
    camino.add('ico1',x,.325,z,.783,.947,.813,0xe5f5ff);
    ventanas.add('sph',x,.371,z+.259,.412,.454,.273,0xffb257);
    luz(s,x,.363,z+.432,1.91,0xffa42c);
  }
  lote(s,camino);lote(s,ventanas,true);
  const guia=grupo(s),cabeza=grupo(guia,0,1.273,0),orejas=[],ojos=[],pies=[];
  const capucha=grupo(cabeza),gorrito=grupo(guia,.072,.621,.648);
  bola(guia,0,.719,0,1.19,1.356,1.087,0xfffbf0);
  bola(cabeza,0,0,0,1.577,1.386,1.483,0xfffcfe);
  bola(cabeza,0,-.088,.739,.123,.107,.089,0x743349);
  bola(cabeza,0,-.169,.72,.09,.081,.046,0xfd7982);
  bola(capucha,0,-.602,0,1.405,.302,1.253,0x009994);
  for(const h of lados){
    const o=grupo(cabeza,h*.283,.466,-.144);
    bola(o,0,.442,0,.433,1.412,.391,0xfff7ff);
    bola(o,0,.51,.086,.264,1.059,.29,0xff98ae);
    orejas.push(o);
    ojos.push(ojo(cabeza,h*.323,.017,.669,.226,.299));
    bola(cabeza,h*.488,-.157,.573,.261,.146,.103,0xff98a0);
    pies.push(bola(guia,h*.328,.136,.167,.482,.288,.678,0xfff4ee));
    bola(guia,h*.491,.637,.341,.307,.528,.324,0xfff7ef,-h*.51);
  }
  bola(gorrito,0,.117,0,.704,.686,.699,laca);
  bola(gorrito,0,-.017,0,.809,.193,.811,0xff4454);
  bola(gorrito,0,.471,0,.194,.198,.187,0xfffdf2);
  const puntos=B();
  for(let j=0;j<22;j++){
    const u=j*tau/22;
    puntos.add('sph',.38*sin(u),-.036,.38*cos(u),.046,.124,.056,0xf88865,u,0,.326);
  }
  lote(gorrito,puntos);
  const polvo=B();
  for(let j=0;j<486;j++)polvo.add('ico',azar()*18-9,azar()*13,-10+azar()*16,.056,.061,.055,0xfffeee);
  const nieve=lote(s,polvo,true),pie=sombra(s,0,.008,0,3.692,2.391);
  const huellas=[];
  for(let j=0;j<8;j++){
    const r=bola(s,.754+.234*(j%2),-.019,-4.017+j*.444,.144,.012,.244,0x88adcf);
    huellas.push(r);
  }
  return (t,op,seg)=>{
    const k=tramo(.087,.461,t),e=tramo(.615,.896,t),salto=sin(PI*(k*4%1))**2;
    guia.position.set(.814+.143*sin(k*4*PI),.245*salto,-4.175+3.463*k);
    guia.rotation.y=-.212-.676*k+.81*e;
    cabeza.rotation.x=.123*sin(seg*2.2)+.109*salto;
    cabeza.rotation.z=.066*cos(seg*2.3)-.216*sin(PI*tramo(.332,.573,t));
    ojos.forEach(o=>o.scale.y=1-.94*tramo(.938,1,cos(seg*3.531)));
    orejas.forEach((o,j)=>o.rotation.z=lados[j]*(-.384-.069*sin(seg*3+j)-.244*salto-.382*e));
    pies.forEach(f=>f.rotation.x=-.531*salto);
    gorrito.position.set(.023-.472*e,.574+.245*e+.56*sin(e*PI),.689+.356*e);
    gorrito.rotation.z=e*.337;
    if(op===0)gorrito.scale.setScalar(1-tramo(.801,.921,t));
    nieve.position.set(.35*sin(seg*1.517),-4.126-1.83*sin(seg*.408),.133*cos(seg*2));
    pie.position.set(guia.position.x,.012,guia.position.z);
    huellas.forEach((r,j)=>r.visible=k>j/8);
  };
}

G.FZ_ESTACIONES=(id,T,s)=>{
  const lago=id==='hotaru',invierno=id==='yuki',aire=lago||invierno;
  const a=utiles(G.FZ_LUZ_VIAJE(T,s,aire));
  const animar=(id==='daruma'?daruma:id==='shishi'?shishi:lago?hotaru:yuki)(a);
  const pie=a.sombra(s,0,.018,0,2.5,1.63);
  let fase=0;
  return {
    frame(t,op,cam,actor){
      const entrada=tramo(.037,.449,t),quieto=tramo(.34,.59,t),vuelta=tramo(.74,.896,t);
      const revelacion=tramo(.11,.47,t),final=tramo(.685,.926,t);
      const vertical=1-tramo(.54,1.23,cam.aspect);
      // Abrir en teléfono para conservar completos al guía y al visitante.
      const x=-.86-.226*quieto+.12*vuelta,z=(aire?4.81:2.411)*(1-entrada)-.03;
      actor.position.set(x,0,z);pie.position.set(x,.008,z);
      actor.rotation.y=2.78-.772*entrada-.34*quieto-1.518*vuelta;
      fase=10.8*t;animar(t,op,fase);
      const camX=1.834-3.28*entrada+1.961*final;
      const camY=2.634+1.731*(1-revelacion)-.648*final;
      const camZ=z+5.876+1.892*(1-revelacion)+vertical*2.054-.848*final;
      a.vista(cam,camX,camY,camZ,-.09,1.29+.216*quieto-.318*final,-.92+z*.57,38.91);
      return {walk:entrada>0&&entrada<1,gaze:.45*cos(6*t)};
    },
    espera(seg){animar(.6,null,6.48+seg);}
  };
};
})();
