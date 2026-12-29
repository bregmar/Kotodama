// Una travesía de cuento por el mar de Seto. El tablero y el viaje comparten
// renderizador y ficha. La isla sólo se construye después de aceptar el viaje.
(() => {
'use strict';
const G=K.games, X=()=>G.FZ_FX2, B=()=>X().B(), T=()=>window.THREE;
const pi=Math.PI, sin=Math.sin, cos=Math.cos, mix=(a,b,t)=>a+(b-a)*t;
const rojo=0xe33a1e, oro=0xffc24c, tinta=0x282546, crema=0xfff0c1, cedro=0x863729;
const punto=(x,y,z)=>new (T().Vector3)(x,y,z);
const grupo=()=>new (T().Group)();
const malla=b=>b.mesh({cast:false,m:{roughness:.78}});
function poner(s,o,x,y,z,k=1){
  s.add(o);o.position.set(x,y,z);o.scale.setScalar(k);return o;
}
const util=()=>G.FZ_MECA?.util;
const campana=(f=670)=>util()?.bell(f,0,.73,.044);
const calma=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || localStorage.kFzCam==='0';
const vivo=S=>!S.st.dead && G._fz()===S;
function quitar(g){
  const materiales=new Set(), geometria=new Set();
  g.traverse(o=>{if(o.geometry)geometria.add(o.geometry);if(o.material)materiales.add(o.material);});
  geometria.forEach(x=>x.dispose());
  materiales.forEach(x=>x.dispose());
  g.removeFromParent();
}
function aBordo(obj){
  // El dragón sigue una trayectoria en coordenadas del mundo. Simular su
  // cadena en el marco del barco evita que persiga la cámara desde la orilla.
  const u=obj.userData;
  if(!u?.flyer||u.pj!=='hakuryu'||!u.snap)return;
  const flags=['hold','pedestal','cap'],previos=flags.map(k=>u[k]);
  for(const k of flags)u[k]=true;
  let enViaje=true;
  const soltar=()=>{
    if(!enViaje)return;
    enViaje=false;
    flags.forEach((k,i)=>{if(previos[i]===undefined)delete u[k];else u[k]=previos[i];});
    u.snap(1/60);
  };
  try{u.snap(1/60);}catch(e){soltar();throw e;}
  return soltar;
}
// Yakatabune con roda elevada, bandas de laca, tablazón, techo de teja,
// faroles y una cubierta despejada para criaturas de distinta altura.
function barca(){
  const b=B(),g=grupo();
  for(let i=-10;i<=10;i++){
    const u=i/10,w=1.93-.68*u*u-.94*u**8,y=.36+.44*u**4;
    for(let j=0;j<4;j++)b.add('box',0,y-.54+j*.15,i*.22,w*(.72+.09*j),.16,.23,[0x512939,cedro,rojo,oro][j]);
    b.add('box',0,y,i*.22,w,.054,.216,i%2?0xe59249:0xf5ae59);
    for(const h of [-1,1])b.add('box',h*w*.47,y+.06,i*.22,.105,.155,.23,tinta);
  }
  for(const h of [-1,1]){
    for(const z of [-1.62,-.68]){
      b.add('cyl',h*.69,1.17,z,.107,1.54,.107,rojo);
      b.add('cyl',h*.69,.6,z,.16,.17,.16,oro);
    }
    b.add('box',h*.72,1.06,-1.17,.065,.84,.86,0xffeb93);
    for(let j=0;j<5;j++)b.add('box',h*.76,1.05,-.78-j*.2,.048,.94,.047,cedro);
    b.add('box',h*.76,1.49,-1.18,.085,.09,.94,cedro);
    b.add('box',h*.77,.97,-1.18,.075,.064,.94,cedro);
    b.add('cyl',h*.8,1.68,-.52,.32,.41,.32,0xff4c20);
    for(let j=0;j<5;j++)b.add('cyl',h*.8,1.5+.09*j,-.52,.33,.035,.33,j%4?oro:tinta);
  }

  X().roof(b,0,1.91,-1.2,2.25,1.65,.51,{col:0x235477,lift:.15});
  b.add('sph',0,1.02,2.14,.25,.27,.25,oro);
  poner(g,malla(b),0,0,0);
  const espuma=B();
  for(let i=0;i<42;i++){
    const h=i%2?1:-1,u=i/42;
    espuma.add('ico1',h*(.75+u*1.24),.04,1.13-u*4.72,.14+u*.14,.045,.36+u*.39,i%3?0xdffff3:0x81efe9,h*-.34);
  }
  const e=poner(g,malla(espuma),0,0,0);
  g.userData.ola=(t,k)=>{e.visible=k>.04;e.scale.x=1+sin(5*t)*.035;e.position.z=sin(8*t)*.095;e.scale.z=.63+.36*k;};
  return g;
}
// Alas, cabeza y cola de papel plegado. Sin texturas ni materiales por cara.
function grulla(){
  const g=grupo(),a=[];
  const papel=(v,color)=>{
    const geo=new (T().BufferGeometry)();
    geo.setAttribute('position',new (T().Float32BufferAttribute)(v,3));
    geo.computeVertexNormals();
    return new (T().Mesh)(geo,new (T().MeshBasicMaterial)({color,side:T().DoubleSide}));
  };
  for(const d of [-1,1]){
    const ala=grupo();g.add(ala);a.push(ala);
    ala.add(papel([0,0,.31,0,.18,-.23,d*.81,.55,-.32],0xfffcdf));
    ala.add(papel([0,0,.31,d*.81,.55,-.32,d*.28,.045,-.28],d<0?0xf9ac70:0xffcbb1));
    g.add(papel([0,0,.29,d*.15,.21,-.18,0,.32,-.85],0xffebb5));
    g.add(papel([0,-.08,.09,d*.12,.15,.31,0,.68,.42],0xfff9e4));
  }
  g.add(papel([0,.68,.42,0,.52,.39,0,.54,.68],rojo));
  g.userData.volar=t=>a.forEach((o,i)=>o.rotation.z=(i?1:-1)*.55*sin(t*4.2));
  return g;
}
function torii(){
  const b=B();
  for(const h of [-1,1]){
    const x=h*2.16;
    b.add('cyl12',x,2.57,0,.61,5.37,.61,rojo);
    for(const d of [-1,1]){
      b.add('cyl12',x,1.43,d*1.23,.34,3.24,.34,rojo);
      b.add('cyl12',x,3.08,d*1.23,.39,.09,.39,tinta);
      b.add('cyl12',x,.23,d*1.23,.37,.44,.37,0x753132);
    }
    for(const y of [1.22,2.63])b.add('box',x,y,0,.27,.24,3.53,rojo);
    b.add('cyl12',x,.19,0,.65,.49,.65,0x753132);
    b.add('box',x,5.08,0,1.1,.2,1.1,0xfe5a1f);
  }
  b.add('box',0,3.94,0,6.94,.31,.33,rojo);
  b.add('box',0,4.57,0,.51,1.06,.41,rojo);
  b.add('box',0,4.57,.27,.74,1.24,.11,oro);
  b.add('box',0,4.57,.34,.6,1.12,.06,0x15335b);
  for(const y of [4.28,4.58,4.88])b.add('box',0,y,.38,.2,.18,.03,oro,0,0,pi/4);
  for(let i=-14;i<=14;i++){
    const u=i/14,y=5.29+.41*u**4;
    b.add('box',i*.31,y,0,.335,.37,.72,rojo,0,0,.36*u**3);
    b.add('box',i*.31,y+.26,0,.33,.18,.93,0x235159,0,0,.36*u**3);
    b.add('box',i*.31,y+.39,0,.33,.11,.48,0x368386,0,0,.36*u**3);
  }
  return malla(b);
}
function paz(s){
  // Homenaje sin puntos ni premios. Cúpula de Genbaku y el
  // Monumento a la Paz de los Niños con la grulla de Sadako.
  const b=B(), piedra=0xb99680;
  for(let j=-7;j<=7;j++){
    const y=2.73-.087*(j*j%7),x=j*.54;
    b.add('box',x,y/2,0,.55,y,1.7,piedra);
    for(let k=0;k<3;k++)b.add('box',x,.48+k*.76,.86,.29,.49,.05,0x574a50);
    b.add('box',x,y,.05,.52,.13,1.78,0x886956);
  }
  b.add('cyl12',0,1.87,.69,2.45,3.7,2.45,piedra);
  b.add('cyl12',0,3.78,.69,2.57,.23,2.57,0x776469);
  for(let i=0;i<12;i++){
    const x=sin(i*pi/6),z=cos(i*pi/6);
    for(let j=0;j<4;j++)b.add('box',x*1.2,.49+j*.87,.69+z*1.2,.34,.57,.09,0x4b4349,i*pi/6);
    const arc=q=>[x*1.05*cos(q),3.9+1.53*sin(q),.69+z*1.05*cos(q)];
    for(let j=0;j<6;j++)b.seg(arc(j*pi/12),arc((j+1)*pi/12),.039,.039,0x41646a);
  }
  for(const u of [0,.45,.92,1.27]){
    const w=2.11*cos(u);
    b.add('cyl12',0,3.91+1.53*sin(u),.69,w,.048,w,0x41646a);
  }
  b.add('box',0,-.27,1,22,.56,5,0x9ba97e);
  b.add('box',0,-.25,3.41,22,.51,.3,0x686e83);
  // Ribera de piedra y paseo. Las juntas siguen la orilla. No se premia
  // el paso por el memorial ni se lanzan efectos sobre los monumentos.
  for(let j=-21;j<=21;j++){
    b.add('box',j*.51,.005,3.37,.495,.073,.39,j%3?0xcbb9a7:0xefe3c3);
    b.add('box',j*.51,-.167,3.545,.497,.259,.065,j%4?0x817880:0xa58c83);
    for(let k=0;k<2;k++)b.add('box',j*.51,.021,2.67+.32*k,.501,.032,.31,(j+k)%3?0xdcbf92:0xebcb9a);
  }
  for(let i=0;i<45;i++){
    const x=i*.476-10.5;
    if((x>3.8&&x<9)||Math.abs(x)<1.5)continue;
    const h=.3+.13*sin(i*4);
    b.add('ico1',x,h*.42,2.14,.83,h+.18,.81,[0x427854,0x658838,0x416843][i%3]);
    b.add('ico1',x-.08,h,2.18,.62,.21,.53,i%2?0x7cac55:0x86a960);
    if(i%2===0)b.add('ico',x+.1,h+.05,2.37,.13,.11,.13,i%4?0xffab91:crema);
  }
  const m=poner(s,malla(b),-6,.32,20);
  const a=B();
  for(const d of [-1,1]){
    a.seg([d*1.2,0,0],[0,2.4,0],.32,.18,0x417676);
    a.seg([0,2.95,0],[d*.44,3.47,0],.05,.05,0x254452);
  }
  a.add('sph',0,3.18,0,.32,.32,.32,0x254452);
  a.add('tcyl',0,2.72,0,.46,.66,.46,0x254452);
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
    const c=[0xeb4441,oro,0x90cc68,0x40bfcf,0x855dc6][i%5],y=2.1-j*.15;
    const x=1.65+i*.15+.025*sin(j*.7+i);
    if(!j)a.add('cyl',x,1.27,.2,.013,2,.013,0x944539);
    for(const d of [-1,1])a.add('box',x+.033*d,y,.2,.115,.037,.14,c,0,0,.68*d);
  }
  poner(m,malla(a),5.64,0,2.36);
  poner(m,grulla(),5.64,3.52,2.36,.88).rotation.y=.7;
  for(const i of [-10.1,-8.6,-2.6,-1.6,3.24])poner(m,X().pine(),i+6,0,1.1,.78);
}
// Las coordenadas del torii son las mismas para el agua, el modelo y la salida.
// Proyectar la silueta en el plano del mar evita una segunda pasada de reflejo.
const puerta=[3.65,0,6.4];
function mar(s){
  const H=T(),atras={value:0},reloj={value:0},sitio={value:0};
  const agua=new H.ShaderMaterial({
    uniforms:{atras,tiempo:reloj,vista:sitio,base:{value:punto(...puerta)}},
    vertexShader:`varying vec3 mundo;
    void main(){mundo=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(mundo,1.);}`,
    fragmentShader:`varying vec3 mundo;uniform float tiempo,vista,atras;uniform vec3 base;
    void main(){
      vec2 p=mundo.xz; float t=tiempo;
      float a=sin(8.*p.y+sin(3.*p.x+t)+1.7*t)+.5*cos(17.*p.y+1.5*p.x-t*2.);
      float b=sin(2.*p.x+.5*t+sin(p.y+t))+.32*sin(3.*p.y-t);
      float lejos=smoothstep(12.,53.,distance(cameraPosition,mundo)-atras);
      vec3 c=mix(vec3(.04,.54,.65),vec3(.29,.85,.81),.49+.19*b+.095*a);
      c=mix(c,vec3(.95,.8,.69),lejos);
      vec3 dir=mundo-cameraPosition;
      float k=(base.z-mundo.z)/min(-.01,dir.z);
      vec2 q=vec2(mundo.x-base.x+k*dir.x,-k*dir.y)+vec2(.16*a,.12*b);
      float x=abs(q.x);
      if(vista>0. && k>0. && q.y<5.7 && (abs(x-2.16)<.32 || (x<3.46 && abs(q.y-3.94)<.16) || (x<4.48 && q.y>5.09))){
        c=mix(c,vec3(.93,.25,.12),vista*(.55+.14*a)*(1.-lejos));
      }
      float olas=smoothstep(1.26,1.49,a)*smoothstep(-.1,.8,b);
      float sol=1.-smoothstep(0.,2.4,abs(p.x+7.+a));
      c+=vec3(.46,.42,.32)*(olas+sol*(.32+.24*a));
      gl_FragColor=vec4(c,1.);
    }`
  });
  const m=poner(s,new H.Mesh(new H.PlaneGeometry(170,170),agua),0,0,0);
  m.rotation.x=-pi/2;
  const b=B();
  for(let j=0;j<32;j++){
    const x=cos(j*1.1)*37,z=-30+sin(j*5)*8;
    b.add('ico1',x,-2,z,10+j%5,9+j%7,11,[0x6088aa,0x6196a9,0x48889c][j%3]);
  }
  for(let j=0;j<52;j++){
    const x=sin(5*j)*36,z=-31+cos(4*j)*4;
    b.add('ico1',x,6+sin(j*.28)*2,z,4+j%7,1+j%3,5,j%3?0xfff6df:0xffebcf);
  }
  poner(s,malla(b),0,0,0);
  const sol=new H.Mesh(new H.SphereGeometry(3.2,20,16),new H.MeshBasicMaterial({color:0xffedb6}));
  poner(s,sol,-15,9,-24);
  return {reloj,sitio,atras};
}
const muelle=[-3.7,.82,3.25], cruce=[-2.4,.82,1.05], arco=[-4.9,.82,-.45],
  galeria=[-7,.82,-1.63], pinar=[0,.82,-.95], escalinata=[1.88,.82,-2.54],
  jardin=[-2.1,.82,-3.45], sello=[-2.1,.82,-5.35], salida=[1.02,.82,1.27], proa=[3.65,.82,2.45];
const tramos=[[muelle,cruce,arco,galeria], [cruce,pinar,escalinata],
  [galeria,[-4.7,.82,-3.45],jardin,sello], [escalinata,[.1,.82,-3.54],jardin,sello],
  [jardin,cruce,salida,proa]];
function isla(s){
  const b=B();
  // Laderas de Misen y ribera de arces. Se agrupan las copas y las rocas.
  for(let j=0;j<17;j++){
    const x=(j-8)*1.7,y=sin(j*.6)*1.1;
    b.add('ico1',x,-1.8,-11-sin(j)*2,7,10+y*2,7,0x287765);
    for(let i=0;i<7;i++)b.add('ico1',x+.71*cos(i),2.1+y+.52*sin(i),-10+1.6*cos(i),2.2,2.3,2.1,[0x145763,0x48a659,0x297248,0x8cbd52][(i+j)%4]);
  }
  b.add('box',0,-.45,-6.1,21,2,12,0xb39265);
  b.add('box',0,.51,-6.1,21,.21,12.1,0x8bc456);
  for(let j=0;j<67;j++){
    const x=(j-33)*.337, z=sin(j)*.3;
    b.add('ico',x,.24,z,.97,.79,.96,j%2?0x606384:0xb89181);
    if(x>5||x<-8||j%8===2)b.add('ico1',x,.5,z-.35,1.14,.57,1.14,j%2?0x5fa843:0xc0c644);
  }
  for(let j=0;j<32;j++){
    const x=sin(71*j)*13,z=-8.1+cos(4*j)*1.1;
    b.add('cyl',x,1.66,z,.27,2.4,.28,cedro);
    for(let i=0;i<4;i++)b.add('ico1',x+sin(i)*.6,2.2+.45*i,z+cos(i)*.7,2.4,1.8,2.35,
      [0xfa5824,0xf18422,0xffbd39,0x5f9f32,0x25583b,0xc73325][(i+j*3)%6]);
  }
  // Galería de Itsukushima sobre pilotes y Daishō-in al pie de la montaña.
  for(let i=0;i<12;i++){
    const x=-11+i*.53;
    for(const z of [-.95,.4]){
      b.add('cyl',x,1.04,z,.16,2.5,.16,rojo);
      b.add('cyl',x,.26,z,.22,.69,.22,0x583131);
    }
  }
  b.add('box',-8.08,.7,-.28,6.23,.24,1.57,cedro);
  X().roof(b,-8.1,2.31,-.27,6.94,2.2,.79,{col:0x294361});
  for(const [x,z] of [[-7.26,-4.57],[4.84,-4.22]]){
    const derecha=x>0;
    poner(s,X().hall({w:4.7,d:2.65,h:1.55,ph:.52,mokoshi:derecha,open:true,roof:derecha?0x3b3848:0x315773,
      post:derecha?0x703120:rojo,door:crema}),x,.49,z,.91);
  }
  poner(s,X().pagoda(5,{s:2,fh:.9}),8.2,.5,-6,.94);
  poner(s,torii(),...puerta);
  for(const [x,z] of [[-3.9,-5.8],[-.12,-6.3],[6.76,-.72],[8.66,-1.8],[-10,-2.5]]){
    poner(s,X().maple(),x,.55,z,.93);
  }
  // Pequeño pabellón que se descubre al seguir la pista.
  const altar=B();
  altar.add('box',0,.72,0,1.5,1.45,.92,cedro);
  altar.add('box',0,.93,.5,1.17,1,.1,oro);
  altar.add('box',0,.93,.57,.65,.65,.12,rojo,0,0,pi/4);
  X().roof(altar,0,1.5,0,2.4,1.6,.95,{col:0x27516b});
  const tesoro=poner(s,malla(altar),-2.1,.61,-6.6);
  tesoro.visible=false;
  const marcas=new Map();
  for(const camino of tramos)camino.forEach(([x,y,z],i)=>{
    if(i){
      const [x0,,z0]=camino[i-1],dx=x-x0,dz=z-z0,l=Math.hypot(dx,dz),a=Math.atan2(dx,dz);
      b.add('box',x0+dx/2,.66,z0+dz/2,1.36,.15,l,0x643741,a);
      const pasos=Math.ceil(l/.26);
      for(let j=0;j<pasos;j++)b.add('box',x0+dx*(j+.5)/pasos,.75,z0+dz*(j+.5)/pasos,1.34,.06,l/pasos-.016,j%2?0xe39851:0xf2b965,a);
    }
    if(marcas.has(camino[i]))return;
    const m=B();
    for(const [h,d,c] of [[0,1.76,0x612e39],[.13,1.75,oro],[.2,1.55,0x194679],[.25,1.38,camino[i]===sello?rojo:0x29becd]]){
      m.add('cyl12',0,h,0,d,.12,d,c);
    }
    for(let j=0;j<5;j++)m.add('sph',.26*cos(j*1.257),.322,.26*sin(j*1.257),.32,.04,.32,crema);
    m.add('cyl',0,.315,0,.29,.06,.29,oro);
    const disco=poner(s,malla(m),x,.69,z);
    disco.visible=camino[i]!==sello;
    marcas.set(camino[i],disco);
    if(z>0)for(const h of [-1,1])b.add('cyl',x+h*.61,.36,z,.17,.74,.17,cedro);
  });
  for(const [x,z] of [[-4.92,3.55],[-2.7,3.96],[2.33,2.81],[4.99,2.31],[.15,.04],[-3.5,-2.1]]){
    b.add('cyl',x,.92,z,.13,1.84,.13,tinta);
    b.add('box',x,1.8,z,.41,.62,.41,oro);
    b.add('box',x,1.43,z,.48,.1,.48,rojo);
    b.add('cone4',x,2.23,z,.87,.37,.87,tinta,pi/4);
  }
  poner(s,malla(b),0,0,0);
  return {tesoro,marcas};
}
// Canjear una sola vez por viajero. Se guarda junto a su ficha en fzSnap.
// El recorrido alternativo conserva el precio actual y sustituye las 3 fichas
// de la ruta rápida. Una visita sin saldo todavía permite probar otra vez.
function canjear(p,precio){
  if(p.selloMiyajima || !Number.isInteger(precio) || precio<=0 || p.f<precio)return false;
  p.f-=precio;p.lan++;p.sx.shrine++;p.selloMiyajima=true;
  return true;
}
function portal(s){
  const H=T(),g=poner(s,grupo(),...puerta);
  for(let j=0;j<4;j++){
    const r=new H.Mesh(new H.TorusGeometry(1.62+j*.06,.04,5,52),
      new H.MeshBasicMaterial({color:j%2?0xffe899:0xa3ffff,transparent:true,opacity:.85}));
    poner(g,r,0,1.8,.08*j);
  }
  const b=B();
  for(let i=0;i<45;i++){
    const a=i*2.4,r=1.52+.47*sin(i*72);
    b.add('ico',cos(a)*r,sin(a)*r,cos(4*i)*.16,.083,.19,.072,i%2?oro:crema,0,0,a);
  }
  const chispas=poner(g,malla(b),0,1.8,.2);
  const velo=new H.Mesh(new H.CircleGeometry(1.65,44),new H.MeshBasicMaterial({
    color:0x88ffff,transparent:true,opacity:.56,side:H.DoubleSide,depthWrite:false}));
  poner(g,velo,0,1.8,0);
  g.visible=false;
  return t=>{g.visible=true;chispas.rotation.z=t*1.3;velo.material.opacity=.56+.12*sin(t*4);};
}
function preparar(s,st){
  const H=T();
  s.fog=new H.Fog(0xffddbe,21,60);
  const cv=document.createElement('canvas');cv.width=4;cv.height=256;
  const ctx=cv.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#499dda');g.addColorStop(.28,'#ffd8b0');g.addColorStop(.6,'#ff9277');
  ctx.fillStyle=g;ctx.fillRect(0,0,4,256);
  s.background=new H.CanvasTexture(cv);
  if(H.SRGBColorSpace)s.background.colorSpace=H.SRGBColorSpace;
  // Se copian las luces principales en una escena independiente y sin sombras
  // dinámicas. Nunca se añaden ni se quitan luces en el tablero.
  for(const o of st.s.children){
    if(!o.isHemisphereLight&&!o.isDirectionalLight)continue;
    const l=o.clone();l.castShadow=false;
    if(l.isHemisphereLight){l.intensity=1.8;l.groundColor.set(0xffb68c);}
    else if(l.intensity>1){l.position.set(-8,15,7);l.color.set(0xffe0b1);l.intensity=2.55;}
    s.add(l);
  }
}
async function cruzar(i,A){
  const {S}=A,{st}=S,p=S.pl[i],obj=p.obj,H=T();
  if(p.selloMiyajima||st.render2||localStorage.kFzIsla==='0'||!X())return false;
  const precio=G.FZ_PRECIO_SELLO(S),humano=A.human(i),quieto=calma();
  const hablar=clave=>{if(humano)K.VOZ?.travesia?.(clave,st.host);};
  const elegir=(titulo,sub,a,b,auto)=>humano?
    A.ask('<h3>'+titulo+'</h3><p>'+sub+'</p>',[a,b],[],'fz-encuentro fz-isla-pregunta'):
    Promise.resolve(auto);
  const mundo=new H.Scene(),cam=new H.PerspectiveCamera(42,1,.08,140);
  const antiguo=obj.parent,pos=obj.position.clone(),rot=obj.quaternion.clone(),orb=st.orbOn;
  const marco=st.host.closest('#fzov'),panel=document.createElement('aside');
  panel.className='fz-travesia';
  const rotulo=(lugar,frase)=>{panel.innerHTML='<b>'+lugar+'</b><span>'+frase+'</span>';};
  let soltar,aguaViaje,terminado=false,salir,reloj=0,animar=()=>{},pintar;
  const cerrar=new Promise(r=>salir=r);
  const listo=()=>!terminado&&vivo(S);
  const restaurar=()=>{
    if(terminado)return;
    terminado=true;salir(false);
    if(st.render2===pintar)st.render2=null;
    st.orbOn=orb;
    antiguo.add(obj);obj.position.copy(pos);obj.quaternion.copy(rot);soltar?.();
    const j=st.upd.indexOf(tick);if(j>=0)st.upd.splice(j,1);
    if(st.finTravesia===restaurar)delete st.finTravesia;
    mundo.background?.dispose();quitar(mundo);
    marco.classList.remove('fz-en-isla');panel.remove();
    K.VOZ?.finViaje?.();
  };
  function tick(_,dt){
    if(!quieto)reloj+=Math.min(.07,dt);
    animar(reloj);
  }
  // Distancia en las dos dimensiones. Protección contra recorte al girar el iPad.
  let objetivo=punto(-4,1.6,21), distancia=12, altura=4.6, lado=2, ancho=13;
  function mira(x,y,z,d,h,a,w){
    objetivo.set(x,y,z);distancia=d;altura=h;lado=a;ancho=w;
  }
  pintar=r=>{
    const aspecto=st.cam.aspect;
    if(cam.aspect!==aspecto){cam.aspect=aspecto;cam.updateProjectionMatrix();}
    const k=Math.max(1,ancho/(.764*aspecto*Math.hypot(distancia,altura,lado)));
    // La distancia extra en vertical no debe confundirse con lejanía.
    const retroceso=(k-1)*Math.hypot(distancia,altura,lado);
    mundo.fog.near=26+retroceso;
    mundo.fog.far=57+retroceso;
    if(aguaViaje)aguaViaje.atras.value=retroceso;
    cam.position.set(objetivo.x+lado*k,objetivo.y+altura*k,objetivo.z+distancia*k);
    cam.lookAt(objetivo);r.render(mundo,cam);
  };
  const pase=(ms,fn)=>{
    if(!listo())return Promise.resolve(false);
    if(quieto){fn(1);return Promise.race([A.sleep(Math.min(ms,510)).then(listo),cerrar]);}
    return Promise.race([st.tween(ms,t=>{if(listo())fn(t);}).then(listo),cerrar]);
  };
  try{
    st.finTravesia=restaurar;
    const crane=poner(mundo,grulla(),1,2.2,26,1.35);
    crane.rotation.y=-.98;
    const precioTxt=p.f>=precio?'Puedes pedir un sello por '+precio+' fichas.':
      'El sello cuesta '+precio+' fichas. Puedes explorar gratis.';
    hablar((S.round+i)%2?'guia':'grulla');
    if(!await Promise.race([elegir('Una grulla en el Sumida',precioTxt,
      'Ruta rápida · +3','Seguir a la grulla',p.f>=precio?1:0),cerrar])||!listo())return false;

    preparar(mundo,st);
    const agua=aguaViaje=mar(mundo);
    const puerto=grupo();mundo.add(puerto);paz(puerto);
    const barco=poner(mundo,barca(),-3,0,25.7);barco.rotation.y=1.12;
    marco.classList.add('fz-en-isla');marco.appendChild(panel);
    barco.add(obj);obj.position.set(0,.44,.42);obj.rotation.set(0,-.86,0);
    soltar=aBordo(obj);
    if(soltar)obj.rotation.y=-.32;
    st.orbOn=false;st.render2=pintar;st.upd.push(tick);
    const navegar=(t,k)=>{
      barco.position.y=.06+.046*sin(t*2.4);
      barco.rotation.z=.023*sin(t*2);
      barco.userData.ola(t,k);
      crane.userData.volar(t);
      agua.reloj.value=t;
    };
    animar=t=>navegar(t,.11);
    rotulo('Hiroshima','Cúpula de Genbaku · Grullas por la paz');
    A.act(obj,'bow',1.4);
    if(!await pase(2760,t=>{
      mira(-3.5,2.24,22.6,13.3,4.05,2.9-t*1.5,13);
      crane.position.set(.7-t*2.65,2.15+sin(pi*t),25+t*.85);
    }))return true;
    hablar((S.round+i)%3?'barco':'remos');
    rotulo('Mar de Seto','La grulla conoce el camino');
    animar=t=>navegar(t,1);
    if(!await pase(1810,t=>{
      barco.position.x=-3+11*t;barco.position.z=25.7+sin(t*pi)*1.75;
      barco.rotation.y=1.12+.92*t;
      crane.position.set(barco.position.x+1.7,2.18+.48*sin(pi*t),barco.position.z-.54);
      mira(barco.position.x,1.12,barco.position.z,11.2-t*4,3.4,.8+2.5*t,8);
      panel.style.setProperty('--bruma',Math.max(0,4*t-3));
    }))return true;
    quitar(puerto);
    const {tesoro,marcas}=isla(mundo),giro=portal(mundo);
    agua.sitio.value=1;
    rotulo('Miyajima','El gran torii de Itsukushima');
    barco.rotation.y=pi;obj.rotation.y=soltar ? .41:-pi;
    let anuncio=false;
    if(!await pase(3300,t=>{
      if(!anuncio&&t>.3){anuncio=true;G.FZ_ALBUM?.descubrir?.(S,i,'miyajima');hablar((S.round+i)%2?'tierra':'isla');}
      panel.style.setProperty('--bruma',Math.max(0,1-t*5));
      barco.position.set(-3.7+.9*sin(t*pi),barco.position.y,21-14.8*t);
      crane.position.set(barco.position.x-1.18,2.25+.52*sin(pi*t),barco.position.z-2.1);
      mira(-2.8+2.8*t,1.24,16-14*t,9.3+t*10.7,3.2+9.8*t,2.6-2.6*t,9+11*t);
    }))return true;
    animar=t=>{navegar(t,0);};
    const caminar=async ruta=>{
      A.act(obj,'jump',.65);
      for(const at of ruta){
        const ini=obj.position.clone(),fin=punto(at[0],1.03,at[2]);
        const d=marcas.get(at);
        if(!await pase(442,t=>{
          obj.position.lerpVectors(ini,fin,t);obj.position.y+=.61*sin(t*pi);
          if(d)d.position.y=.69-.095*sin(pi*t);
        }))return false;
        campana(410+88*ruta.indexOf(at));
      }
      return true;
    };
    obj.position.set(-3.7,.5,5.8);mundo.add(obj);obj.rotation.y=soltar ? .55:0;
    if(!await caminar([muelle,cruce]))return true;
    // La ficha sigue de pie sobre el disco, las alas apuntan a la salida.
    crane.position.set(-5.4,2.66,2.15);
    rotulo('Dos caminos','Elige dónde buscar la primera pista');
    hablar('sendero');
    const derecha=await Promise.race([elegir('¿Por dónde empezamos?','Los dos caminos llevan al sello.',
      'Itsukushima','Daishō-in',Number((S.round+i)%2)),cerrar]);
    if(!listo())return true;
    const sitio=derecha?'Daishō-in':'Itsukushima';
    rotulo(sitio,derecha?'El templo al pie del monte Misen':'El santuario sobre el mar');
    const destino=derecha?escalinata:galeria;
    if(!await pase(1040,t=>{
      mira((destino[0]+(derecha?1:-.2))*t,mix(1.24,1.55,t),mix(2,-2.82,t),20-11.7*t,13-8.4*t,(derecha?-2:2)*t,20-11*t);
      crane.position.lerpVectors(punto(-5.4,2.66,2.15),punto(destino[0]+1,2,destino[2]),t);
    }))return true;
    if(!await caminar(tramos[derecha?1:0].slice(derecha?1:2)))return true;
    A.act(obj,'bow',1);
    rotulo(sitio,'¡La grulla señala un altar escondido!');
    tesoro.visible=true;marcas.get(sello).visible=true;
    if(!await pase(1300,t=>{
      mira(mix(destino[0]+(derecha?1:-.2),-2.1,t),1.55,mix(-2.82,-4,t),8.3,4.6,mix(derecha?-2:2,0,t),9);
      tesoro.scale.setScalar(.12+.88*t);
      crane.position.lerpVectors(punto(destino[0]+1,2,destino[2]),punto(-.76,2,-5.8),t);
      crane.position.y+=1.5*sin(pi*t);
    }))return true;
    if(!await caminar(tramos[derecha?3:2].slice(1)))return true;
    rotulo('El altar de la grulla','Goshuin de Miyajima');
    if(p.f>=precio){
      const paga=await Promise.race([elegir('Sello de Miyajima','Tienes '+p.f+' fichas. Te quedarían '+(p.f-precio)+'.',
        'Conservar fichas','Sello · '+precio,1),cerrar]);
      if(!listo())return true;
      if(paga&&canjear(p,precio)){
        A.hud();A.act(obj,'cheer',1.7);A.sfx.event?.();hablar('sello');
        rotulo('Goshuin de Miyajima','Un sello más para tu libro');
        const libro=p.book ||= [];
        libro.push({id:'miyajima',kanji:'宮島',date:G.FZ_BOOK_DATE?.()||'',slot:libro.length%2,bi:S.bi});
        const isla=G.FZ_IMPRONTA?.('miyajima');
        if(isla)panel.insertAdjacentHTML('beforeend','<div aria-hidden="true" class="fg-isla">'+isla+'</div>');
        if(isla)panel.classList.add('fg-propio');
        panel.classList.add('sellado');
        if(!await pase(1750,t=>tesoro.rotation.y=2*pi*t))return true;
        panel.classList.remove('sellado','fg-propio');
        if(isla)panel.querySelector('.fg-isla')?.remove();
      }
    }else{
      hablar('adios');
      rotulo('El altar de la grulla','Vuelve con '+precio+' fichas para pedir el sello');
      if(!await pase(1700,()=>{}))return true;
    }
    rotulo('El torii de la marea','El portal se abre hacia Asakusa');
    if(!await pase(1300,t=>{
      mira(mix(-2.1,1.24,t),1.55,mix(-4,.88,t),8.3+t*10.7,4.6+t*7.4,0,9+t*7);
      crane.position.lerpVectors(punto(-.76,2,-5.8),punto(soltar ? 2.45:4.58,2.52,6.4),t);
      barco.position.x=mix(-3.7,3.65,t);barco.position.z=6.2+3*sin(t*pi)-1.45*t;
      barco.rotation.y=pi*(1-t);
    }))return true;
    // Baja la cámara mientras el viajero llega al embarcadero. El dintel
    // queda sobre su cara y el piloto se ve a través del arco, incluso en vertical.
    giro(0);hablar('portal');
    if(!await caminar(tramos[4].slice(0,2)))return true;
    if(!await pase(840,t=>{
      mira(mix(1.24,2.1,t),mix(1.55,1.86,t),mix(.88,3.28,t),19-6*t,12-9.95*t,0,16-3*t);
    }))return true;
    if(!await caminar(tramos[4].slice(2)))return true;
    const embarque=obj.position.clone();
    if(!await pase(540,t=>{
      obj.position.lerpVectors(embarque,punto(3.65,.51,5.19),t);
      obj.position.y+=1.06*sin(t*pi);
    }))return true;
    obj.position.set(0,.44,.44);barco.add(obj);obj.rotation.y=soltar ? .46:0;
    animar=t=>{navegar(t,1);giro(t);};
    campana();
    if(!await pase(1900,t=>{
      mira(mix(2.1,3.65,t),1.86,mix(3.28,7.1,t),13-t*5.6,2.05-.7*t,0,13-5*t);
      barco.position.z=4.75+t*4.1;
      panel.style.setProperty('--bruma',Math.max(0,3*t-2));
    }))return true;
    restaurar();A.placeAll();A.focus(i);
    // Regresa por la misma casilla sin borrar el historial de la bifurcación.
    const luz=new H.Mesh(new H.TorusGeometry(1.13,.09,6,42),new H.MeshBasicMaterial({color:0xffd370,transparent:true}));
    luz.rotation.x=-pi/2;luz.position.copy(obj.position);luz.position.y+=.08;
    S.board.add(luz);
    const inicio=obj.position.y;
    try{
      await st.tween(quieto?180:830,t=>{
        luz.scale.setScalar(.1+1.12*t);
        luz.material.opacity=1-t;
        if(!quieto)obj.position.y=inicio+1.18*(1-t)**2;
      });
    }finally{
      obj.position.y=inicio;quitar(luz);
    }
    return true;
  } finally{restaurar();}
}
G.FZ_MIYAJIMA={cruzar,barca,canjear,aBordo};
})();
