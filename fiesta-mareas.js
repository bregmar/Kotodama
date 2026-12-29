// Relatos de Zōjō-ji y Sensō-ji. Escenas efímeras sobre el lienzo del tablero.
// La partida conserva los turnos y premios. Aquí sólo viven modelos e interacción.
(function(G){
'use strict';
const PI=Math.PI,TAU=PI*2,{sin,cos}=Math;
const oro=0xffaf26,marfil=0xffefd0,noche=0x251636,jade=0x09acb2,rubi=0xe33045;
const grupo=(padre,x=0,y=0,z=0)=>{
  const g=new THREE.Group();g.position.set(x,y,z);padre.add(g);return g;
};
const suave=x=>x*x*(3-2*x);

// Un lote por articulación móvil. Las normales se corrigen al aplanar las formas.
// Los mechones y cuernos son tubos cónicos que siguen una curva de Catmull-Rom.
function taller(H){
  const mate=new H.MeshStandardMaterial({vertexColors:true,roughness:.69});
  const luz=new H.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const moldes=new Map(),color=new H.Color(),v=new H.Vector3();
  const lote=(padre,brillo=false)=>{
    const p=[],n=[],c=[],idx=[];
    function fin(){
      const g=new H.BufferGeometry();
      for(const [clave,datos] of [['position',p],['normal',n],['color',c]])
        g.setAttribute(clave,new H.Float32BufferAttribute(datos,3));
      g.setIndex(idx);
      const o=new H.Mesh(g,brillo?luz:mate);padre.add(o);return o;
    }
    function forma(m,x,y,z,w,h,d,col,rz=0,ry=0){
      const base=p.length/3,a=cos(rz),b=sin(rz),f=cos(ry),g=sin(ry);
      const {position:t,normal:u}=m.attributes;
      color.set(col);
      for(let j=0;j<t.count;j++){
        const xx=t.getX(j)*w,yy=t.getY(j)*h,zz=t.getZ(j)*d,q=xx*a-yy*b;
        p.push(x+q*f+zz*g,y+xx*b+yy*a,z+zz*f-q*g);
        v.set(u.getX(j)/w,u.getY(j)/h,u.getZ(j)/d).normalize();
        const r=v.x*a-v.y*b;
        n.push(r*f+v.z*g,v.x*b+v.y*a,v.z*f-r*g);
        c.push(color.r,color.g,color.b);
      }
      for(const i of m.index.array)idx.push(i+base);
    }
    // Medidas de los elipsoides y cajas en semiejes.
    function bola(x,y,z,w,h,d,col,rz=0,ry=0,res=12){
      if(!moldes.has(res))moldes.set(res,new H.SphereGeometry(1,res,Math.max(5,res*.625|0)));
      forma(moldes.get(res),x,y,z,w,h,d,col,rz,ry);
    }
    function caja(...args){
      if(!moldes.has(0))moldes.set(0,new H.BoxGeometry(2,2,2));
      forma(moldes.get(0),...args);
    }
    function trazo(col,...pts){
      const z0=p.length/3;
      color.set(col);
      let ant;
      const dir=new H.Vector3(),a=new H.Vector3(),b=new H.Vector3(),pasos=(pts.length-1)*5;
      for(let j=0;j<=pasos;j++){
        const l=Math.min((j/5)|0,pts.length-2),t=j/5-l;
        const u=pts[Math.max(l-1,0)],q=pts[l],r=pts[l+1],s=pts[Math.min(l+2,pts.length-1)];
        const calc=(k,der=false)=>{
          const A=(r[k]-u[k])*.5,B=u[k]-2.5*q[k]+2*r[k]-.5*s[k],C=.5*(s[k]-u[k])+1.5*(q[k]-r[k]);
          return der?A+2*t*B+3*t*t*C:q[k]+t*(A+t*(B+t*C));
        };
        const x=calc(0),y=calc(1),z=calc(2),radio=Math.max(.001,calc(3));
        dir.set(calc(0,true),calc(1,true),calc(2,true)).normalize();
        if(!ant){a.set(0,0,1);if(Math.abs(dir.z)>.9)a.set(0,1,0);ant=true;}
        b.crossVectors(dir,a).normalize();a.crossVectors(b,dir).normalize();
        for(let k=0;k<10;k++){
          const h=k*TAU/10;
          v.copy(a).multiplyScalar(cos(h)).addScaledVector(b,sin(h));
          p.push(x+radio*v.x,y+radio*v.y,z+radio*v.z);
          n.push(v.x,v.y,v.z);c.push(color.r,color.g,color.b);
          if(j){
            const prev=z0+(j-1)*10,i=prev+k,m=prev+(k+1)%10;
            idx.push(i,m,i+10,m,m+10,i+10);
          }
        }
      }
    }
    return {bola,caja,trazo,fin};
  };
  return lote;
}

function mirada(lote,raiz,x,y,z,t){
  const ojos=grupo(raiz,0,y,0),a=lote(ojos),b=lote(ojos,true);
  for(const d of [-1,1]){
    const u=d*x;
    a.bola(u,0,z,.179*t,.244*t,.125*t,noche,0,d*.26,20);
    a.bola(u,-.092*t,z+.056*t,.14*t,.127*t,.062*t,0x7d3850,0,d*.26);
    a.bola(u,.025*t,z+.065*t,.131*t,.171*t,.082*t,0x181535,0,d*.26);
    b.bola(u-.039*t,.09*t,z+.146*t,.062*t,.068*t,.03*t,0xffffff);
    b.bola(u+.046*t,-.081*t,z+.136*t,.027*t,.027*t,.02*t,0xffecbc);
  }
  a.fin();b.fin();
  return t=>{ojos.scale.y=1-.95*Math.pow(Math.max(0,cos(1.85*t-3)),150);};
}
function cabeza(lote,padre){
  const g=grupo(padre,1.66,.13,.48),a=lote(g),s=lote(g,true);
  const {bola:B,trazo:T}=a;
  B(0,0,0,.98,.87,.94,0x22cfd4,0,0,30);
  B(0,-.36,.53,.82,.43,.68,marfil,0,0,24);
  B(0,-.35,.9,.631,.28,.424,0x781d3c,0,0,24);
  B(0,-.473,1.103,.413,.13,.213,0xff7590,0,0,20);
  B(0,-.14,.98,.72,.248,.58,0xffeda8,0,0,26);
  B(0,-.007,1.161,.44,.202,.392,0xfdbf58,0,0,22);
  B(0,.596,.682,.16,.244,.058,oro);
  B(0,.586,.739,.088,.15,.04,0xc22e4e);
  for(const d of [-1,1]){
    B(.24*d,.052,1.47,.076,.053,.033,0x833453,.28*d);
    T(marfil,[.445*d,-.228,1.356,.099],[.421*d,-.35,1.333,.071],[.375*d,-.441,1.31,0]);
    B(.676*d,-.11,.696,.143,.067,.05,0xff807d,0,.61*d);
    T(0x164774,[.24*d,.32,.884,.055],[.47*d,.47,.761,.084],[.743*d,.505,.493,.047],[.894*d,.609,.362,0]);
    T(0x83fff1,[.24*d,.38,.909,.056],[.5*d,.54,.754,.081],[.92*d,.675,.289,0]);
    // Cornamenta y orejas.
    T(oro,[.39*d,.5,.02,.193],[.625*d,.99,-.18,.13],[.79*d,1.32,-.377,.08],[.745*d,1.53,-.55,0]);
    T(oro,[.609*d,.927,-.136,.111],[.904*d,1.099,-.1,.069],[1.026*d,1.304,-.16,0]);
    T(0x048e99,[.56*d,.193,-.1,.17],[.96*d,.29,-.18,.219],[1.405*d,.62,-.453,0]);
    T(0xff9383,[.81*d,.22,-.015,.11],[.99*d,.3,.004,.091],[1.29*d,.53,-.296,0]);
    // Melena de espuma y bigotes dorados.
    for(let j=0;j<4;j++){
      const h=.28-j*.25;
      T(j===1?0x91fff8:j===0?0x14aabc:0x1476a5,[.64*d,h,.147,.3],[1.025*d,h-.178,-.24,.242],[(1.69-j*.11)*d,h-.013,-.75,.03],[1.69*d-j*.104*d,h+.074,-.83,0]);
    }
    T(0xffb735,[.44*d,-.14,1.37,.044],[1.06*d,-.35,1.35,.038],[1.741*d,-.656,.99,.026],[1.923*d,-.188,.72,.015],[1.763*d,-.111,.603,0]);
    s.bola(.44*d,-.14,1.388,.045,.045,.036,0xfff69d);
  }
  T(0xfdf2ce,[0,-.58,.88,.235],[0,-.85,.78,.138],[0,-1,.47,0]);
  a.fin();s.fin();
  const ojos=mirada(lote,g,.47,.158,.802,1.04);
  return (t,l,vuelo)=>{
    ojos(t);g.rotation.set(.055*sin(t*2.3)-.14*vuelo,.288+l*.35+.099*sin(t*1.3),.056*sin(2*t)-l*.115);
    g.position.y=.11+.063*sin(2.6*t+.43);
  };
}

function montura(lote,mundo,actor){
  const dragon=grupo(mundo),cuello=grupo(dragon);
  const cara=cabeza(lote,cuello);
  // La cola sigue al sillín y la cabeza guía la curva.
  const cola=grupo(dragon,-1.52,-.284,-.26),b=lote(cola);
  b.trazo(jade,[.21,0,0,.47],[-.93,.507,-.562,.355],[-1.94,.55,-1.04,.23],[-2.746,-.13,-1.761,.112],[-3.22,.12,-2.52,.025]);
  b.trazo(0xffefad,[.15,-.28,.152,.21],[-.88,.34,-.419,.17],[-1.91,.406,-.909,.105],[-2.746,-.182,-1.694,.036]);
  for(let j=0;j<7;j++){
    const x=-j*.36,h=Math.sin(j*.446+.19)*.662+.217;
    b.trazo(oro,[x,h,-j*.192,.153],[x-.11,h+.174,-j*.192,.118],[x-.342,h+.35,-j*.211,0]);
  }
  for(let d=-1;d<=1;d++)b.trazo(d?0x3dfad4:oro,[-2.921,0,-2.04,.099],[-3.304,.3+d*.186,-2.369,.134],[-3.836,.44+d*.456,-2.566,0]);
  b.fin();
  const a=lote(dragon);
  a.trazo(jade,[-1.89,-.144,-.495,.41],[-.904,-.467,-.071,.568],[.388,-.55,.11,.585],[1.504,.04,.439,.638]);
  a.trazo(0xffde8e,[-1.681,-.479,-.216,.181],[-.862,-.804,.14,.279],[.268,-.852,.39,.31],[1.338,-.413,.907,.255]);
  for(let j=0;j<10;j++){
    const x=-1.45+j*.21,y=-.511+Math.pow(x+.42,2)*.11;
    a.bola(x,y,.543+x*.186,.071,.042,.027,0x60ece9,-.36);
  }
  a.bola(-.577,.01,-.028,.971,.196,.77,oro);
  a.bola(-.577,.081,-.028,.901,.192,.696,0xc81643);
  a.bola(-.58,-.135,.592,.444,.251,.088,0xc81643);
  a.bola(-.58,-.165,.676,.143,.144,.044,oro);
  a.bola(-.58,-.165,.724,.072,.072,.028,0x15bfc7);
  a.fin();
  dragon.add(actor);actor.position.set(-.612,.224,-.006);
  return (t,l,vuelo,vertical)=>{
    cola.rotation.z=.145*sin(t*2.74);
    cola.rotation.y=.265*sin(t*2.1);
    cara(t,l,vuelo);cuello.rotation.y=vertical?.134:0;
    dragon.rotation.set(.04,.014-(vertical?.393:0)+l*.193,.047*sin(t*1.83)+vuelo*.15);
    actor.rotation.y=-dragon.rotation.y+.263+l*.28;
    dragon.position.set((vertical?.38:.39)+l*.727,.128+.114*sin(2.65*t)+vuelo*.48,vuelo*1.47);
  };
}

// Kohi, Sui y Mugi comparten esqueleto, pero no orejas, morro ni plumaje.
function criatura(lote,mundo,tipo){
  const g=grupo(mundo),cara=grupo(g),a=lote(cara),b=lote(g);
  const piel=[0xff6537,0x2ecfc1,0xffb32d][tipo],base=[0xb1242d,0x117392,0xd36414][tipo];
  const {bola:B,trazo:T}=a,alas=[];
  B(0,0,0,.846,.735,.726,piel,0,0,32);
  B(0,-.196,.327,.733,.51,.484,marfil,0,0,28);
  b.bola(0,-.787,.028,.42,.39,.41,piel,0,0,20);
  b.bola(0,-.872,.257,.27,.252,.21,marfil);
  b.bola(0,-.681,.114,.437,.1,.463,base);
  b.bola(0,-.765,.614,.119,.124,.112,oro);
  b.bola(0,-.829,.716,.022,.042,.022,noche);
  for(const d of [-1,1]){
    B(d*.267,.002,.491,.371,.338,.295,marfil,0,.19*d,22);
    B(d*.482,-.194,.681,.126,.064,.046,0xff8375,-d*.21,d*.36);
    B(d*.485,-.17,.723,.044,.016,.013,0xffd0a2,-d*.21,d*.36);
    b.bola(.24*d,-1.047,.229,.16,.14,.198,base,.152*d);
    const ala=grupo(g,.353*d,-.799,-.16),f=lote(ala);
    for(let j=0;j<3;j++)f.bola((.434-j*.071)*d,.28-j*.154,0,.551-j*.07,.114,.133,0xffefc1,.57*d-j*d*.18);
    f.fin();alas.push(ala);
    if(tipo===0){
      T(piel,[d*.402,.4,0,.26],[d*.621,.686,-.046,.172],[d*.593,1,-.152,0]);
      T(0xffbe4c,[d*.408,.43,.122,.135],[d*.54,.671,.062,.087],[d*.594,.973,-.162,0]);
    }else if(tipo===1){
      B(d*.638,.45,-.101,.298,.315,.197,piel,0,0,20);
      B(d*.659,.47,.038,.189,.185,.116,base);
      B(d*.676,.45,.147,.13,.103,.039,0xffac99);
      B(d*.075,-.236,.798,.092,.021,.018,noche,d*.11);
      for(let j=0;j<2;j++)B(d*.708,-.192-j*.092,.57,.135,.014,.017,base,d*(.28-.389*j),d*.36);
    }else{
      B(.292*d,.873,-.035,.419,.154,.18,d===1?0x9bdf29:0x23a04d,.61*d,0,18);
      B(.247*d,.849,.131,.268,.023,.023,0x5bb739,.61*d);
    }
  }
  if(tipo===0){
    T(oro,[0,.343,.185,.367],[.12,.797,.02,.234],[.022,1.021,-.088,.105],[.078,1.212,-.13,0]);
    B(0,-.225,.813,.163,.104,.034,0x702441);
    B(0,-.277,.844,.089,.046,.015,0xff7b95);
  }else if(tipo===1){
    B(0,-.126,.821,.079,.054,.047,noche);
    for(const d of [-1,1])B(.04*d,.406,.583,.101,.03,.033,base,.43*d);
  }else{
    B(0,-.175,.832,.168,.097,.139,0xff9117);
    B(0,-.127,.86,.16,.063,.124,oro);
  }
  b.fin();a.fin();
  const gestos=mirada(lote,cara,.31,.022,.758,.778);
  return (t,x,y,z,salto,direccion)=>{
    gestos(t);g.position.set(x,y+.053*sin(3.4*t),z);
    cara.rotation.set(.096*sin(t*2.065)+salto*.122,.176*sin(t*1.63)+direccion*.323,.081*cos(t*2.63));
    alas.forEach((ala,j)=>{ala.rotation.z=(j?1:-1)*(.28*sin(t*12.9)+salto*.234);});
    g.rotation.z=.041*sin(2*t)-direccion*.148;
  };
}
function tesoro(lote,g,k){
  const {sin,cos}=Math,b=lote(g),{bola:B,trazo:T}=b;
  if(k===0){
    for(let i=-2;i<=2;i++){
      const t=i*.482;
      B(.175*sin(t),-.21+.24*cos(t),0,.14,.378,.135,0xf7445c,-t,0,16);
      B(.176*sin(t),-.21+.28*cos(t),.109,.024,.308,.039,marfil,-t);
    }
    B(0,-.238,0,.232,.068,.126,0xff8866);
  }else if(k===1){
    B(0,0,0,.224,.224,.196,oro);
    for(let i=0;i<5;i++){
      const x=sin(i*TAU/5),y=cos(i*TAU/5);
      T(oro,[0,0,0,.136],[x*.215,y*.215,0,.131],[x*.462,y*.462,0,.006]);
    }
    B(-.046,.074,.199,.053,.055,.017,marfil);
  }else if(k===2){
    B(0,0,0,.338,.338,.338,0x8573ef,0,0,24);
    B(-.025,.041,.107,.28,.277,.236,0x8be2ff,0,0,22);
    B(-.114,.134,.288,.091,.094,.054,0xffffff);
    B(.119,-.119,.282,.055,.056,.03,marfil);
  }else{
    T(0x05bba5,[0,-.346,0,.079],[-.01,.061,0,.058],[0,.34,0,.052]);
    T(0x05bba5,[0,-.11,0,.063],[-.202,-.03,0,.057],[-.288,.171,0,.053]);
    T(0x05bba5,[0,.018,0,.058],[.179,.113,0,.054],[.263,.303,0,.051]);
    T(0x05bba5,[0,-.159,0,.062],[.131,-.178,0,.056],[.295,-.058,0,.056]);
    for(const [x,y] of [[0,.34],[-.288,.171],[.263,.303],[.295,-.058]])B(x,y,0,.061,.067,.061,0x8af1ac);
    B(0,-.309,0,.239,.082,.13,0x62f8bb);
  }
  b.fin();
}
function archipielago(lote,mundo,actor,tipo){
  const costa=lote(mundo),joyas=[],islotes=[],{bola:B}=costa;
  function isla(x,y,z,r){
    B(x,y-.18*r,z,r,.25*r,r*.746,0xd88056);
    B(x,y-.083*r,z,r*.984,.193*r,r*.716,0xffdb80);
    B(x,y-.017*r,z,r*.89,.148*r,r*.651,0x94df39,0,0,20);
    B(x,y+.026*r,z,r*.77,.109*r,r*.565,0x65b72d);
    B(x,y-.059*r,z,r*1.1,.01,r*.816,0xacfff1,0,0,24);
    for(let j=0;j<11;j++){
      const a=j*2.4;
      B(x+cos(a)*.837*r,y+.063*r,z+sin(a)*.546*r,.085*r,.055*r,.074*r,j%3?0x4dbd3d:0x9bdf2b);
    }
  }
  B(0,-.374,-.652,2.462,1.065,1.768,0xae664b);
  B(0,-.122,-.652,2.408,.913,1.681,0xf7a456);
  isla(0,.671,-.575,2.414);
  mundo.add(actor);actor.position.set(-1.03,.972,-.28);actor.rotation.y=.427;
  B(-1.017,.995,-.229,.652,.024,.414,0x00652b);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.769,z=j===1||j===2?1.917:1.404;
    isla(x,0,z,.753);
    const g=grupo(mundo,x,.651,z);
    const a=lote(g,true);
    a.bola(0,0,-.082,.489,.489,.127,0xfff1ba,0,0,24);
    a.bola(0,0,-.147,.535,.535,.134,0xff9e18,0,0,24);
    a.bola(0,0,-.174,.557,.557,.126,0x713041,0,0,24);
    a.fin();
    tesoro(lote,g,j);joyas.push(g);
    const luz=lote(mundo,true);
    luz.bola(x,.06,z,.838,.092,.646,0xffe140,0,0,20);
    const halo=luz.fin();halo.visible=false;islotes.push(halo);
  }
  costa.fin();
  const mascota=criatura(lote,mundo,tipo);
  let origen=1.127,x=1.127,z=-.166,z0=z,y=2.298,y0=y,k=-1,accion='',edad=0;
  function pulso(i,a){
    k=i;accion=a;edad=0;origen=x;z0=z;y0=y;
  }
  function frame(t,dt,cam,vertical,quieto){
    edad+=dt;
    const salto=accion==='bien'||accion==='premio';
    const error=accion==='error',fin=accion==='premio';
    const v=quieto?1:Math.min(1,edad/.419),u=suave(v),arco=sin(v*PI);
    const vivo=k>=0&&(salto||edad<.716);
    joyas.forEach((g,j)=>{
      const activo=vivo&&k===j;
      g.position.y=.741+.044*sin(t*2.7+j)+(activo&&!salto?.192:0);
      g.rotation.y=-g.position.x*.077+(activo&&salto?u*TAU:0);
      g.rotation.z=activo&&error?.139*sin(edad*36):.07*sin(t*2.6+j);
      g.scale.setScalar(activo?(salto?1-u*.854:1.22):1);
      islotes[j].visible=activo&&!error;
    });
    const punto=joyas[k]?.position;
    x=origen+((salto?punto.x:1.127)-origen)*u;
    z=z0+((salto?punto.z:-.166)-z0)*u;
    y=y0+((salto?1.473:2.298)-y0)*u+arco*(fin?1.36:.843);
    const mira=vivo?Math.sign(punto.x-x):0;
    mascota(t,x,y,z,arco,mira);
    actor.rotation.y=.318*(salto?Math.sign(x):1);
    const avance=quieto?0:(fin?1.05*u:arco*.274);
    const distancia=Math.max(11.32,10.72/cam.aspect);
    cam.position.set((quieto?0:.129*sin(t*.509))+avance*.4*x,vertical?7.424:4.826,distancia-avance);
    cam.lookAt(avance*.331*x,1.293,.31);
  }
  return {pulso,frame,joyas};
}

// El cielo se pinta una sola vez. Los bancos de nubes, la cordillera,
// el santuario y las luces tienen profundidad y paralaje de cámara real.
function horizonte(H,lote,mundo,aire){
  mundo.background=G.FZK.canvasTex(768,512,(ctx,w,h)=>{
    const c=ctx.createLinearGradient(0,0,0,h);
    const tonos=aire?['#271b74','#5343be','#aa64d7','#ff8689','#ffce72','#ffa48b','#8837a7']:
      ['#1254ba','#178cf1','#54d8ff','#a5f7f2','#fffaac','#fca470','#9a8794'];
    tonos.forEach((t,i)=>c.addColorStop(i/(tonos.length-1),t));
    ctx.fillStyle=c;ctx.fillRect(0,0,w,h);
    const sol=ctx.createRadialGradient(605,179,0,605,179,256);
    sol.addColorStop(0,'#fffde6');sol.addColorStop(.166,'#fff9c9aa');sol.addColorStop(.33,'#ffeeb38c');sol.addColorStop(1,'#ffede100');
    ctx.fillStyle=sol;ctx.fillRect(0,0,w,h);
  });
  mundo.fog=new H.Fog(aire?0xffaa95:0x8ce7ff,12,45);
  const cielo=lote(mundo),faros=lote(mundo,true);
  const {bola:B,trazo:T,caja:C}=cielo;
  // Pico nevado, laderas de cedros y pagoda lejana.
  B(3,-8,-23,14,10.81,9,aire?0x513f93:0x228798,0,0,18);
  B(3,1.77,-23,5.12,1.289,4,aire?0xfaa3ef:0xd7f8ff);
  for(let j=0;j<16;j++){
    const x=j*3.6-27,y=-4.825+sin(j*1.84)*1.24;
    B(x,y,-16,5.3,4.542,5,aire?0x503593:0x209ca0,0,0,10);
  }
  function pagoda(x,y,z,r){
    for(let j=0;j<4;j++){
      const w=(2-j*.252)*r,v=y+j*.952*r;
      C(x,v,z,w*.52,.45*r,w*.52,rubi);
      for(let k=-2;k<=2;k++)faros.caja(x+k*w*.158,v,z+w*.536,w*.052,.253*r,.039,0xffe47c);
      C(x,v+.48*r,z,w*.924,.112*r,w*.806,0x332554);
      C(x,v+.644*r,z,w*.761,.123*r,w*.68,0x403989);
      for(const d of [-1,1])
        T(0x342351,[x,v+.683*r,z,.204*r],[x+w*.725*d,v+.524*r,z,.252*r],[x+w*1.21*d,v+.91*r,z,0]);
    }
    T(oro,[x,y+3.466*r,z,.17*r],[x,y+4.108*r,z,.054*r],[x,y+4.845*r,z,0]);
  }
  pagoda(aire?-7.8:7.63,-.23,-10,.875);
  B(aire?-7.8:7.63,-2.43,-10,3.7,2.07,3.4,aire?0x65499b:0x40b579);
  if(!aire){
    // Puerta lacada con dintel curvo, cuerda de arroz y tiras de papel.
    for(const d of [-1,1]){
      const x=-4.1+1.129*d;
      C(x,1.723,-3.86,.139,1.803,.158,rubi,.051*d);
      C(x,.258,-3.86,.186,.371,.194,0x392654);
      C(x-.082*d,2.937,-3.86,.173,.074,.173,oro);
      for(let j=0;j<2;j++){
        const xx=-4.1+(j*.367+.229)*d;
        C(xx,1.81+j*.157,-3.721,.032,.122,.018,marfil,d*.641);
        C(xx-.054*d,1.649+j*.157,-3.711,.032,.121,.018,marfil,d*.641);
      }
    }
    C(-4.1,2.657,-3.86,1.52,.085,.149,rubi);
    C(-4.1,3.142,-3.86,1.792,.142,.211,rubi);
    C(-4.1,2.84,-3.62,.178,.252,.054,oro);
    C(-4.1,2.84,-3.56,.133,.213,.051,noche);
    T(0x222453,[-6.3,3.734,-3.877,0],[-5.719,3.41,-3.877,.144],[-4.1,3.34,-3.877,.235],[-2.481,3.41,-3.877,.144],[-1.9,3.734,-3.877,0]);
    T(0xebae45,[-5.17,2.474,-3.76,.046],[-4.1,2.012,-3.76,.085],[-3.03,2.474,-3.76,.046]);
    // Cerezos sobre rocas a distintas distancias.
    for(const d of [-1,1]){
      const x=d*6.476;
      B(x,-.351,-1.594,2.644,.786,2.023,0x394869);
      B(x,.049,-1.594,2.37,.636,1.893,0x5ba533);
      T(0x67333c,[x,.102,-1.362,.281],[x+.382*d,1.425,-1.687,.204],[x-.468*d,2.94,-1.711,.08]);
      T(0x67333c,[x+.341*d,1.394,-1.694,.167],[x+1.033*d,1.791,-1.596,.127],[x+1.412*d,2.913,-1.115,.093]);
      for(let j=0;j<27;j++){
        const u=j*2.399,t=Math.sqrt(j/27);
        B(x+cos(u)*t*2.03,3.719-t*.984+.216*sin(j*62),-1.426+sin(u)*t*1.477,.886,.643,.826,[0xff6491,0xffb9d6,0xff887b][j%3],0,0,9);
      }
      for(let j=0;j<31;j++){
        const x0=x+cos(j*2.4)*1.79,z=-1.283+sin(j*2.4)*1.222;
        B(x0,.543,z,.182,.357,.133,j%2?0x1ec46c:0x85d826,j*1.37);
        if(j%2===1)B(x0,.669,z,.112,.114,.118,j%3?0xf6486c:0xffca30);
      }
    }
  }
  cielo.fin();faros.fin();
  const nubes=lote(mundo),niebla=aire?[0xffd2c2,0x9c78db,0x7254b8]:[0xffffff,0xb0e9ff,0xdafffd];
  for(let j=0;j<11;j++){
    const x=(j%6-2.5)*7.782,y=aire?(j<6?7.615:-4.936):8.735,z=j<6?-13:-8;
    for(let l=0;l<8;l++){
      const r=1.334+.692*cos(l*2.511+j*1.465);
      nubes.bola(x+.974*l-3.926,y+.182*l,z-.166*l,1.648+r*.39,r+.615,1.931,niebla[0],0,0,13);
      nubes.bola(x+.974*l-3.926,y+.182*l-.87,z-.166*l+.19,1.629+r*.44,r+.18,1.847,niebla[1],0,0,12);
    }
  }
  if(aire)for(let j=0;j<17;j++){
    const x=(j-8)*1.42;
    nubes.bola(x,-2.994+.501*sin(j*3.541),1.137,1.614,1.052,1.6,j%3?0xffc5c6:0xe2aed8,0,0,14);
  }
  const viento=nubes.fin(),luceros=lote(mundo,true);
  for(let j=0;j<112;j++){
    const x=13.2*sin(j*21.748),y=3.66*cos(j*73.4),z=-7.2+7.1*sin(j*4.165),r=.013+.028*sin(j)**2;
    luceros.bola(x,y,z,r,r*1.667,r*.8,j%3?0xfff1ab:0xffc8e6,j,0,6);
    if(!(j%5))luceros.bola(x,y,z,r*2,r*.37,r,marfil,0,0,6);
  }
  const polen=luceros.fin();
  return t=>{
    viento.position.x=1.449*sin(.245*t);
    polen.position.set(.335*sin(t),.431*sin(.667*t),1.218*sin(t*.661));
  };
}

// Agua poco profunda: caústicas, reflejos en movimiento y espuma dibujada
// en una sola superficie animada. Sin mapas de entorno ni segundo pase.
function mar(H,mundo){
  const reloj={value:0};
  const agua=new H.Mesh(new H.PlaneGeometry(144,144),new H.ShaderMaterial({
    uniforms:{reloj},vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float reloj;
      void main(){
        float t=reloj*.9;
        vec2 uv=p*vec2(2.1,3.64);
        float a=sin(uv.y*1.71-t+.85*sin(uv.x+t*.27));
        float b=sin(uv.x+.28*t+1.24*sin(uv.y+t));
        float c=sin(uv.y*3.2+t*1.71+.72*sin(uv.x*2.7-t));
        float k=a+.8*b+.72*c;
        vec3 col=mix(vec3(.035,.48,.85),vec3(.14,.903,.835),smoothstep(-3.,1.72,p.y+k*.28));
        col=mix(col,vec3(.85,.98,1.),smoothstep(3.,16.,p.y));
        float sol=1.-smoothstep(.1,2.75,abs(p.x-3.18+.3*b-.17*p.y));
        col+=vec3(.192,.13,.01)*sol;
        col+=vec3(.52,.28,.17)*smoothstep(1.794,2.182,k);
        col+=vec3(.56,.33,.22)*smoothstep(1.067,1.84,a+c)*sol;
        gl_FragColor=vec4(col,1.);
      }`
  }));
  agua.rotation.x=-PI/2;agua.position.y=-.083;mundo.add(agua);
  return t=>reloj.value=t;
}

function vuelo(lote,mundo,actor){
  const avanzar=montura(lote,mundo,actor);
  const cometas=lote(mundo,true);
  for(let j=0;j<40;j++){
    const t=j*TAU/40,x=cos(t),y=sin(t);
    cometas.bola(x*5,y*2.9+.326,.8*sin(j*2.3),.314,.016,.024,j%3?marfil:0xffcb41,t);
  }
  const rafaga=cometas.fin();
  let edad=0,rumbo=0,estado='',direccion=0,objetivo=0;
  const pulso=(k,a)=>{estado=a;rumbo=k-1;edad=0;};
  function frame(t,dt,cam,vertical,quieto){
    edad+=dt;
    const error=estado==='error',u=estado?suave(Math.min(1,edad/.956)):0;
    const v=quieto?0:u,d=error?-v:v;
    direccion+=(objetivo-direccion)*(1-Math.exp(-dt*8));
    rafaga.visible=v>.04;
    rafaga.position.z=v*3.86;
    rafaga.rotation.z=.397*v;
    avanzar(t,quieto?0:v*rumbo+(1-v)*direccion*.22,d,vertical);
    const dist=Math.max(10.68,(vertical?12.826:13.644)/cam.aspect)+v*1.21;
    cam.position.set(.149*sin(.74*t)+rumbo*v*1.718,1.752-.755*d,dist-v*.573);
    cam.lookAt(.817*rumbo*v,.409+.23*d,0);
  }
  return {pulso,frame,apuntar:k=>{objetivo=k-1;}};
}

function liberar(mundo){
  const recursos=new Set([mundo.background]);
  mundo.traverse(o=>{
    recursos.add(o.geometry);
    if(o.material)recursos.add(o.material);
  });
  for(const r of recursos)r?.dispose?.();
}

function abrir(s,i,mascota){
  const H=window.THREE,st=s.st,obj=s.pl[i].obj,antiguo=obj?.parent;
  const marco=st.host?.closest?.('#fzov');
  if(!H||!marco||!antiguo||!st.cam||!st.r||!G.FZK?.canvasTex||st.rescate||st.ahorro||st.dead||
     st.s!==s.board||st.finTravesia||st.render2||localStorage.kFzMareas==='0')return null;
  const aire=!mascota,quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kFzCam==='0'||localStorage.kCine==='0';
  const mundo=new H.Scene(),cam=new H.PerspectiveCamera(39,st.cam.aspect,.07,120);
  const actor=new H.Group(),u=obj.userData,aparta=u.aparta,orb=st.orbOn;
  const pos=obj.position.clone(),rot=obj.quaternion.clone(),vis=obj.visible,paisaje=st.paisajeViaje;
  let soltar,tiempo=0,viaje,fondo,olas,fin=false,cancelar,iniciado=false;
  const cierre=new Promise(resolve=>cancelar=resolve);
  const cerrar=()=>{
    if(fin)return;
    fin=true;cancelar(-1);
    const j=st.upd.indexOf(tick);if(j>=0)st.upd.splice(j,1);
    if(st.render2===pintar)st.render2=null;
    if(st.finTravesia===cerrar)delete st.finTravesia;
    if(iniciado){
      if(paisaje===undefined)delete st.paisajeViaje;else st.paisajeViaje=paisaje;
      st.orbOn=orb;marco.classList.remove('fz-en-isla');
      antiguo.add(obj);obj.position.copy(pos);obj.quaternion.copy(rot);obj.visible=vis;
      if(aparta===undefined)delete u.aparta;else u.aparta=aparta;
      soltar?.();
    }
    liberar(mundo);
  };
  function tick(_,dt){
    if(fin||window.kPause?.paused)return;
    const paso=Math.max(0,Math.min(.07,dt));
    if(!quieto)tiempo+=paso;
    fondo(tiempo);olas?.(tiempo);
    viaje.frame(tiempo,paso,cam,cam.aspect<1.12,quieto);
  }
  function pintar(r){
    if(cam.aspect!==st.cam.aspect){
      cam.aspect=st.cam.aspect;cam.updateProjectionMatrix();
      tick(0,0);
    }
    // Mantener el velo de color detrás de los actores también en retrato.
    const fondoZ=Math.max(0,cam.position.z-10);
    mundo.fog.near=12+fondoZ;mundo.fog.far=45+fondoZ;
    r.render(mundo,cam);
  }
  try{
    const lote=taller(H);
    mundo.add(new H.HemisphereLight(0xfffafe,aire?0xffb2d4:0xb7faff,1.883));
    const sol=new H.DirectionalLight(0xffebbd,2.11);sol.position.set(-5,6,6);mundo.add(sol);
    const borde=new H.DirectionalLight(0xffdda6,2.86);borde.position.set(5,4,-4);mundo.add(borde);
    fondo=horizonte(H,lote,mundo,aire);
    if(!aire)olas=mar(H,mundo);
    viaje=aire?vuelo(lote,mundo,actor):archipielago(lote,mundo,actor,mascota.tipo);
    actor.scale.setScalar((aire?1.48:1.77)/(u.h||1.55));
    iniciado=true;actor.add(obj);obj.position.set(0,0,0);obj.rotation.set(0,0,0);obj.visible=true;
    u.aparta={flexion:0};soltar=G.FZ_MIYAJIMA?.aBordo?.(obj);
    st.finTravesia=cerrar;st.orbOn=false;st.paisajeViaje=aire?'floracion':'espejo';
    marco.classList.add('fz-en-isla');
    tick(0,0);
    st.upd.push(tick);st.render2=pintar;
    return {cerrar,cierre,pulso:viaje.pulso,apuntar:viaje.apuntar,
      tocar(o,botones){
        // También se puede pulsar sobre el tesoro en el mundo, sin taparlo con
        // botones flotantes. La proyección se calcula sólo al levantar el dedo.
        o.addEventListener('click',ev=>{
          if(fin||window.kPause?.paused||ev.target.closest('button'))return;
          const r=st.r.domElement.getBoundingClientRect();
          let elegido=-1,distancia=Math.max(26,Math.min(r.width*.112,r.height*.103));
          viaje.joyas.forEach((g,k)=>{
            const p=g.position.clone().project(cam);
            const d=Math.hypot((p.x+1)*r.width*.5+r.x-ev.clientX,(1-p.y)*r.height*.5+r.y-ev.clientY);
            if(d<distancia){distancia=d;elegido=k;}
          });
          if(elegido>=0)botones[elegido].click();
        });
      }
    };
  }catch(e){
    cerrar();console.warn('Escena de relato en reserva',e);return null;
  }
}
const signos=[
  '<path fill="#0e709f" d="M3 33C16 36 11 5 31 8Q45 9 43 23Q31 15 27 28Q27 41 45 31Q44 44 21 41Q8 40 3 33"/><path d="M11 32Q25 8 37 13Q21 12 21 28Q17 40 11 32" fill="#56edf6"/>',
  '<path fill="#873986" d="M30 3A21 21 0 1 0 44 32Q14 34 30 3"/><path fill="#f097ec" d="M24 5A20 20 0 0 0 13 38Q4 21 24 5M35 9L38 15 44 18 38 20 35 27 32 20 26 18 32 15Z"/>',
  '<circle cx="24" cy="24" r="19" stroke="#e34825" stroke-width="7" stroke-dasharray="4 6" fill="none"/><circle cx="24" cy="24" r="13" fill="#f55c18"/><circle cx="21" cy="20" r="8" fill="#ffa124"/>'
];
const icono=i=>'<svg viewBox="0 0 48 48" aria-hidden="true">'+signos[i]+'</svg>';
async function elegir(vista,cuerpo,botones,reaccion){
  const o=G.FZK.ovl('<div class="modal fl-marco fl-rastro"><header>'+cuerpo+'</header><div class="fl-joyas">'+
    botones.map((b,k)=>'<button class="btn" type="button" data-k="'+k+'">'+b+'</button>').join('')+'</div></div>','fl-oceano');
  const bs=[...o.querySelectorAll('button')];
  let resolver;
  const espera=new Promise(r=>resolver=r);
  bs.forEach((b,k)=>b.onclick=()=>{
    if(window.kPause?.paused||b.disabled)return;
    bs.forEach(q=>q.disabled=true);resolver(k);
  });
  const observador=new MutationObserver(()=>{
    if(!o.isConnected)resolver(-1);
    else if(vista.apuntar){
      const foco=bs.findIndex(b=>b.classList.contains('gp-focus'));
      vista.apuntar(foco<0?1:foco);
    }
  });
  if(vista.apuntar)for(const [k,b] of bs.entries()){
    observador.observe(b,{attributes:true,attributeFilter:['class']});
    b.onfocus=b.onpointerenter=b.onpointerdown=()=>vista.apuntar(k);
    b.onblur=b.onpointerleave=b.onpointercancel=()=>vista.apuntar(1);
  }
  observador.observe(o.parentNode,{childList:true});
  try{
    const k=await Promise.race([espera,vista.cierre]);
    if(reaccion&&k>=0)await Promise.race([reaccion(o,k,bs[k]),vista.cierre]);
    return k;
  }finally{observador.disconnect();o.remove();}
}
function inicio(A,vista,i,pasos){
  return elegir(vista,'<h3>La isla de las mascotas</h3><p><b>'+A.esc(A.S.pl[i].name)+
    '</b>, memoriza los '+pasos+' tesoros y guía a tu mascota en el mismo orden para ganar el lazo dorado.</p>',['Ver el camino','Pasar']);
}
async function dragon(A,i,v,aciertos,meta,opciones){
  const s=A.S;
  const vista=abrir(s,i);
  if(!vista)return null;
  try{
    s.who=i;
    const claves=[(v+1)%3,(v+2)%3];
    const pistas='<div class="fl-signos"><i>'+icono(claves[0])+'</i><strong>?</strong><i>'+icono(claves[1])+'</i></div>';
    const cabeza='<h3>Dragón de las tormentas</h3><p><b>'+A.esc(s.pl[i].name)+
      '</b>, ¿qué signo falta? · '+aciertos+' de '+meta+' aciertos</p>'+pistas;
    return await elegir(vista,cabeza,opciones.map((o,k)=>icono(k)+'<span>'+o+'</span>'),async(o,k,b)=>{
      const exito=k===v;
      b.classList.add(exito?'fl-luz':'fl-error');
      o.querySelector('strong').innerHTML=icono(v);
      o.querySelector('p').textContent=exito?'¡Bien! El dragón atraviesa las nubes.':'Faltaba '+opciones[v].toLowerCase()+'. ¡Buen intento!';
      vista.pulso(k,exito?'bien':'error');
      G.FZK.fxNoise?.(0,.46,.041,exito?1830:619);
      await A.sleep(1170);
      while(s===G._fz()&&!s.st.dead&&window.kPause?.paused)await A.sleep(100);
    });
  }finally{vista.cerrar();}
}
G.FZ_MAREAS={abrir,inicio,dragon};
})(K.games);
