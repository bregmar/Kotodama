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
// Hoja plegada con nervadura central. La misma plantilla sin índices se
// hornea en los lotes del puerto, la estela y los discos de la isla.
let nervio;
function hoja(){
  if(nervio)return nervio;
  const H=T(),pos=[];
  const a=[0,0,-.5],b=[.46,.09,-.08],c=[0,.5,.5],d=[-.46,.09,-.08],e=[0,.25,0];
  for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])pos.push(...p,...e,...q,...q,...e,...p);
  nervio=new H.BufferGeometry();nervio.setAttribute('position',new H.Float32BufferAttribute(pos,3));
  return nervio;
}
function macizo(b,x,y,z,i){
  for(let j=0;j<9;j++){
    const a=j*2.4+i,h=.32+.26*cos(a+i);
    b.add(hoja(),x+sin(a)*.18,y+h*.18,z+cos(a)*.19,.39,h,.58,
      [0x225d4d,0x527737,0x70a644,0xa0bf43][(j+i)%4],a,-.36-(j%3)*.2);
  }
  if(i%2===0)for(let j=0;j<5;j++){
    const a=1.257*j;
    b.add(hoja(),x+.1+.074*sin(a),y+.34,z+.07+.074*cos(a),.126,.106,.16,i%4?0xffaa88:crema,a);
  }
}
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
  b.add('cyl12',0,1.02,2.14,.31,.06,.31,oro,0,pi/2);
  b.add('box',0,1.02,2.18,.104,.104,.035,cedro,0,0,pi/4);
  poner(g,malla(b),0,0,0);
  const espuma=B();
  for(let i=0;i<42;i++){
    const h=i%2?1:-1,u=i/42;
    espuma.add(hoja(),h*(.75+u*1.24),.04,1.13-u*4.72,.14+u*.14,.045,.36+u*.39,i%3?0xdffff3:0x81efe9,h*-.34);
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
    macizo(b,x,h*.3,2.14,i);
  }
  const m=poner(s,malla(b),-6,.32,20);
  const a=B();
  for(const d of [-1,1]){
    a.seg([d*1.2,0,0],[0,2.4,0],.32,.18,0x417676);
    a.seg([0,2.95,0],[d*.44,3.47,0],.05,.05,0x254452);
  }
  a.add('tcyl',0,3.18,0,.28,.31,.25,0x254452);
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
// Cinco piedras a ras de la arena. El bajío y el paso por el torii comparten
// altura, de modo que los pies tocan cada roca incluso al volver de la pausa.
function bajamar(s,ligero){
  const H=T(),raiz=poner(s,grupo(),3.65,0,0);
  raiz.name='Bajamar · Itsukushima';
  const suelo=B(),pasos=[[0,.55,3.58],[-.18,.29,4.28],[-.44,.19,5.23],[-.49,.15,6.32],[-.31,.14,7.44]];
  const piedra=[0x968881,0xc69479,0xf0cfa6,0xfbe5b2];
  for(const [j,[x,y,z]] of pasos.entries()){
    const giro=sin(j*3.71)*.27;
    for(const [l,d] of [[0,1],[1,.96],[2,.91]]){
      suelo.add('tcyl',x,y-.3+l*.104,z,1.68*d,.21,1.23*d,piedra[l],giro);
    }
    for(const a of [-1,1]){
      suelo.add('box',x+.44*a,y+.017,z,.082,.018,.15,0xfff4cd,pi/4);
      suelo.add('box',x+.44*a,y+.032,z,.035,.012,.075,0xbf7434,pi/4);
    }
  }
  // Arena estriada, bordes de roca húmeda y conchas de abanico acanaladas.
  const v=[],col=[],rgb=new H.Color();
  function tri(a,b,c,tinta){
    v.push(...a,...b,...c);rgb.set(tinta);
    for(let j=0;j<3;j++)col.push(rgb.r,rgb.g,rgb.b);
  }
  for(let j=0;j<44;j++){
    const zona=(j,u)=>{
      const z=2.2+j*.162;
      const x=sin(.9*z)*.11+u*(1.44+.25*sin(z*1.7)+.09*sin(z*6.7));
      return [x,.061-.34*u*u+.014*cos(14*z+8*u),z];
    };
    for(let a=-8;a<8;a++){
      const p=zona(j,a/8),q=zona(j+1,a/8),r=zona(j,(a+1)/8),w=zona(j+1,(a+1)/8);
      const fila=Math.abs(a+.5);
      const color=fila>6?0x8b897d:fila>4?0xc79a70:[0xf3cc8c,0xecc18b,0xeabe83,0xeec58c][j%4];
      tri(p,q,r,color);tri(q,r,w,color);
    }
  }
  for(let j=0;j<(ligero?8:22);j++){
    const lado=j%2?1:-1,z=3.23+.219*j+.104*sin(8*j),x=lado*(.73+.3*sin(j*8)*sin(j*8));
    const y=.089-.32*(x-.11*sin(.9*z))**2/(1.44+.25*sin(z*1.7)+.09*sin(z*6.7))**2;
    const a=j*2.67;
    if(j%3){
      const c=[x,y,z];
      function costilla(i){
        const r=(i%2?.159:.141)*(1-.012*(i-6)**2);
        return [x+r*cos(a+.143*i),y+(i%2?.052:.025),z+r*sin(a+.143*i)];
      }
      for(let i=0;i<12;i++)tri(c,costilla(i),costilla(i+1),i%2?0xffdcba:0xec8465);
    }else{
      for(let i=0;i<5;i++){
        const r=a+1.2566*i;
        tri([x,y+.035,z],[x+.21*cos(r),y,z+.21*sin(r)],[x+.077*cos(r+.59),y,z+.077*sin(r+.59)],0xff9368);
        tri([x,y+.035,z],[x+.21*cos(r),y,z+.21*sin(r)],[x+.077*cos(r-.59),y,z+.077*sin(r-.59)],0xce4736);
      }
    }
  }
  const arena=new H.BufferGeometry();
  arena.setAttribute('position',new H.Float32BufferAttribute(v,3));
  arena.setAttribute('color',new H.Float32BufferAttribute(col,3));
  arena.computeVertexNormals();
  raiz.add(new H.Mesh(arena,new H.MeshBasicMaterial({vertexColors:true,side:H.DoubleSide})));
  poner(raiz,malla(suelo),0,0,0);
  // Cofre de laca azul noche con bisagra, listones de latón y cierre en flor.
  const cofre=poner(raiz,grupo(),.77,.04,6.48),base=B(),tapa=B();
  cofre.rotation.y=-.21;
  const marino=0x173b52,bronce=0xb46a25;
  base.add('box',0,.295,0,1.06,.54,.75,marino);
  base.add('box',0,.58,0,1.14,.09,.83,oro);
  base.add('box',0,.63,0,.92,.036,.63,0x813457);
  base.add('box',0,.077,0,1.16,.105,.82,bronce);
  for(const h of [-1,1]){
    base.add('box',h*.397,.32,0,.077,.45,.78,oro);
    for(const y of [.17,.47])base.add('box',h*.397,y,.403,.042,.042,.032,bronce,0,0,.785);
  }
  for(let j=0;j<6;j++){
    const a=j*pi/3;
    base.add(hoja(),.087*cos(a),.38+.087*sin(a),.392,.13,.138,.063,oro,0,pi/2,a);
  }
  base.add('box',0,.38,.408,.09,.09,.047,0xf45532,0,0,pi/4);
  for(let j=-5;j<=5;j++){
    const z=.39+.075*j,y=.054+.176*cos(j*.275);
    tapa.add('box',0,y,z,1.067,.11,.101,j%2?0x227284:marino,0,j*.101);
    for(const h of [-1,1])tapa.add('box',.397*h,y+.068,z,.076,.055,.109,oro,0,j*.101);
  }
  tapa.add('box',0,.055,.39,1.13,.112,.828,bronce);
  poner(cofre,malla(base),0,0,0);
  const bisagra=poner(cofre,malla(tapa),0,.61,-.392);
  // La joya es un magatama hueco. Su silueta se obtiene de una espiral
  // gruesa cuyo extremo afilado se estrecha sobre ocho caras pulidas.
  const piedraJade=B();
  // Anillos compartidos de sección variable para que las facetas conecten
  // al girar, sin las tapas intermedias de una cadena de cilindros.
  const jadePos=[],jadeColor=[],tono=new H.Color();
  function veta(i,j){
    const t=i/32,a=3.13-5.37*t,b=j*pi/4;
    const r=.191*Math.min(1,sin(t*pi)*2.46)**.52*(1-.98*t*t);
    return [(.222+r*cos(b))*cos(a),(.238+r*cos(b))*sin(a),r*sin(b)];
  }
  for(let i=0;i<32;i++)for(let j=0;j<8;j++){
    const a=veta(i,j),b=veta(i,j+1),c=veta(i+1,j),d=veta(i+1,j+1);
    tono.set([0x14bfa3,0x14daba,0x04aa9e,0x086679,0x006875,0x0d939f,0x218979,0x07998e][j]);
    for(const v of [a,b,c,b,d,c]){
      const k=1+.42*v[1]-.3*v[0];
      jadePos.push(...v);jadeColor.push(tono.r*k,tono.g*k,tono.b*k);
    }
  }
  const curvaJade=new H.BufferGeometry();
  curvaJade.setAttribute('position',new H.Float32BufferAttribute(jadePos,3));
  curvaJade.setAttribute('color',new H.Float32BufferAttribute(jadeColor,3));
  piedraJade.addG(curvaJade);
  piedraJade.add('tor',-.055,.229,.181,.136,.136,.136,oro);
  piedraJade.add('cyl12',-.055,.229,.18,.116,.019,.116,0x0b565a,0,pi/2);
  piedraJade.add('box',.164,.176,.171,.048,.106,.03,0xeafffc,0,0,.46);
  const jade=poner(cofre,malla(piedraJade),0,.66,.09);
  const brillo=B();
  for(let i=0;i<10;i++){
    const a=pi*i*.2;
    brillo.add('box',.54*cos(a),.54*sin(a),0,i%2?.12:.21,.032,.029,i%2?0xffea74:0xfffadd,0,0,a);
  }
  const rayos=poner(cofre,malla(brillo),0,.68,0);
  function descubrir(t){
    raiz.visible=t>0;
    raiz.position.y=-.88*(1-t);
    cofre.visible=t>.63;
    cofre.position.y=.04-.7*(1-t);
  }
  function abrir(t){
    const u=Math.max(0,Math.min(1,(t-.28)/.6));
    const k=u*u*(3-2*u);
    bisagra.rotation.x=-1.94*Math.min(1,t*2.2);
    jade.visible=rayos.visible=t>.28;
    jade.scale.setScalar(.05+1.28*k);
    jade.rotation.y=(1-k)*2*pi;
    jade.position.y=rayos.position.y=.65+.88*k+.16*sin(u*pi);
    rayos.rotation.z=.34*t;
    rayos.scale.setScalar(k*(1+.28*sin(u*pi)));
  }
  descubrir(0);abrir(0);
  return {pasos,descubrir,abrir};
}
function concederMarea(S,p){
  if(p.tesoroMarea)return '';
  p.tesoroMarea=true;
  if(S.round>=S.rounds)return 'Magatama de Miyajima';
  if(!p.abrigoRuta){p.abrigoRuta=true;return 'Magatama · Protege de la próxima roja';}
  if(!p.impulsoRuta){p.impulsoRuta=true;return 'Magatama · +2 al próximo dado normal';}
  return 'Magatama de Miyajima';
}

function mar(s){
  const H=T(),atras={value:0},reloj={value:0},sitio={value:0},nivel={value:0};
  const agua=new H.ShaderMaterial({
    uniforms:{atras,nivel,tiempo:reloj,vista:sitio,base:{value:punto(...puerta)}},
    vertexShader:`varying vec3 mundo;
    void main(){mundo=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(mundo,1.);}`,
    fragmentShader:`varying vec3 mundo;uniform float tiempo,vista,atras,nivel;uniform vec3 base;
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
      if(nivel>0.&&p.y>1.9&&p.y<9.7&&abs(p.x-base.x)<2.6){
        float d=abs(p.x-base.x-.11*sin(.9*p.y));
        float orilla=1.44+.25*sin(p.y*1.7)+.09*sin(p.y*6.7);
        float cresta=d/orilla+.039*a;
        float f=1.-smoothstep(.0,.16,abs(cresta-.76-.025*b));
        float v=smoothstep(2.,3.,p.y)*(1.-smoothstep(8.35,9.38,p.y));
        c=mix(c,vec3(.91,1.,.9),f*v*.88*smoothstep(.78,1.,nivel));
      }
      gl_FragColor=vec4(c,1.);
    }`
  });
  const m=poner(s,new H.Mesh(new H.PlaneGeometry(170,170),agua),0,0,0);
  m.rotation.x=-pi/2;
  const b=B();
  // Franjas de bruma y cordilleras continuas del mar de Seto.
  const v=[],co=[],color=new H.Color();
  function franja(a,d,e,f,tono){
    color.set(tono);
    for(const p of [a,d,e,d,f,e]){
      v.push(...p);co.push(color.r,color.g,color.b);
    }
  }
  for(let i=0;i<3;i++){
    const z=-18-i*6.4;
    const cima=k=>[k,1.7+i*1.17+.92*sin(k*.23+i*6)+.45*cos(k*.7+3*i)+.18*sin(2.1*k),z+sin(k*.43)];
    for(let j=-64;j<64;j++){
      const p=cima(j),q=cima(j+1);
      franja([j,-2,z+4],[j+1,-2,z+4],p,q,[0x36877e,0x5999a1,0x91b1ba][i]);
    }
    for(let j=-5;j<6;j++){
      const x=11*j+sin(j*4+i)*4,y=6.1+i*2+1.2*sin(j*3+i),w=3.9+cos(j)*2;
      const borde=(k,h)=>[x+w*k,y+h*(1-k*k)*(.42+.13*sin(k*6+j)+.24*cos(k*4+i)),z-1.8];
      for(let k=-10;k<10;k++)franja(borde(k*.1,-.37),borde((k+1)*.1,-.37),borde(k*.1,1),borde((k+1)*.1,1),i%2?0xffefdc:0xfff9e3);
    }
  }
  const relieve=new H.BufferGeometry();
  relieve.setAttribute('position',new H.Float32BufferAttribute(v,3));
  relieve.setAttribute('color',new H.Float32BufferAttribute(co,3));
  s.add(new H.Mesh(relieve,new H.MeshBasicMaterial({vertexColors:true,side:H.DoubleSide})));
  const sol=new H.Mesh(new H.SphereGeometry(3.2,20,16),new H.MeshBasicMaterial({color:0xffedb6}));
  poner(s,sol,-15,9,-24);
  return {reloj,sitio,atras,bajar(t){nivel.value=t;m.position.y=-.15*t;}};
}
const muelle=[-3.7,.82,3.25], cruce=[-2.4,.82,1.05], arco=[-4.9,.82,-.45],
  galeria=[-7,.82,-1.63], pinar=[0,.82,-.95], escalinata=[1.88,.82,-2.54],
  jardin=[-2.1,.82,-3.45], sello=[-2.1,.82,-5.35], salida=[1.02,.82,1.27], proa=[3.65,.82,2.45];
const tramos=[[muelle,cruce,arco,galeria], [cruce,pinar,escalinata],
  [galeria,[-4.7,.82,-3.45],jardin,sello], [escalinata,[.1,.82,-3.54],jardin,sello],
  [jardin,cruce,salida,proa]];
// Crestas escalonadas, árboles de papel plegado y hierbas de ribera.
// Los colores se hornean en una malla, sin texturas remotas ni texturas
// por hoja. Con ahorro se omiten las capas más alejadas de la aldea.
function jardinMisen(s,b,ligero){
  const H=T(),pos=[],col=[],c=new H.Color();
  function pieza(a,d,e,pigmento,k=1){
    c.set(pigmento);
    pos.push(...a,...d,...e);
    for(let j=0;j<3;j++){
      const f=k*(j===2?1.12:.87);
      col.push(c.r*f,c.g*f,c.b*f);
    }
  }
  const paleta=[0xb02a22,0xe74822,0xff7928,0xffbc39,0x3f935e,0x156568];
  for(let j=0;j<3;j++){
    const z=-12-j*2.35;
    for(let k=-34;k<34;k++){
      const pico=u=>[u*.52,2.09+j*.89+1.07*cos(.28*u+j)+.27*sin(2*u+j),z-.94*sin(.41*u)];
      const a=pico(k),d=pico(k+1),e=[a[0],-.2,a[2]+1.3],f=[d[0],-.2,d[2]+1.3];
      pieza(e,f,a,[0x346347,0x36655d,0x407180][j]);
      pieza(f,d,a,[0x316343,0x396951,0x496a79][j]);
    }
  }
  // Faldones asimétricos de los arces. El envés es más oscuro y se pliega
  // en pequeños abanicos, así se lee la silueta desde el mar y desde arriba.
  const n=ligero?38:75;
  for(let j=0;j<n;j++){
    const x=-12+(j*13.77)%24,z=-7.54-(j*3.897)%4.69;
    if(z>-8.2&&Math.abs(x+2)<1.7)continue;
    const y=1.68+.84*cos(j*.72)-.47*(z+8.2),a=j*.81;
    b.seg([x,.3,z],[x+.33,y+.36,z],.127,.064,0x713637);
    const tono=paleta[(j*7+Math.floor(j/11))%paleta.length];
    for(let m=0;m<5;m++){
      const A=a+m*2.4,X=x+.34+cos(A)*.52,Y=y+m*.39,Z=z+sin(A)*.51,W=1.24-.09*m;
      const centro=[X,Y+.74,Z];
      for(let k=0;k<12;k++){
        const borde=i=>{
          const b=i*pi/6+A;
          const r=W*(i%2?.82:1.09);
          return [X+r*cos(b),Y+.153*sin(b*3.1),Z+r*sin(b)];
        };
        const U=borde(k),V=borde(k+1);
        pieza(V,U,centro,tono,.55+m*.114+.13*(k%2));
        pieza(U,V,[X,Y-.22,Z],tono,.48);
      }
    }
  }
  const max=ligero?120:345;
  for(let i=0;i<max;i++){
    const x=-10+20*((i*7.56)%23)/23,z=-.33-(i*.719)%6.82;
    if(x<-4.1&&z>-.99||x>-5.5&&x<2.6&&z<-2.96&&z>-4.11)continue;
    const y=.643;
    for(let j=0;j<4;j++){
      const a=i*91+j*pi/2,w=.045+.023*sin(i),R=.09+.035*cos(i);
      pieza([x-w*cos(a),y,z-w*sin(a)],[x+w*cos(a),y,z+w*sin(a)],
        [x-R*sin(a),y+.09+.083*Math.abs(sin(j+i)),z+R*cos(a)],j%2?0x5c9a3c:0xc4d759);
    }
    if(i%4===1)for(let k=0;k<5;k++){
      const a=k*pi*.4,r=.087;
      pieza([x,y+.139,z],[x+r*cos(a),y+.185,z+r*sin(a)],
        [x+r*cos(a+.93),y+.177,z+r*sin(a+.93)],i%3?0xffbf54:0xffe9be);
    }
  }
  const geo=new H.BufferGeometry();
  geo.setAttribute('position',new H.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new H.Float32BufferAttribute(col,3));
  geo.computeVertexNormals();
  const mat=new H.MeshPhongMaterial({side:H.DoubleSide,vertexColors:true,shininess:6,specular:0x101029});
  s.add(new H.Mesh(geo,mat));
}
function isla(s,ligero){
  const b=B();
  jardinMisen(s,b,ligero);
  b.add('box',0,-.45,-6.1,21,2,12,0xb39265);
  b.add('box',0,.51,-6.1,21,.21,12.1,0x8bc456);
  for(let j=0;j<67;j++){
    const x=(j-33)*.337, z=sin(j)*.3;
    b.add('tcyl',x,.24,z,.97,.79,.96,j%2?0x606384:0xb89181,j*.61,.16*cos(j));
    if(x>5||x<-8||j%8===2){
      macizo(b,x,.57,z-.3,j);
    }
  }
  // Pasamanos y ménsulas de los corredores frente al mar.
  for(const [x,y,z] of [[-9.27,1.13,.54],[5.74,1.08,-3.21]]){
    const l=x>0?4.25:3.67;
    b.add('box',x,y,z,l,.105,.088,rojo);
    b.add('box',x,y+.065,z,l+.08,.028,.103,oro);
    for(let j=-5;j<=5;j++)b.add('box',x+j*l/10,y-.19,z,.057,.49,.062,cedro);
  }
  // Galería de Itsukushima sobre pilotes y Daishō-in al pie de la montaña.
  for(let i=0;i<12;i++){
    const x=-11+i*.317;
    for(const z of [-.95,.4]){
      b.add('cyl',x,1.04,z,.16,2.5,.16,rojo);
      b.add('cyl',x,.26,z,.22,.69,.22,0x583131);
    }
  }
  b.add('box',-9.27,.7,-.28,3.89,.24,1.57,cedro);
  X().roof(b,-9.27,2.31,-.27,4.28,2.2,.79,{col:0x294361});
  for(const [x,z] of [[-7.85,-5.65],[5.74,-4.87]]){
    const derecha=x>0;
    poner(s,X().hall({w:4.7,d:2.65,h:1.55,ph:.52,mokoshi:derecha,open:true,roof:derecha?0x3b3848:0x315773,
      post:derecha?0x703120:rojo,door:crema}),x,.49,z,.91);
  }
  for(let j=0;j<13;j++){
    const x=j*.288-10.94;
    b.add('box',x,2.135,.485,.27,.136,.278,oro);
    b.add('box',x,2.24,.451,.38,.112,.47,rojo);
    if(j%2){
      b.add('cyl12',x,1.851,.594,.249,.328,.243,0xff8d25);
      b.add('cyl12',x,1.851,.594,.257,.224,.251,0xffda6e);
      b.add('box',x,1.581,.594,.041,.224,.042,rojo);
    }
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
    const hito=camino[i];
    const gal=hito===galeria||hito===arco;
    const mon=hito===pinar||hito===escalinata;
    if(mon||gal){
      m.add('cyl12',0,.31,0,1.25,.05,1.25,gal?0xe96828:0x7c3c9d);
      for(let k=0;k<4;k++)m.add('box',.29*cos(k*pi/2),.361,.29*sin(k*pi/2),.26,.043,.408,gal?oro:crema,k*pi/2);
    }else for(let j=0;j<5;j++)m.add(hoja(),.26*sin(j*1.257),.322,.26*cos(j*1.257),.34,.05,.42,crema,1.257*j);
    m.add('cyl',0,.315,0,.29,.06,.29,oro);
    const disco=poner(s,malla(m),x,.69,z);
    disco.visible=camino[i]!==sello;
    marcas.set(camino[i],disco);
    if(z>0)for(const h of [-1,1])b.add('cyl',x+h*.61,.36,z,.17,.74,.17,cedro);
  });
  for(const [x,z] of [[-4.92,3.55],[-2.7,3.96],[2.33,2.81],[4.99,2.31],[1.27,.19],[-3.5,-2.1]]){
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
    b.add(hoja(),cos(a)*r,sin(a)*r,cos(4*i)*.16,.083,.19,.072,i%2?oro:crema,0,0,a);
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
// Solo se retienen datos serializables. La plaza del tablero es el ancla,
// no una casilla adicional de la isla ni el origen de un teletransporte.
const viajeros=new WeakSet();
const activo=(S,i)=>!!S?.mec?.isla?.[i]&&!S.pl[i]?.selloMiyajima;
async function cruzar(i,A){
  const {S}=A;
  if(viajeros.has(S))return true;
  viajeros.add(S);
  try{return await visitar(i,A);}
  finally{viajeros.delete(S);}
}
async function visitar(i,A){
  const {S}=A,{st}=S,p=S.pl[i],obj=p.obj,H=T();
  const viaje=S.mec?.isla?.[i];
  if(p.selloMiyajima||localStorage.kFzIsla==='0'||!X()){
    if(viaje)delete S.mec.isla[i];
    return false;
  }
  if(st.render2)return false;
  if(viaje&&viaje.ronda===S.round)return true;
  const etapa=viaje?.fase||0;
  const quedan=Math.max(0,(S.rounds||S.round)-S.round);
  const apartar=(fase,rama)=>{
    S.mec||={};
    const posiciones=S.mec.isla||={};
    posiciones[i]={fase,rama,ronda:S.round};
  };
  const conMarea=!!S.rounds&&!p.tesoroMarea&&localStorage.kFzMarea!=='0';
  const tarifa=G.FZ_PRECIO_SELLO(S,i),humano=A.human(i),quieto=calma();
  // Los guardados sin número de rondas pertenecen al recorrido antiguo
  // de una pasada. Ahí se conserva su precio y no se promete viaje extra.
  const descuento=S.rounds?Math.min(5,Math.max(0,tarifa-1)):0;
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
    if(!etapa){
      const duracion=quedan>=2?'3 turnos':quedan?'2 turnos':'un turno';
      const precioTxt='Explora la isla durante '+duracion+'. Elige 3 fichas o un descuento para el sello.';
      hablar((S.round+i)%2?'guia':'grulla');
      if(!await Promise.race([elegir('Una grulla en el Sumida',precioTxt,
        'Atajo al templo · +3','Explorar Miyajima',p.f>=tarifa-descuento?1:0),cerrar])||!listo())return false;
    }

    preparar(mundo,st);
    const agua=aguaViaje=mar(mundo);
    const puerto=grupo();if(!etapa){mundo.add(puerto);paz(puerto);}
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
    if(!etapa){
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
    }
    const {tesoro,marcas}=isla(mundo,st.ahorro||st.rescate),giro=portal(mundo);
    agua.sitio.value=1;
    rotulo('Miyajima','El gran torii de Itsukushima');
    barco.rotation.y=pi;obj.rotation.y=soltar ? .41:-pi;
    if(!etapa){
      let anuncio=false;
      if(!await pase(3300,t=>{
        if(!anuncio&&t>.3){anuncio=true;G.FZ_ALBUM?.descubrir?.(S,i,'miyajima');hablar((S.round+i)%2?'tierra':'isla');}
        panel.style.setProperty('--bruma',Math.max(0,1-t*5));
        barco.position.set(-3.7+.9*sin(t*pi),barco.position.y,21-14.8*t);
        crane.position.set(barco.position.x-1.18,2.25+.52*sin(pi*t),barco.position.z-2.1);
        mira(-2.8+2.8*t,1.24,16-14*t,9.3+t*10.7,3.2+9.8*t,2.6-2.6*t,9+11*t);
      }))return true;
    }else{
      barco.position.set(-3.7,.06,6.2);
      mira(0,1.24,2,20,13,0,20);
    }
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
    if(!etapa){
      if(!await caminar([muelle,cruce]))return true;
      if(quedan>=2){
        apartar(1,-1);
        rotulo('Miyajima · 1 de 3','Ya estás en la isla. Elige tu camino en el próximo turno.');
        if(!await pase(1530,t=>{
          mira(-2.4*t,1.24,2-t,20-7*t,13-6*t,0,20-6*t);
          crane.position.lerpVectors(punto(-4.88,2.25,4.1),punto(-6.26,2.89,2.81),t);
        }))return true;
        return true;
      }
    }
    const derechaAntes=viaje?.rama===1;
    if(etapa){
      const base=etapa===1?cruce:derechaAntes?escalinata:galeria;
      obj.position.set(base[0],1.03,base[2]);
      crane.position.set(base[0]+1,2.24,base[2]);
      rotulo('Miyajima',etapa===1?'Vuelve al cruce de la grulla':'De camino al altar');
      if(!await pase(950,t=>{
        panel.style.setProperty('--bruma',Math.max(0,1-t*2.4));
        if(etapa===2)mira((base[0]+(derechaAntes?1:-.2))*t,mix(1.24,1.55,t),mix(2,-2.82,t),20-11.7*t,13-8.4*t,(derechaAntes?-2:2)*t,20-11*t);
      }))return true;
    }
    let derecha=derechaAntes;
    if(etapa<2){
      crane.position.set(-6.26,2.89,2.81);
      rotulo('Cruce de la grulla','Naranja · 3 fichas    /    Violeta · Descuento de '+descuento);
      if(!await pase(710,t=>{
        // Al acercarnos, el torii queda al lado de la cámara. Así no
        // esconde el camino violeta ni la escalera del segundo templo.
        mira(-2*t,1.24,2-2.53*t,20-10.73*t,13-3.43*t,-.78*t,20-5.62*t);
      }))return true;
      hablar('sendero');
      const oferta='Tienes '+p.f+' fichas. El sello cuesta '+tarifa+' o '+(tarifa-descuento)+' por la montaña.';
      derecha=!!await Promise.race([elegir('Elige tu camino',oferta,
        'Itsukushima · +3 fichas','Daishō-in · Sello −'+descuento,
        p.f>=tarifa-descuento?1:0),cerrar]);
      if(!listo())return true;
    }
    const precio=tarifa-(derecha?descuento:0);
    const sitio=derecha?'Daishō-in':'Itsukushima';
    rotulo(sitio,derecha?'El templo al pie del monte Misen':'El santuario sobre el mar');
    const destino=derecha?escalinata:galeria;
    if(etapa<2){
      if(!await pase(1040,t=>{
        mira(mix(-2,destino[0]+(derecha?1:-.2),t),mix(1.24,1.55,t),mix(-.53,-2.82,t),9.27-.97*t,9.57-4.97*t,mix(-.78,derecha?-2:2,t),14.38-5.38*t);
        crane.position.lerpVectors(punto(-6.26,2.89,2.81),punto(destino[0]+1,2,destino[2]),t);
      }))return true;
      if(!await caminar(tramos[derecha?1:0].slice(derecha?1:2)))return true;
      if(!derecha&&S.rounds){A.addF(i,3);A.hud();}
      if(quedan>=1){
        apartar(2,derecha?1:0);
        rotulo(sitio,derecha?'Descuento de '+descuento+' fichas. Próxima parada, el altar.':'+3 fichas. Próxima parada, el altar.');
        A.act(obj,'cheer',1.5);
        await pase(1660,t=>{
          mira(destino[0]+(derecha?1:-.2),1.55,-2.82,8.3,4.6,(derecha?-2:2)+.48*sin(t*pi),9);
          crane.position.y=2+.74*sin(t*pi);
        });
        return true;
      }
    }
    A.act(obj,'bow',1);
    rotulo(sitio,'¡La grulla señala un altar escondido!');
    tesoro.visible=true;marcas.get(sello).visible=true;
    // Frente a la copa del arce, sin competir con el personaje en el altar.
    const guia=punto(-.52,2.26,-3.92);
    if(!await pase(1300,t=>{
      mira(mix(destino[0]+(derecha?1:-.2),-2.1,t),1.55,mix(-2.82,-4,t),8.3,4.6,mix(derecha?-2:2,0,t),9);
      tesoro.scale.setScalar(.12+.88*t);
      crane.position.lerpVectors(punto(destino[0]+1,2,destino[2]),guia,t);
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
    const bajio=conMarea?bajamar(mundo,st.ahorro||st.rescate):null;
    rotulo('El torii de la marea',bajio?'La marea baja. ¡Hay algo bajo el arco!':'El portal se abre hacia Asakusa');
    if(!await pase(1300,t=>{
      mira(mix(-2.1,1.24,t),1.55,mix(-4,.88,t),8.3+t*10.7,4.6+t*7.4,0,9+t*7);
      crane.position.lerpVectors(guia,punto(soltar ? 2.45:4.58,2.52,6.4),t);
      if(bajio)return;
      barco.position.x=mix(-3.7,3.65,t);barco.position.z=6.2+3*sin(t*pi)-1.45*t;
      barco.rotation.y=pi*(1-t);
    }))return true;
    if(bajio){
      if(!await caminar(tramos[4]))return true;
      // La marea se aleja y deja a la vista la senda. El barco se queda
      // en mar abierto, sin cruzar ni el puente ni los postes del torii.
      const curva=t=>t*t*(3-2*t);
      const vuelo=crane.position.clone();
      if(!await pase(1543,t=>{
        const k=curva(t);
        mira(mix(1.24,3.65,k),mix(1.55,1.61,k),mix(.88,5.3,k),19-9.15*k,12-5.6*k,2.13*k,16-5*k);
        agua.bajar(k);bajio.descubrir(k);
        barco.position.y=.06-.15*k;
        crane.position.lerpVectors(vuelo,punto(1.68,3.15,3.71),k);
        crane.position.y+=.64*sin(k*pi);
      }))return true;
      const bajando=animar;
      animar=t=>{bajando(t);barco.position.y-=.15;};
      campana(698);
      rotulo('La senda de nácar','Sigue las piedras hasta el cofre');
      for(let j=0;j<4;j++){
        const [x,y,z]=bajio.pasos[j],inicio=obj.position.clone(),fin=punto(3.65+x,y,z);
        A.act(obj,'jump',.4);
        if(!await pase(365,t=>{
          const k=(j+curva(t))/4;
          obj.position.lerpVectors(inicio,fin,t);obj.position.y+=.24*sin(t*pi);
          mira(3.65,1.61-.58*k,5.3+k,9.85-5.74*k,6.4-4.48*k,2.13-2.13*k,11-6.44*k);
        }))return true;
        campana([523,622,784,932][j]);
      }
      const premio=concederMarea(S,p);
      A.hud();A.act(obj,'cheer',1.35);
      rotulo('Tesoro de la bajamar',premio);
      if(!await pase(1427,t=>{
        bajio.abrir(t);
        const k=curva(t);
        mira(3.65,1.03+.03*k,6.3,4.11-.52*k,1.92-.59*k,-.24*k,4.56-.68*k);
      }))return true;
      hablar('portal');campana(1046);
      rotulo('Portal de Itsukushima','La grulla te acompaña de vuelta');
      const origen=obj.position.clone();
      A.act(obj,'run',1.54);
      if(!await pase(1650,t=>{
        const k=curva(t);
        mira(3.65,1.06+.71*k,6.3+1.02*k,3.59+6.62*k,1.33+1.12*k,-.24+.24*k,3.88+6.1*k);
        obj.position.set(mix(origen.x,3.65,k),mix(origen.y,.14,k),origen.z+1.46*k);
        if(t>.46)giro(t);
        panel.style.setProperty('--bruma',Math.max(0,4*t-3));
      }))return true;
    }else{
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
    }
    if(viaje)delete S.mec.isla[i];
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
G.FZ_MIYAJIMA={cruzar,activo,barca,canjear,aBordo,marea:concederMarea};
})();
