// Dos desvíos de la aventura regional. La cámara y el personaje se prestan
// al paseo. Cada pieza pertenece a la escena que libera FZ_VIAJES al cerrar.
(() => {
'use strict';
const G=K.games, {PI,cos,sin}=Math, vuelta=2*PI;
const lote=()=>G.FZ_FX2.B();
const noche=0x25203f,rojo=0xd52143,seda=0xffefd1,oro=0xffb739,menta=0x64e6cd,rosa=0xff86a6;
const mezcla=(x,y,k)=>x+(y-x)*k;
const paso=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
const colocar=(g,o,x=0,y=0,z=0,k=1)=>{g.add(o);o.position.set(x,y,z);o.scale.setScalar(k);return o;};
// Pequeño halo con una sola textura compartida y antialias en la fuente.
function halo(a){
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const c=cv.getContext('2d'),l=c.createRadialGradient(32,32,0,32,32,32);
  l.addColorStop(0,'#fff');l.addColorStop(.28,'#fff8');l.addColorStop(.63,'#fff2');l.addColorStop(1,'#fff0');
  c.fillStyle=l;c.fillRect(0,0,64,64);
  const tex=new a.T.CanvasTexture(cv);
  return (g,x,y,z,k,color,opacity)=>colocar(g,new a.T.Sprite(new a.T.SpriteMaterial({
    map:tex,color,depthWrite:false,toneMapped:false,blending:a.T.AdditiveBlending,opacity,transparent:true})),x,y,z,k);
}
// Unificar sólo las normales de la misma esfera. Las costuras entre
// colores y la silueta de las orejas conservan sus aristas.
function suaves(a){
  const esf=new a.T.SphereGeometry(.5,18,12).toNonIndexed();
  const piezas=()=>{
    const b=lote(),add=b.add;
    b.add=(k,...datos)=>add(k==='sph'?esf:k,...datos);
    return b;
  };
  const pintar=(g,b,plano=false)=>{
    const m=a.lote(g,b,plano);
    if(!plano){
      const {position,normal}=m.geometry.attributes;
      // Acumular las normales por vértice sin retener tablas por fotograma.
      const n=new Map(),k=[],v=new a.T.Vector3();
      for(let j=0;j<position.count;j++){
        const clave=Math.round(position.getX(j)*1e4)+','+Math.round(position.getY(j)*1e4)+','+Math.round(position.getZ(j)*1e4);
        if(!n.has(clave))n.set(clave,new a.T.Vector3());
        k.push(n.get(clave).add(v.fromBufferAttribute(normal,j)));
      }
      for(const valor of n.values())valor.normalize();
      k.forEach((p,j)=>normal.setXYZ(j,p.x,p.y,p.z));
      m.material.flatShading=false;m.material.roughness=.91;
    }
    return m;
  };
  return {piezas,pintar};
}
const encuadre=(cam,x,y,z,tx,ty,tz,ancho,alto)=>{
  const horizontal=paso(1,2,cam.aspect);
  const dist=Math.max(alto,ancho/cam.aspect);
  cam.fov=2*Math.atan(dist/Math.hypot(x-tx,y-ty,z-tz)/2)*180/PI;
  // En teléfono vertical retrocede en vez de deformar los bordes.
  const zoom=cam.fov>66?Math.tan(cam.fov*PI/360)/Math.tan(33*PI/180):1;
  cam.fov=Math.min(cam.fov,66);cam.updateProjectionMatrix();
  cam.position.set(tx+(x-tx)*zoom,ty+(y-ty)*zoom,tz+(z-tz)*zoom);
  cam.lookAt(tx,ty-horizontal*.21,tz);cam.updateMatrixWorld();
};
function brillos(a,g,n,c){
  const b=lote();
  for(let i=0;i<n;i++){
    const x=sin(i*45.17)*16,y=sin(i*17.23)*7,z=-6-9*(i%14)/14,k=.046+.095*sin(i*4)**2;
    b.add('ico',x,y,z,k,k*2.4,k,c).add('ico',x,y,z,k*2.4,k,k,c);
  }
  return a.lote(g,b,true);
}
// La piel de Sora se dibuja con anillos. Las secciones se estrechan hacia
// la cola. La franja de luz, la garganta y los pliegues son color por vértice.
const perfilSora=[
    [-3.68,-.26,.015,.012],[-3.64,-.22,.44,.46],[-3.48,-.12,.89,.86],
    [-3.17,-.04,1.20,1.19],[-2.74,0,1.43,1.43],[-2.28,.015,1.53,1.56],
    [-1.8,.001,1.58,1.63],[-1.17,-.035,1.59,1.61],[-.46,-.057,1.51,1.52],
    [.2,-.089,1.34,1.32],[.84,-.126,1.11,1.11],[1.5,-.142,.82,.87],
    [2.05,-.089,.59,.62],[2.59,.09,.37,.46],[3.01,.33,.26,.34],[3.37,.61,.124,.21]
  ];
function piel(a,raiz){
  const T=a.T,pts=[],col=[],norm=[],anillos=[],indices=[],c=new T.Color();
  const perfil=perfilSora;
  const n=48;
  for(let i=0;i<perfil.length;i++){
    const [x,y,h,r]=perfil[i],fila=[];
    for(let j=0;j<n;j++){
      const q=vuelta*j/n,v=cos(q),z=sin(q),m=Math.min(j,n-j);
      fila.push([x,y+h*v,r*z]);
      const tono=m<6?0x68cbdc:m<8?0x378cd0:m<13?0x2556a4:m===13?0x2c3467:m===14?0x9ed4e3:m<22?0xfff0da:0xc8abe8;
      c.set(tono);
      if(i<2)c.lerp(new T.Color(0x689ed8),.2);
      if(m>15&&m%2===0)c.multiplyScalar(.87);
      col.push(c.r,c.g,c.b);
    }
    anillos.push(fila);
  }
  const u=new T.Vector3(),v=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3();
  for(let i=0;i<perfil.length;i++)for(let j=0;j<n;j++){
    const k=i*n+j,l=i*n+(j+1)%n;
    pts.push(...anillos[i][j]);
    u.subVectors(p.set(...anillos[Math.min(i+1,perfil.length-1)][j]),q.set(...anillos[Math.max(0,i-1)][j]));
    v.subVectors(p.set(...anillos[i][(j+1)%n]),q.set(...anillos[i][(j+n-1)%n]));
    v.cross(u).normalize();norm.push(v.x,v.y,v.z);
    if(i)indices.push(k-n,l-n,k,l-n,l,k);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(indices);
  colocar(raiz,new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.72})));
}
// Montura del festival. Proyectamos la falda acolchada sobre las
// mismas elipses del animal, en el espacio local del lomo. El vivo
// inferior entra en la piel para evitar grietas al inclinarse.
function lomoSora(x,z){
  const i=perfilSora.findIndex(p=>p[0]>=x);
  if(i<1)return 0;
  const a=perfilSora[i-1],b=perfilSora[i],k=(x-a[0])/(b[0]-a[0]);
  const radio=mezcla(a[3],b[3],k);
  return mezcla(a[1],b[1],k)+mezcla(a[2],b[2],k)*Math.sqrt(Math.max(0,1-(z/radio)**2));
}
function montura(T,b){
  const p=[],rgb=[],tinte=new T.Color(),n=64;
  const costura=(a,r,f,h)=>{
    const x=-1.03+cos(a)*r,z=sin(a)*r;
    return [x,mezcla(1.59,lomoSora(x,z),f)+h,z];
  };
  // Por fuera, ribete oro, bandas de coral y cordón azul marino.
  const filas=[[1.365,0,.065],[1.418,.03,.048],[1.426,.09,.03],[1.436,.56,.036],
    [1.432,.68,.04],[1.414,.82,.03],[1.395,.9,.022],[1.377,1,.028],[1.34,1,-.117]];
  const colores=[0xe73952,0xffc34a,0xab2144,0xffc752,0x612149,0x343d7f,0x233663,0x193458];
  for(let j=0;j<n;j++){
    const u=vuelta*j/n,v=vuelta*(j+1)/n;
    for(let k=0;k<filas.length-1;k++){
      const a=costura(u,...filas[k]),c=costura(v,...filas[k]);
      const d=costura(u,...filas[k+1]),e=costura(v,...filas[k+1]);
      tinte.set(k===2&&j%4<2?0xe1324a:colores[k]);
      for(const pt of [a,c,d,c,e,d]){
        p.push(...pt);rgb.push(tinte.r,tinte.g,tinte.b);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  b.addG(g);
  // Dos nudos de cordón y un cascabel a cada lado.
  for(const d of [-1,1]){
    const q=1.45*d;
    b.add('ico1',-1.03,1.21,q,.176,.183,.147,oro)
      .add('ico',-1.03,1.21,q+.077*d,.089,.092,.046,0x5ae8e2);
    for(const l of [-1,1]){
      b.add('tor',-1.03+.135*l,1.24,q,.26,.169,.124,oro,0,0,.45*l);
      b.seg([-1.03,1.21,q],[-1.03+.125*l,1.04,q+d*.065],.031,.024,0xe73541);
    }
    b.seg([-1.03,1.17,q],[-1.03,.933,1.561*d],.026,.026,oro,'cyl');
    b.add('ico1',-1.03,.901,1.574*d,.201,.199,.175,oro)
      .add('ico',-1.03,.872,1.65*d,.04,.041,.02,noche);
  }
}
function ballena(a,ruta=false){
  const g=a.grupo(a.s,0,26,0),cielo=a.grupo(g),r=a.grupo(g),cola=a.grupo(r,3.22,.52,0);
  const {piezas,pintar}=suaves(a),luz=halo(a);
  const aletas=[],ojos=[],b=piezas(),f=piezas(),luces=lote(),nubes=lote(),tierra=lote();
  g.visible=false;
  piel(a,r);
  for(const d of [-1,1]){
    // Aletas en dos tonos, contorno crema, aleteo desde la axila.
    const aleta=a.grupo(r,-.37,-.32,d*1.26);
    const ala=piezas();
    ala.add('sph',.56,-.03,d*.69,.98,.299,2.34,0xffeddb,.62*d)
      .add('sph',.56,.033,d*.69,.981,.303,2.34,0x3187ce,.62*d)
      .add('sph',.8,.166,d*1.01,.48,.095,1.15,0x7aece6,.63*d);
    pintar(aleta,ala);aletas.push(aleta);
    f.add('sph',.54,.11,d*.8,1.15,.4,2.44,0x2373bb,.53*d,0,.15)
      .add('sph',.52,.19,d*.81,.94,.386,2.37,0x57cde0,.53*d,0,.15)
      .add('sph',.73,.32,d*1.17,.27,.1,1.25,0xffdf94,.53*d,0,.15);
    const ojo=a.grupo(r,-2.45,.018,1.512*d),iris=piezas();
    ojo.rotation.y=-d*.27;
    iris.add('sph',0,0,.012*d,.45,.539,.18,noche)
      .add('sph',.003,-.14,d*.072,.324,.173,.087,0x1e81c8)
      .add('sph',-.081,.098,d*.104,.149,.172,.06,0xffffff)
      .add('sph',.074,-.08,d*.102,.069,.075,.037,0xffffff);
    pintar(ojo,iris,true);ojos.push(ojo);
    const sonrisa=[[-3.56,-.212,.704],[-3.41,-.236,1.013],[-3.23,-.243,1.149],[-3.01,-.194,1.321],[-2.89,-.141,1.389]];
    for(let j=1;j<sonrisa.length;j++){
      const v=sonrisa[j-1],w=sonrisa[j];
      luces.seg([v[0],v[1],v[2]*d],[w[0],w[1],w[2]*d],.031,.026,0x281c46,'cyl');
    }
    b.add('sph',-2.02,-.176,1.618*d,.39,.149,.057,0xff8899)
      .add('sph',-2.51,.44,1.406*d,.309,.075,.056,noche,-d*.4,0,.11);
    for(let i=0;i<4;i++){
      const x=-1.72+i*.51;
      luces.add('ico',x,.54+.134*sin(4*i),d*(1.534-i*.075),.125,.24,.098,0xffec9d)
        .add('ico',x,.54+.134*sin(4*i),d*(1.534-i*.075),.274,.109,.09,0xffec9d);
    }
  }
  pintar(cola,f);
  // Gemelos viajeros. El cuerpo, las aletas y los ojos ya están
  // modelados. Separar su expresión de la de Sora sin duplicar geometría.
  const banco=[];
  if(ruta&&a.migracion){
    for(let j=0;j<2;j++){
      const viajero=r.clone();
      viajero.name=j?'Cría de la corriente':'Guía de la corriente';
      g.add(viajero);
      const parte=o=>viajero.children[r.children.indexOf(o)];
      banco.push({viajero,cola:parte(cola),ojos:ojos.map(parte),alas:aletas.map(parte)});
    }
  }
  // Manta cosida sobre el lomo y circuito de siete losas. Los nodos 1-3
  // y 4-6 forman dos arcos, las dos corrientes llegan al mismo embarcadero.
  const y=1.711;
  montura(a.T,b);
  b.add(new a.T.CylinderGeometry(1.378,1.378,.091,64).toNonIndexed(),
    -1.03,1.651,0,1,1,1,0xd33a50);
  for(let j=0;j<32;j++){
    const t=j*PI/16;
    b.add('box',-1.03+1.29*cos(t),1.697,1.29*sin(t),.08,.025,.033,seda,-t);
  }
  const camino=[],faros=[],senales=[];
  if(!ruta)for(const d of [-1,1]){
    const punta=lote();
    for(let i=0;i<2;i++)for(const l of [-1,1])
      punta.add('box',i*.34*d,l*.124,0,.365,.161,.105,0xffeb85,0,0,-d*l*.825);
    const flecha=a.grupo(g,d*3.23,2.31,0);
    a.lote(flecha,punta,true);luz(flecha,0,0,-.1,2.18,0xffac33,.6);senales.push(flecha);
  }
  if(!ruta)for(let j=0;j<7;j++){
    const t=PI*(.5+j/3.5),x=-1.03+.91*cos(t),z=.91*sin(t);
    camino.push([x,z]);
    b.add('cyl12',x,y,z,.542,.082,.542,oro).add('cyl12',x,y+.041,z,.458,.042,.458,j===0?seda:j<=3?0x3a6cb0:0x118571);
    const faro=a.grupo(r,x,y+.21,z);
    a.lote(faro,lote().add('ico',0,0,0,.153,.333,.151,seda).add('ico',0,0,0,.32,.14,.15,oro),true);
    faros.push(faro);
  }
  a.lote(r,b);
  const constelacion = a.lote(r,luces,true);
  for(const b of banco)b.viajero.add(constelacion.clone());
  const sol=colocar(cielo,new a.T.Mesh(new a.T.CircleGeometry(3.74,42),new a.T.MeshBasicMaterial({color:0xffefb8,fog:false,depthWrite:false})),4,4,-31);
  const fuji=G.FZ_FX2.fuji(17,9);colocar(cielo,fuji,-2,-8.51,-25);
  const fulgor=luz(cielo,0,0,0,23,0xffae6a,.41);
  const cumbres=lote();
  for(let j=-8;j<=8;j++){
    const h=6.38+2.74*cos(1.43*j);
    cumbres.add('cone',j*4,-7.18,-26,12,h,10,j%2?0x955c9b:0x855da6);
  }
  a.lote(cielo,cumbres);
  const chispas=brillos(a,cielo,125,0xffefa1);
  // Tres capas de nubes de algodón, con luz rosada que nace bajo cada lóbulo.
  // Una única geometría de color, sin transparencias ni sombras de cada nube.
  const mar=ruta&&a.marNubes;
  if(!mar)for(let j=0;j<38;j++){
    const x=sin(j*17.29)*23,z=-28+(j%13)*2.05,y=-5.5+1.76*cos(j*2.797);
    const luz=j%3?0xffe6ca:0xffd7df;
    nubes.add('sph',x,y-.61,z,8.7,2.59,4.52,j%3?0xfbb3be:0xd9b2dd);
    for(let k=-2;k<=2;k++){
      const h=(1.6+cos(k*1.15)+.52*sin(j*3+k))*1.47;
      nubes.add('sph',x+k*1.55,y,z+.42*sin(k),3.84,h,3.18,luz)
        .add('sph',x+k*1.55,y+h*.18,z-.21,3.53,h*.75,2.72,0xfff3d9);
    }
    if(j%3===1)tierra.add('ico1',x,-7+.3*sin(j),z,5.7,3.7,6.6,0xdd85a7);
  }
  if(!mar)a.lote(cielo,tierra);
  const algodon=mar?mar(cielo):a.lote(cielo,nubes,true);
  // El rocío de Sora se separa en cuatro arcos y se afina en la punta.
  // Los cuatro bordes nacen en el eje de la cola. Tiras continuas
  // sin solapes entre cajas ni parpadeo al ladear la cámara.
  const estela=a.grupo(r,3.22,.52,0);
  const colores=[0xff847c,0xffd37c,0xfff2be,0x8fe8cf],pos=[],rgb=[];
  function borde(w,k){
    const grosor=.161*(1-w)*paso(0,.135,w);
    pos.push(w*10,.055+1.96*sin(w*PI*.96)+(k-1.5)*grosor,-.21-.39*w);
  }
  for(let k=0;k<4;k++){
    const c=new a.T.Color(colores[k]);
    for(let i=0;i<32;i++){
      const w=i/32,v=(i+1)/32;
      borde(w,k);borde(v,k);borde(v,k+1);borde(w,k);borde(v,k+1);borde(w,k+1);
      for(let j=0;j<6;j++)rgb.push(c.r,c.g,c.b);
    }
  }
  const banda=new a.T.BufferGeometry();
  banda.setAttribute('position',new a.T.Float32BufferAttribute(pos,3));
  banda.setAttribute('color',new a.T.Float32BufferAttribute(rgb,3));
  estela.add(new a.T.Mesh(banda,new a.T.MeshBasicMaterial({vertexColors:true,side:a.T.DoubleSide})));
  // Una V de grullas de papel. Las alas comparten un batido desfasado.
  const grullas=[];
  for(let j=-2;j<=2;j++){
    const o=a.grupo(cielo),c=lote(),alas=[];
    c.add('ico',0,0,0,.83,.34,.39,seda)
     .add('box',-.37,.146,0,.091,.55,.094,seda,0,0,.69)
     .add('ico',-.59,.36,0,.28,.14,.14,rojo)
     .add('ico',-.77,.318,0,.36,.089,.084,oro,0,0,.32);
    a.lote(o,c,true);
    for(const d of [-1,1]){
      const q=lote();
      q.add('ico',.12,0,d*.46,.69,.126,1.08,j%2?0xffb081:0xffda87)
       .add('ico',.27,0,d*.81,.34,.086,.67,seda);
      alas.push(a.lote(o,q,true));
    }
    o.scale.setScalar(1-.116*Math.abs(j));grullas.push({o,alas,j});
  }
  const chorro=a.grupo(r,-2.28,1.4,0);
  for(const d of [-1,1]){
    const rama=lote();
    const arco=h=>[-.49*h,2.55*h-1.87*h*h,d*h*.54];
    for(let j=0;j<10;j++){
      const h=j/10;
      rama.seg(arco(h),arco(h+.1),.111-.097*h,.1013-.097*h,j<6?menta:seda,'cyl');
    }
    a.lote(chorro,rama,true);
  }
  const lluvia=lote();
  for(let i=0;i<61;i++){
    const ang=i*4.71,r=1.92+1.035*cos(3*i);
    lluvia.add('ico',r*cos(ang),.7+1.52*sin(ang),i%7*.25-1,.144,.317,.116,[0xffed8b,0xfbc7d4,menta][i%3]);
  }
  const fiesta=a.lote(g,lluvia,true);
  // El circuito de varias tiradas coloca a cada viajero en su propia
  // losa. El lomo queda libre para que la ballena nade detrás del camino.
  if(ruta){
    g.visible=true;g.position.y=0;
    r.scale.setScalar(.82);fiesta.visible=false;
    return {g,r,migrar(t,v,control,vertical,ahorro){
      // La posición base depende de las losas. El corte a otro turno no
      // vuelve a arrancar la migración desde el borde de la pantalla.
      for(let j=0;j<banco.length;j++){
        const b=banco[j],o=b.viajero;
        o.visible=!ahorro;
        if(ahorro)continue;
        const reloj=t*(j?1.72:1.26)-j*1.29+v*PI*2;
        const x=vertical?2.1-5.8*v+3.3*j:2.9-11.2*v+5.64*j;
        const alto=vertical?(j?3.89:4.99):(j?2.06:2.68);
        o.position.set(control.x-g.position.x+x-1.2*sin(t*.26),
          control.y-g.position.y+alto+.47*sin(reloj),
          control.z-g.position.z-(j?10.3:13.7)-.64*cos(.42*t+j));
        o.scale.setScalar((vertical?.85:1)*(j?.47:.77));
        o.rotation.set(.11*sin(reloj),.12+.3*cos(.42*t+j),-.174*cos(reloj));
        b.cola.rotation.z=.25+.38*sin(reloj*1.65);
        const abrir=1-.91*paso(.955,1,cos(1.62*t-.97*j-.34));
        for(let d=0;d<2;d++){
          b.ojos[d].scale.y=abrir;
          b.alas[d].rotation.x=(d?-1:1)*(.39+.33*sin(reloj*1.3+d*.39));
        }
      }
    },animar(t,v,fin){
      r.rotation.y=.46+.085*cos(.68*t);
      r.rotation.z=.049*sin(1.74*t);
      cola.rotation.z=.35*sin(t*2.74)+.25;
      aletas.forEach((f,j)=>f.rotation.x=(j?-1:1)*(.34+.31*sin(t*1.91+j*.55)));
      const parpado=1-.94*paso(.95,1,cos(1.58*t+.41*sin(1.18*t)));
      ojos.forEach(o=>o.scale.y=parpado);
      const ola=.18+.71*sin(1.42*t)**4;
      chorro.scale.set(ola,ola*(1+fin),ola);
      estela.rotation.z=.23*cola.rotation.z;
      chispas.position.x=.87*sin(t*.47);
      algodon.position.x=1.77*sin(t*.24);
      for(const {o,alas,j} of grullas){
        o.position.set(7.5+Math.abs(j)*1.65+1.5*sin(.42*t)-14*v,3.7+.27*j+.18*sin(1.87*t+j),-12-1.5*j);
        const ala=.32+.62*sin(t*4.4+j*.74);
        alas[0].rotation.x=ala;alas[1].rotation.x=-ala;
      }
      sol.position.set(7.4,2.41,-30);fulgor.position.copy(sol.position);fulgor.position.z+=.14;
      fuji.position.set(-8.39+2*v,-9.18,-25);fuji.scale.setScalar(1.03);
    }};
  }
  const sombra=a.sombra(r,0,y+.067,0,.87);
  return {g,entrada:0,vuelo:0,lado:1,aciertos:0,ver(cam,actor,t,fin){
    const u=this.entrada,v=this.vuelo,pasoFinal=paso(0,.2,v)*paso(.83,.96,v),giro=sin(PI*v);
    const tramo=v*7,h=Math.min(6,Math.floor(tramo));
    const w=tramo-h;
    const idx=j=>(7+j*this.lado)%7;
    const inicio=camino[idx(h)],meta=camino[idx(h+1)];
    const x=mezcla(inicio[0],meta[0],w),z=mezcla(inicio[1],meta[1],w);
    const brinco=.23*sin(PI*w);
    r.position.set(3.8*(1-u)+.13*sin(t*1.6),.153*sin(t*1.82)-2.45*(1-u)+.51*fin,.11*cos(t));
    r.rotation.y=-.34+.46*giro*this.lado+.09*sin(t*.8);
    r.rotation.z=.157*(this.curva||0)+.033*sin(t*1.83)+.19*(1-u)+.065*fin;
    cola.rotation.z=.39*sin(t*2.95)+.23;
    aletas.forEach((f,j)=>f.rotation.x=(j?-1:1)*(.33+.32*sin(t*2.19+j*.56)));
    const parpado=1-.91*paso(.964,1,cos(1.65*t+.34*sin(t*1.22)));
    ojos.forEach(o=>o.scale.y=parpado);
    faros.forEach((m,j)=>{
      m.visible=j!==0&&idx(j)>h;
      m.rotation.y=t*2.11;m.position.y=y+.25+.047*sin(3*t+j);
    });
    const ola=.29+.69*sin(t*2.145)**2;
    chorro.scale.set(ola,ola*(1+fin),ola);
    sombra.position.set(x,y+.067,z);sombra.material.opacity=.34-.59*brinco;
    actor.position.set(x,y+.07+brinco,z).applyQuaternion(r.quaternion).add(r.position).add(g.position);
    // Los pies y la sombra comparten el plano inclinado de las losas.
    actor.quaternion.copy(r.quaternion);
    actor.rotateY(giro*.83*sin(PI*tramo/3)*this.lado);
    chispas.position.x=sin(t*.84)+.74*sin(3*v);
    fiesta.visible=this.aciertos===3;
    fiesta.rotation.y=t*.73;fiesta.position.y=.19+.21*sin(t*2.1)+fin*3;
    senales.forEach((m,j)=>{
      const d=j?1:-1;
      m.visible=d===this.guia;
      m.position.x=-1+d*(2.432+.197*cos(t*3.84));
      m.position.y=2.37+.093*cos(t*2.19);
    });
    algodon.position.x=1.75*sin(t*.32)+sin(v*PI)*2;
    estela.rotation.z=.25*cola.rotation.z;
    for(const {o,alas,j} of grullas){
      o.position.set(4.9+Math.abs(j)*1.55+1.7*sin(.42*t)-7*v,2.63+.38*j+.22*sin(1.96*t+j),-8-1.5*j);
      o.rotation.y=.14+.46*giro;
      const batido=.27+.73*sin(t*4.4+j*.74);
      alas[0].rotation.x=batido;alas[1].rotation.x=-batido;
    }
    sol.position.set(8.25-4.6*giro,-.1,-30);
    fulgor.position.copy(sol.position);fulgor.position.z+=.13;
    fuji.position.x=-4.62+4.62*giro;
    const acercar=.64*giro+.063*pasoFinal*(1-fin),movil=paso(1.48,2.12,cam.aspect);
    encuadre(cam,-1.93+giro*4.66,29.7+4.37*giro,14.44-giro*2,.55-1.63*acercar,26.4-.54*movil+.53*acercar,.18,10.75-3.88*acercar,8.44+1.89*movil-2.32*acercar);
  }};
}
// El callejón tiene tres vecinos. Cada uno tiene un peto distinto, hocico,
// delantal, cola articulada, reflejo en los ojos y un compás al caminar.
function vecino(a,g,num){
  const raiz=a.grupo(g),cabeza=a.grupo(raiz,0,1.11,0),cola=a.grupo(raiz,.31,.42,-.18);
  const {piezas,pintar}=suaves(a);
  const m=piezas(),f=piezas(),c=piezas(),o=piezas(),piernas=[];
  const piel=[0xffb042,0xffefd1,0x647693][num],contraste=[0xcb5824,0xab5827,0x343154][num],ropa=[0xd61f41,0x039c91,0xc72c45][num];
  m.add('sph',0,.55,0,.85,.84,.68,piel).add('sph',0,.51,.25,.535,.732,.23,seda)
    .add('cyl12',0,.78,0,.87,.122,.74,ropa).add('sph',0,.671,.393,.208,.208,.194,oro)
    .add('box',0,.63,.488,.099,.026,.029,noche);
  if(num)m.add('tcyl',0,.44,0,.96,.65,.743,ropa)
    .add('sph',0,.39,.31,.38,.275,.113,oro)
    .add('sph',0,.4,.351,.33,.228,.07,seda);
  f.add('sph',0,0,0,1.36,1.088,.97,piel).add('sph',0,-.141,.29,.995,.614,.429,seda)
    .add('sph',0,-.095,.505,.142,.086,.062,0x6a353f);
  for(const d of [-1,1]){
    f.add('cone4',d*.41,.436,0,.679,.688,.66,piel,PI/4,0,-.37*d)
      .add('cone4',d*.41,.418,.089,.422,.527,.437,rosa,PI/4,0,-.37*d)
      .add('sph',d*.377,-.141,.418,.179,.08,.05,rosa)
      .add('sph',d*.295,.235,.361,.181,.058,.044,contraste,d*.42,0,-d*.31);
    o.add('sph',d*.249,.007,.456,.168,.223,.075,noche)
      .add('sph',d*.232,.057,.491,.065,.076,.032,0xffffff);
    for(let j=0;j<2;j++)f.seg([d*.417,-.077-.059*j,.407],[d*.726,-.025-.195*j,.352],.014,.008,contraste);
    f.seg([0,-.146,.502],[d*.058,-.182,.507],.016,.014,noche)
      .seg([d*.058,-.182,.507],[d*.129,-.153,.493],.016,.012,noche);
    m.add('sph',.422*d,.52,.138,.219,.479,.262,piel,0,0,.36*d);
    const pie=a.grupo(raiz,.202*d,.265,0);
    pintar(pie,piezas().add('sph',0,-.135,.034,.326,.286,.425,piel));piernas.push(pie);
  }
  for(let j=-1;j<=1;j++)f.add('sph',j*.112,.401,.289,.086,.239,.058,contraste,0,-.75,-j*.28);
  for(let j=0;j<8;j++)c.add('sph',.56*sin(j*.288),.041+j*.111,-.119,.224,.235,.213,j%4===1?contraste:piel);
  if(num===1)f.add('cyl12',0,.459,0,.785,.229,.791,seda).add('sph',0,.69,0,1.049,.433,.899,seda);
  if(num===2)for(const d of [-1,1])f.add('sph',.43+d*.134,.509,.258,.369,.25,.164,rojo,0,0,d*.59);
  pintar(cabeza,f);pintar(raiz,m);pintar(cola,c);
  const parpado=a.lote(cabeza,o,true),sombra=a.sombra(raiz,0,.012,0,1.06);
  return {raiz,mover(x,y,z,giro,t,paso=0){
    const v=t*3.28+num;
    raiz.position.set(x,y,z);raiz.rotation.y=giro;
    cabeza.position.y=1.11+.041*sin(v)+.084*paso;
    cabeza.rotation.set(.054*cos(v),.14*sin(.47*v),.079*sin(v*.68));
    parpado.scale.y=1-.94*pasoCierre(v);
    piernas.forEach((pie,i)=>pie.rotation.x=(i?-1:1)*paso*.96*sin(t*13));
    sombra.material.opacity=.34-.15*paso;
    cola.rotation.set(-.34-.28*sin(v),.23*sin(v*.71),-.074+.32*cos(v*.79));
  }};
}
const pasoCierre=t=>paso(.957,1,cos(t*.52));
// Un santuario de papel entre dos puestos iluminados. El brillo y la
// madera se separan al hornear las piezas, sin añadir luces a la escena.
function barrio(a,farol,sello,bordado=1){
  const g=a.grupo(a.s,0,26,0),casas=lote(),luces=lote(),suelo=lote(),adorno=lote();
  const vecinos=[0,1,2].map(i=>vecino(a,g,i)),luz=halo(a);
  g.visible=false;
  const cesta=a.grupo(g),llave=a.grupo(g),candiles=a.grupo(g);
  const luna=colocar(g,new a.T.Mesh(new a.T.CircleGeometry(2.66,36),new a.T.MeshBasicMaterial({color:0xffedb2})),0,5.37,-20);
  const brillo=brillos(a,g,74,0xffd68f);
  luz(g,0,5.37,-19.9,14.2,0xffb044,.58);
  for(let j=-13;j<=13;j++){
    const h=4+3*sin(j*36.77),x=1.41*j,z=-14-2.32*sin(j*3.72);
    if(!j)continue;
    casas.add('box',x,.5*h,z,1.403,h,1.56,j%2?0x212b61:0x332359);
    for(let i=1;i<h*1.8;i++)for(const d of [-1,0,1]){
      if(cos(i*4+j+d)<.12)continue;
      luces.add('box',x+d*.358,i*.52,z+.784,.238,.24,.06,(j+d)%2?0xffbb58:0xd05dde);
    }
  }
  suelo.add('box',0,-.31,1,24,.54,26,0x23304f);
  for(let j=-7;j<=10;j++)for(let k=-6;k<=6;k++){
    const z=.802*j,x=k*1.37+.678*(j%2);
    suelo.add('box',x,-.052,z,1.328,.09,.774,Math.abs(x)<1.37?0x937ba0:(j+k)%2?0x494780:0x605795);
    const reflejo=Math.abs(Math.abs(x)-2.52)<.69;
    if(reflejo||Math.abs(x)<.77)
      luces.add('box',x+.175*cos(k-j*4.2),.003,z,.291+.47*sin(4*j)**2,.008,.041,reflejo?(x<0?0xcc8c4b:0xeb677b):0x9676ad);
  }
  // Las huellas bajan desde el andén hasta la puerta de los gatos.
  for(let j=0;j<10;j++){
    const d=j%2?1:-1,z=1+j*.598,x=.29*d+.37*sin(j*1.82);
    luces.add('sph',x,.011,z,.23,.018,.208,0xffca60);
    for(let k=-1;k<=1;k++)luces.add('sph',x+.114*k,.011,z-.167+.04*Math.abs(k),.094,.019,.114,seda);
  }
  for(const d of [-1,1]){
    const x=3.71*d,z=-3.37,color=d<0?0x007783:0xc4294f;
    casas.add('box',x,1.83,z,4.33,3.82,2.53,0x71354a)
      .add('box',x,1.85,z+1.24,4.26,2.76,.128,0x4f203e)
      .add('box',x,.53,z+1.96,4.332,1.12,.71,color)
      .add('box',x,1.12,z+1.93,4.49,.135,.88,oro);
    for(let j=-3;j<=3;j++){
      casas.add('box',x+.59*j,.53,z+2.321,.51,.939,.083,color)
        .add('box',x+.59*j,2.75,z+2.099,.559,.457,.083,j%2?color:0xffe5a5);
      luces.add('box',x+.59*j,1.72,z+1.359,.533,1.49,.144,j%2?seda:0xffb040);

    }
    for(const y of [1.39,1.91])casas.add('box',x,y,z+1.47,4.36,.056,.08,noche);
    for(const e of [-1,1]){
      casas.add('cyl',x+e*2.09,1.56,z+2.2,.18,3.14,.18,0x973143);
      for(let j=0;j<7;j++){
        const k=j/6,xx=x+e*(j+.5)*.363;
        casas.add('box',xx,3.21+.31*k**3,z+.47,.387,.32,3.678,0x242149,0,0,e*.329*k*k)
          .add('box',xx,3.023+.31*k**3,z+.47,.387,.128,3.653,oro,0,0,e*.329*k*k);
      }
      farol(adorno,x+e*1.68,2.351,z+2.55,1.32,e>0?0xff9f5d:0xff6572);
      luz(g,x+e*1.68,2.351,z+2.89,2.349,0xff8053,.65);
      luces.add('cyl12',x+e*1.62,1.367,z+2.075,.389,.34,.389,seda);
      if(d===-1){
        casas.add('cyl12',x+e*1.062,1.3,z+1.967,.07,.97,.07,oro);
        for(let j=0;j<3;j++)casas.add('sph',x+e*1.062,1.324+j*.242,z+1.967,.306,.294,.301,[menta,seda,rosa][j]);
      }else sello(luces,x+e*.924,1.514,z+2.234,e===-1?1:0,.603);
    }
    casas.add('cyl12',d*1.177,1.66,-6,.214,3.63,.214,rojo)
      .add('cyl12',d*1.177,.25,-6,.413,.54,.413,noche)
      .add('box',d*2.21,1.52,-6.08,.51,3.44,.47,oro);
    for(let j=0;j<=6;j++){
      const xx=d*(.153+.308*j),y=3.38+.31*(j/6)**3;
      casas.add('box',xx,y,-6,.33,.207,.67,noche,0,0,d*.33*(j/6)**2)
        .add('box',xx,y-.168,-6,.33,.145,.55,rojo,0,0,d*.33*(j/6)**2);
    }
  }
  casas.add('box',0,2.73,-6,3.52,.18,.32,rojo).add('box',0,3,-5.785,.52,.78,.18,oro);
  for(let j=-6;j<=6;j++){
    const x=j*.85,y=3.94+.38*(j/6)**2;
    casas.add('box',x,y,.13,.871,.035,.026,noche,0,0,.127*j/6);
    farol(adorno,x,y-.318,.13,.81,j%2?0xff6f56:0xffc360);
    if(!(j%2))luz(candiles,x,y-.318,.32,1.714,0xffdd7c,.55);
  }
  // Bolitas de arroz en una bandeja y un telar con dos estampas.
  const bol=lote(),flor=lote();
  bol.add('cyl12',0,0,0,1.37,.168,1.15,rojo).add('cyl12',0,.087,0,1.31,.04,1.08,seda);
  for(let k=0;k<3;k++){
    bol.add('sph',(k-1)*.387,.236,0,.39,.39,.39,[rosa,seda,menta][k]);
  }
  bol.add('cyl12',0,.236,0,.049,1.612,.049,oro,0,0,PI/2);
  sello(flor,0,.395,0,bordado,1.083);
  // Bordado de la cofradía y charcos de luz bajo cada puesto.
  const agua=lote(),vivas=lote();
  for(const d of [-1,1]){
    for(const e of [-1,1]){
      const x=3.71*d+1.68*e;
      for(let k=0;k<22;k++){
        const u=k/21;
        agua.add('box',x+.104*sin(k*1.77),.009,-.89+4.79*u,
          (.136+.59*sin(k*2.61)**2)*(1-u*.7),.01,.054+.05*cos(k*3)**2,
          k%4?e<0?0xe07692:0xe59b7e:0xffdf85);
      }
    }
    for(let j=-3;j<=3;j+=2){
      const x=3.71*d+j*.59;
      luces.add('sph',x,2.681,-1.203,.168,.136,.041,seda);
      for(let i=-1;i<=1;i++)luces.add('sph',x+i*.099,2.796-.037*Math.abs(i),-1.203,.06,.082,.04,seda);
    }
  }
  for(let j=0;j<34;j++)vivas.add('ico',1.41*cos(j*2.4),.81+.24*j%1.52,.53*sin(j*2.4),.096,.21,.082,[seda,rosa,menta,oro][j%4]);
  const charcos=a.lote(g,agua,true),papel=a.lote(g,vivas,true);
  a.lote(cesta,bol);a.lote(llave,flor,true);a.lote(candiles,adorno,true);
  a.lote(g,casas);a.lote(g,suelo);a.lote(g,luces,true);
  vecinos[1].raiz.scale.setScalar(1.12);vecinos[2].raiz.scale.setScalar(1.12);
  const sombra=a.sombra(g,0,.016,0,1.39);
  return {g,entrada:0,puesto:0,fiesta:0,ver(cam,actor,t,fin){
    const entrada=this.entrada,u=this.puesto,z=6.7*(1-entrada),x=3.71*u,presto=this.fiesta;
    const marchaEntrada=sin(PI*entrada),marcha=Math.abs(sin(PI*u));
    const gatoX=.87+.34*sin(3*PI*entrada)+x+.066*u;
    const alto=marchaEntrada*.17*Math.abs(sin(t*12));
    vecinos[0].mover(gatoX,alto+.17*fin,z-.57+.24*cos(t*1.32),-.44+PI*(1-entrada)-.146*u,t,marchaEntrada+marcha);
    for(let j=1;j<=2;j++)vecinos[j].mover(j===1?-3.71:3.71,.482,-1.94,(j===1?1:-1)*.25,t+j);
    sombra.position.set(x-.817,.017,z);
    actor.position.set(x-.817,26,z);
    actor.rotation.y=PI*(1-entrada)+.39+1.12*marcha*Math.sign(u);
    brillo.position.y=.467*sin(t*.67)+fin*3;
    charcos.position.x=.071*sin(t*1.85);charcos.scale.z=1+.046*sin(t*2.4);
    papel.visible=presto>.04;
    papel.position.set(x,.19+1.12*presto,-.71);
    papel.rotation.y=t*3;papel.scale.setScalar(.41+.68*presto);
    candiles.position.y=.063*sin(2.7*t);
    luna.position.y=5.37+.24*sin(t);
    const k=Math.abs(u),l=.94+presto*.16;
    cesta.position.set(-3.71,.813-.23*presto+.046*sin(t*2),-.62);
    llave.position.set(3.71,.752-.23*presto+.048*sin(t*2),-.656);
    cesta.scale.setScalar(l);llave.scale.setScalar(l);
    cesta.rotation.y=.281*sin(t*2)+fin*PI*2;
    llave.rotation.y=.385*sin(t*2)+fin*PI*2;
    const movil=paso(1.46,2.13,cam.aspect);
    encuadre(cam,x*.953,28.72-k*.23,z+8.72-k*2.55,x,27.134-.28*k-.54*movil,z-.73,9.72-4.55*k,6.48-1.66*k+.78*movil);
  }};
}
G.FZ_HORIZONTE={ballena,barrio,vecino};
})();
