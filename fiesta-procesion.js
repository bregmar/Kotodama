// Dos relatos de camino. El tablero conserva la ficha y el renderizador.
// Cada toma se calcula a partir del tiempo del viaje, incluso al saltar al final.
(() => {
'use strict';
const G = window.K.games;
const {sin,cos,PI} = Math, tau = PI * 2, lados = [-1,1];
const tinta=0x241735, oro=0xffb642, luz=0xffec97, marfil=0xfff9ed;
const mezclar = (a,b,t)=>a+(b-a)*t;
const tramo = (a,b,t)=>{
  const f=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return f*f*(3-2*f);
};
function poner(g,o,x=0,y=0,z=0,s=1) {
  o.position.set(x,y,z);
  if (s!==1) o.scale.setScalar(s);
  g.add(o);
  return o;
}
const B=()=>G.FZ_FX2.B();
function tela(T,w,h,fn){
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  fn(c.getContext('2d'),w,h);
  const m=new T.CanvasTexture(c);
  m.colorSpace=T.SRGBColorSpace;
  return m;
}
function difuso(c,x,y,w,h,a,b){
  c.save(); c.translate(x,y); c.scale(w,h);
  const de=c.createRadialGradient(0,0,0,0,0,1);
  de.addColorStop(0,a);de.addColorStop(1,b);
  c.fillStyle=de; c.fillRect(-1,-1,2,2); c.restore();
}
function semillas(){
  let semilla=188403;
  return ()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
}
// Textura original en planta. Las manchas bajo el musgo y los reflejos se
// quedan fijos al suelo al hacer el travelling. No hay render de reflexión.
function camino(T,nara,r){
  return tela(T,1024,1024,(c,w,h)=>{
    c.fillStyle=nara?'#436950':'#1f1d48'; c.fillRect(0,0,w,h);
    c.translate(512,512);c.scale(32,32);
    if(nara){
      for(let i=0;i<540;i++){
        const x=r()*24-12,z=r()*25-12;
        difuso(c,x,z,.6+1.8*r(),.6+1.8*r(),r()<.5?'#cde561a0':'#06263cd0','#2b615400');
      }
      for(let i=0;i<120;i++){
        const z=r()*24-11;
        difuso(c,.48*sin(z*.65),z,2.3+r()*.6,.7+r(), '#ceb885ad','#c7783000');
      }
      for(let i=0;i<4800;i++) {
        c.fillStyle=r()<.55?'#b3de7866':'#173a465a';
        c.fillRect(r()*14-7,r()*18-6,.03+r()*.12,.025+r()*.05);
      }
    }
    for(let j=-18;j<20;j++)for(let l=nara?-1:-6;l<=(nara?1:6);l++){
      const z=j*.76, x=l*1.19+(nara ? .43*sin(z*.65):j%2*.56);
      const pal=nara?['#bab989','#b5aa80','#d6c698','#8e9e7f']:['#323661','#39375c','#343660','#3c436d'];
      c.fillStyle=pal[Math.floor(r()*4)];
      c.strokeStyle=nara?'#73634388':'#181433aa';c.lineWidth=.023;
      c.beginPath(); if(c.roundRect)c.roundRect(x-.58,z-.365,1.16,.73,nara ? .18:.05);
      else c.rect(x-.58,z-.365,1.16,.73);
      c.fill();c.stroke();
      for(let i=0;i<8;i++){
        c.fillStyle=i%2?'#fffbe213':'#130e311d';
        c.fillRect(x-.54+.9*r(),z-.32+.6*r(),.08+.13*r(),.03);
      }
    }
    for(const d of lados){
      for(let z=-10;z<12;z+=2.8){
        if(nara){
          difuso(c,d*2.75,z,1.8,1.3,'#062329df','#06232900');
          difuso(c,d*2.38,z+.39,1.5,1.1,'#ffc345a0','#ffad4900');
        }else{
          const x=d*3.22;
          difuso(c,x,z,2.64,1.55,'#ea695c83','#e6474300');
          difuso(c,x,z,1.52,1.23,'#ffda7177','#ff895000');
          for(let j=0;j<22;j++){
            c.fillStyle=j%2?'#ffd39c36':'#fb397a3c';
            c.fillRect(x+r()*.46-.55,z+1.5*r(),.14+r()*.48,.02+.06*r());
          }
        }
      }
    }
    if(nara){
      for(let i=0;i<142;i++){
        const x=5*r()-2.5,z=14*r()-4;
        difuso(c,x,z,.512+r()*.87,.19+r()*.41,i%2?'#fff6a82d':'#1f3a5031','#ffb66700');
      }
      difuso(c,0,-4,5.6,4.2,'#320f29f8','#37182800');
      for(let i=0;i<650;i++){
        c.fillStyle=['#db9734','#ffc862','#fa7f59','#e9c58a'][i%4];
        c.beginPath();c.ellipse(r()*11-5.5,r()*14-4,.105,.048,r()*PI,0,tau); c.fill();
      }
    }else{
      difuso(c,0,-3.4,4.9,3.9,'#f757716a','#ec207300');
      for(let i=0;i<370;i++){
        c.fillStyle=i%2?'#ffb6d697':'#bf74dc57'; c.fillRect(r()*10-5,r()*18-7,.08,.048);
      }
    }
  });
}
// El ciervo blanco es de articulaciones rígidas. El mentón acompaña al cuello
// en la reverencia y las pezuñas se mueven en pares diagonales al trotar.
// Conservamos los colores del batido de piezas y suavizamos los vértices
// coincidentes solo en el protagonista, sin sumar llamadas al renderizador.
function suavizar(o){
  const g=o.geometry, p=g.attributes.position, n=g.attributes.normal;
  const vecinos=new Map(), fila=[];
  for(let i=0;i<p.count;i++){
    const x=Math.round(p.getX(i)*8192), y=Math.round(p.getY(i)*8192), z=Math.round(p.getZ(i)*8192);
    const key=x+65536*(y+65536*z);
    let u=vecinos.get(key);
    if(!u)vecinos.set(key,u=[0,0,0]);
    u[0]+=n.getX(i);u[1]+=n.getY(i);u[2]+=n.getZ(i);fila.push(u);
  }
  for(let i=0;i<fila.length;i++){
    const [x,y,z]=fila[i], k=1/(Math.hypot(x,y,z)||1);
    n.setXYZ(i,x*k,y*k,z*k);
  }
  return o;
}
function venado(a){
  const {grupo,foco,sombra,escena,T}=a;
  const malla=(g,b)=>suavizar(a.malla(g,b));
  const suave=new T.SphereGeometry(.5,22,16).toNonIndexed();
  const d=grupo(escena), cuerpo=grupo(d), cuello=grupo(cuerpo,0,.77,.32), cara=grupo(cuello,0,.53,.12);
  const ojos=grupo(cara,0,.04,.32),cola=grupo(cuerpo,0,.79,-.54);
  const orejas=[],patas=[], rosa=0xfe9395, ciervo=0xfff6e7;
  let b=B();
  b.add(suave,0,.745,0,.73,.78,1.38,ciervo);
  b.add(suave,0,.74,-.29,.803,.78,.91,ciervo);
  b.add(suave,0,.72,.28,.642,.78,.87,marfil);

  for(const h of lados){
    for(let n=0;n<4;n++){
      const z=-.42+.15*n, y=.922+.041*(n%2);
      const x=.398*Math.sqrt(Math.max(0,1-((z+.29)/.455)**2-((y-.74)/.39)**2));
      b.add('sph',h*x,y,z,.042,.092,.094,0xffcc78,-h*(z+.29)*1.9,0,h*.55);
    }
    for(const q of lados){
      const p=grupo(cuerpo,h*.198,.685,q*.345),pi=B();
      pi.add('sph',0,-.091,0,.262,.434,.325,ciervo);
      pi.add('tcyl',0,-.395,0,.139,.487,.155,ciervo);
      pi.add('cyl',0,-.542,0,.158,.05,.166,oro);
      pi.add('sph',0,-.617,.018,.173,.163,.222,0x82453d);
      malla(p,pi);
      patas.push({p,f:h*q});
    }
  }
  malla(cuerpo,b);
  malla(cola,B().add('sph',0,.105,-.098,.205,.35,.185,marfil,0,-.71));
  b=B();
  b.add(suave,0,.27,.03,.54,.856,.62,marfil,0,.23);
  b.add('cyl12',0,.237,.095,.617,.169,.698,0xda1526,0,.19);
  b.add('cyl12',0,.188,.095,.624,.049,.706,oro,0,.19);
  b.add('sph',0,.094,.433,.18,.18,.17,oro);
  b.add('sph',-.023,.132,.503,.043,.031,.032,luz);
  b.add('box',0,.06,.507,.07,.018,.03,tinta);
  malla(cuello,b);
  b=B();
  b.add(suave,0,.08,0,.97,.889,.832,ciervo);
  b.add(suave,0,-.089,.082,.998,.65,.806,ciervo);
  b.add(suave,0,-.096,.365,.53,.34,.381,marfil);
  b.add(suave,0,-.046,.54,.156,.105,.094,0x49213a);
  b.add('sph',-.025,-.027,.58,.052,.023,.019,0xffe8be);
  b.add('box',0,.331,.344,.116,.116,.022,oro,0,-.54,PI/4);
  const oe=B();
  for(const h of lados){
    b.add('sph',h*.341,-.09,.379,.153,.071,.044,rosa,h*.57);
    b.add('sph',h*.216,.216,.359,.128,.045,.039,0xad6449,h*.45,0,-h*.12);
    b.seg([0,-.128,.547],[h*.062,-.15,.534],.011,.01,0x6c3840);
    b.seg([h*.062,-.15,.534],[h*.103,-.124,.536],.011,.01,0x6c3840);
    oe.add(suave,h*.239,0,.071,.177,.228,.105,tinta,h*.38);
    oe.add('sph',h*.248,-.029,.099,.131,.153,.079,0x88402c,h*.38);
    oe.add('sph',h*.247,.013,.106,.126,.152,.08,tinta,h*.38);
    oe.add('sph',h*.247-.018,.058,.143,.054,.054,.026,marfil);
    oe.add('sph',h*.247+.023,-.052,.138,.027,.027,.019,luz);
    const o=grupo(cara,h*.317,.284,-.015), u=B();
    u.add(suave,h*.207,.089,0,.58,.315,.177,ciervo,0,0,h*.5);
    u.add(suave,h*.21,.096,.061,.427,.208,.099,rosa,0,0,h*.5);
    malla(o,u); orejas.push(o);
    const asta=(x,y,z,X,Y,Z,k=1)=>{
      b.seg([h*x,y,z],[h*X,Y,Z],.052*k,.04*k,oro);
      b.add('sph',h*X,Y,Z,.094*k,.094*k,.094*k,luz);
    };
    asta(.182,.389,-.04,.22,.634,-.041,1.18);
    asta(.22,.634,-.041,.429,.76,-.084); asta(.429,.76,-.084,.482,.932,-.064,.83);
    asta(.22,.634,-.041,.172,.822,.043,.88); asta(.421,.76,-.079,.57,.781,-.088,.69);
    foco(cara,h*.482,.93,-.063,.45,0xffcc3a,.45);
  }
  malla(cara,b);malla(ojos,oe);
  const piso=sombra(1.45,1.86), hocico=new T.Vector3();
  return (t,camino,saludo)=>{
    const vuelta=tramo(.104,.205,t), fin=tramo(.419,.541,t);
    d.position.set(1.018+.24*sin(camino*PI),0,6.75-8.69*camino);
    d.rotation.y=mezclar(-.83,-PI,vuelta)+fin*2.58;
    piso.position.set(d.position.x,.018,d.position.z);
    const paso=camino*PI*12, trote=tramo(.15,.222,t)*(1-tramo(.41,.485,t));
    for(const {p,f} of patas){
      p.rotation.x=f*cos(paso)*trote*.48;
      p.position.y=.685+Math.max(0,sin(paso)*f)*.12*trote;
    }
    const parpadeo=Math.max(0,cos(53*t+.83))**16;
    ojos.scale.y=1-.96*Math.max(parpadeo,saludo);
    cola.rotation.z=.45*sin(t*42);
    // Apoyo de la diagonal durante la zancada. La altura compensa el
    // avance angular de la pata sin modificar la longitud de los huesos.
    cuerpo.position.y=.009-.604*(1-cos(cos(paso)*trote*.48))+.046*trote*Math.abs(sin(paso));
    cuello.rotation.x=.022*sin(t*31)+.72*saludo;
    cara.rotation.x=.036*sin(18*t)+.24*saludo;
    cara.rotation.z=.16*cos(20*t);
    cara.rotation.y=.25*cos(16*t);
    orejas.forEach((o,i)=>o.rotation.z=lados[i]*(.089*sin(28*t+2*i)+.12*saludo));
    return cara.localToWorld(hocico.set(0,-.127,.541));
  };
}
// En el claro, el cedro sostiene una shimenawa con sus tiras de papel.
// Las raíces se abren alrededor del templete, sin invadir el recorrido.
function cedro(a){
  const {escena,malla,foco,r}=a, b=B(), hojas=B(), brillos=B(), madera=0x783d28;
  const pal=[0x532f36,0x6e3e30,0x82412b,0xa45e34,0x663835];
  for(let i=0;i<29;i++){
    const v=i*tau/29,z=cos(v),x=sin(v);
    const ab=1.76+.23*sin(v*5), p=[x*ab*.8,3.75,-6+z*ab*.8], q=[x*ab,.2,-6+z*ab];
    b.seg(q,p,.91,.67,pal[i%pal.length]);
    b.seg(p,[x*1.47-.2,7.5,-6+z*1.57],.68,.44,pal[i%pal.length]);
    if(i%2===0&&v>.58&&v<tau-.58){
      const w=3+r()*1.34, h=2+r();
      const l=[(w+.84)*x,.016,-6+w*z], mid=[2.51*x,h*.44,-6+2.28*z];
      b.seg(mid,l,.455,.28,pal[i%5]);b.seg([1.52*x,h,-6+1.28*z],mid,.425,.32,madera);
      for(let j=0;j<6;j++){
        const f=j/6;
        b.add('ico',mezclar(mid[0],l[0],f),mezclar(mid[1],0,f)+.34,mezclar(mid[2],l[2],f), .62,.224,.53,j%2?0xa9be38:0x7ba133);
      }
    }
    const p2=[5.6*x,5.62+1.83*r(),-6+3.83*z];
    if(i%3===0){
      const base=[1.38*x,2.72+r()*1.1,-6+1.64*z], mitad=[x*3.2,4.98+r()*.5,-6+z*2.89];
      b.seg(base,mitad,.61,.47,madera);
      b.seg(mitad,p2,.46,.22,0x693832);
    }
    const colores=[0xdb6b19,0xf29b25,0xffca33,0xffe171,0xfbb62e,0xc74e23];
    for(let k=0;k<12;k++){
      const xh=p2[0]+r()*2.7-1.35,yh=p2[1]+r()*.98-.5,zh=p2[2]+r()*3.25-1.6;
      hojas.add('ico',xh,yh,zh,2.35+r(),1.27,1.85+r(),colores[(k+i)%6],r()*PI);
      for(let j=0;j<4;j++)hojas.add('ico',xh+r()*2.2-1.1,yh-r()*.97,zh+.52,.35+r()*.39,.21,.47,colores[(j+i)%6],r()*PI,0,r()-.5);
    }
  }
  const aro=u=>[2.66*sin(u),3.26-.39*cos(u*3),-6+2.48*cos(u)];
  for(let i=0;i<80;i++){
    const u=i*tau/80, p=aro(u), q=aro(u+tau/80);
    b.seg(p,q,.141,.114,i%2?0xffc657:0xd87c1f,'cyl');
    if(i%4===0){
      const x=p[0]*1.04,y=p[1],z=p[2]+.14;
      for(let j=0;j<4;j++)b.add('box',x+.046*(j%2),y-.123-.14*j,z,.185,.24,.051,marfil,u,0,j%2 ? .62:-.62);
    }
  }
  for(const d of lados){
    const base=[d*1.9,5.7,-3.6];
    for(let i=0;i<6;i++){
      const h=1+r()*2.6, x=d*(2+i*.74), z=-3-.28*r();
      b.seg(base,[x,h,z],.014,.01,oro,'cyl');
      brillos.add('sph',x,h,z,.219,.28,.22,luz);
      foco(escena,x,h,z,1.33,0xffc83d,.53);
      b.add('box',x,h-.34,z,.1,.37,.052,i%2?0xc82832:0x0d9988);
    }
  }
  // Altar de laca, peana de piedra, cordón, campana y tablillas.
  for(let i=0;i<3;i++)b.add('box',0,.096+i*.159,-3.17,2.96-i*.31,.197,1.3-i*.14,i%2?0xb9896c:0x736575);
  for(const d of lados){
    b.add('cyl12',d*.76,1.09,-3.23,.192,1.49,.192,0xe83617);
    for(const y of [.54,1.48])b.add('cyl12',d*.76,y,-3.23,.227,.105,.227,oro);
    b.add('cyl',d*.67,.87,-2.78,.086,.77,.086,tinta);
    brillos.add('sph',d*.67,1.26,-2.78,.161,.24,.16,luz);
    foco(escena,d*.67,1.24,-2.73,1.26,0xffb43c,.78);
  }
  b.add('box',0,.709,-3.01,1.35,.53,.61,0xa62418);
  b.add('box',0,.957,-3.01,1.49,.09,.67,oro);
  b.add('box',0,1.584,-3.17,2.17,.19,.67,0xff4920);
  b.add('sph',0,1.349,-3.06,.377,.36,.377,oro);
  b.add('box',0,.709,-2.694,.29,.29,.07,oro,0,0,PI/4);
  b.add('box',0,.709,-2.653,.153,.153,.05,0xd42c24,0,0,PI/4);
  G.FZ_FX2.roof(b,0,1.67,-3.2,2.78,1.19,.58,{col:0x1a5a66,trim:oro,lift:.21,shachi:true});
  for(let i=0;i<68;i++){
    const t=(i+.5)*tau/68,x=sin(t),z=cos(t);
    const h=2.64+r()*2.71;
    b.seg([2.62*x,.223,-6+2.62*z],[2.03*x,h,-6+2.03*z],.068,.043,i%2?0x9c5934:0x5a3127);
  }
  malla(escena,b);malla(escena,brillos,true);
  const copa=malla(escena,hojas);
  return t=>copa.rotation.z=.005*sin(14*t);
}
function claro(a){
  const {r,escena,malla,foco}=a;
  const b=B(), faroles=B(), bajo=B();
  for(const d of lados){
    for(let j=0;j<41;j++) {
      const x=d*(4+11*r()), z=r()*28-18, y=7+8*r(),w=.35+r()*.94;
      b.add('tcyl',x,y*.49,z,w,y,w,j%2?0x364047:0x213543,0,0,d*r()*.17);
      for(let l=0;l<4;l++)b.add('ico',x+r()*2-1,y*.45+1.85*r(),z,4.25,2.146,3.73,[0x2c6967,0x408050,0x75b44d,0x286450][l],j);
    }
    for(let j=0;j<52;j++){
      const x=d*(3.53+r()*4),z=14*r()-4.5;
      b.add('ico',x,.19,z,2.62,1+r(),2.72,j%2?0x336e45:0x58943c,j);
      b.add('ico',x,.66,z,2.36,.83,2.382,j%2?0x7eb625:0x95bf24,j);
    }
    for(let j=0;j<232;j++){
      const z=14*r()-4,x=d*(1.8+2.5*r())+.42*sin(.65*z);
      const h=.125+r()*.34;
      for(let k=-1;k<=1;k++) bajo.add('cone4',x+.137*k,h*.54,z,.115,h,.09,[0x80c039,0xc5cc34,0x559438][k+1],j,0,-k*.48);
      if(j%5===0){
        const col=[0xfff4bb,0xff9a91,0xff8132][j%3];
        for(let k=0;k<5;k++)bajo.add('ico',x+.064*sin(k*tau/5),h+.053,z+.064*cos(k*tau/5),.123,.074,.122,col);
        bajo.add('ico',x,h+.08,z,.108,.091,.106,oro);
      }
    }
    for(let j=0;j<5;j++){
      const x=d*(2.75+.31*cos(j*2)),z=-4.4+j*2.8;
      b.add('box',x,.27,z,.267,.62,.267,0x677175);
      b.add('box',x,.1,z,.581,.21,.58,0x716668);
      b.add('box',x,.61,z,.736,.11,.73,0x615b6c);
      faroles.add('box',x,.826,z,.42,.399,.42,luz);
      for(const h of lados)for(const m of lados)b.add('box',x+h*.216,.83,z+m*.216,.055,.435,.055,0x392442);
      b.add('cone4',x,1.204,z,1.26,.39,1.26,0x334457,PI/4);
      b.add('sph',x,1.39,z,.178,.242,.178,0x7a9443);
      foco(escena,x,.84,z+.17,1.83,0xffb23c,.52);
    }
  }
  malla(escena,b);malla(escena,bajo);malla(escena,faroles,true);
}
function pergamino(a){
  const {T,grupo,escena,malla,foco}=a;
  const g=grupo(escena);
  const cara=tela(T,256,320,(c,w,h)=>{
    c.fillStyle='#fff4d4';c.fillRect(0,0,w,h);
    c.fillStyle='#dd3317'; c.strokeStyle='#dd3317';c.lineWidth=9;c.lineJoin='round';c.lineCap='round';
    c.strokeRect(17,17,w-34,h-34);
    c.lineWidth=4;c.strokeRect(28,28,w-56,h-56);
    c.beginPath();c.arc(128,137,84,0,tau);c.stroke();
    c.fillStyle='#d32524'; c.beginPath();c.ellipse(128,154,41,43,0,0,tau);c.fill();
    for(const d of lados) {
      const x=128+32*d;
      c.lineWidth=9; c.beginPath();c.moveTo(x-13*d,128);c.lineTo(x,93);c.lineTo(x+13*d,86);c.moveTo(x,93);c.lineTo(x-4*d,79);c.stroke();
      c.beginPath();c.ellipse(x+10*d,127,21,9,-d*.53,0,tau);c.fill();
    }
    c.fillStyle='#fff4d4';for(const h of lados){ c.beginPath();c.arc(128+h*19,152,6,0,tau);c.fill(); }
    c.beginPath(); c.arc(128,168,8,0,tau);c.fill();
    c.fillStyle='#752124';c.font='bold 44px serif';c.textAlign='center';c.fillText('奈  良',128,271);
  });
  poner(g,new T.Mesh(new T.PlaneGeometry(.923,1.15), new T.MeshBasicMaterial({map:cara,side:T.DoubleSide,toneMapped:false})));
  const b=B();
  for(const d of lados){
    b.add('cyl12',0,d*.574,0,.106,1.089,.106,0x631b26,0,0,PI*.5);
    for(const m of lados)b.add('sph',m*.542,d*.574,0,.121,.121,.121,oro);
  }
  malla(g,b);
  foco(g,0,0,-.13,3.1,0xffb947,.69);
  return g;
}
// Kioto. Las cortinas de las machiya dejan pasar el resplandor a la calle.
// La medianoche se abre con dos hojas correderas y doce lámparas encendidas.
function calle(a){
  const {r,escena,malla,foco}=a;
  const b=B(),b2=B(), lino=B(), tinto=0xc62d33, teja=0x193968;
  for(const d of lados)for(let i=0;i<6;i++){
    const x=d*5.72,z=-10.67+i*3.84,y=i%2?3.22:3.69;
    b.add('box',x,y/2,z,2.02,y,3.84,i%2?0x794052:0x402748);
    b.add('box',x-d*1.012,.15,z,.31,.31,3.84,0x221e46);
    b.add('box',x-d*1.024,1.24,z,.13,1.44,2.87,tinta);
    lino.add('box',x-d*1.066,1.24,z,.084,1.343,2.78,i%2?0xff794e:0xffac5c);
    for(let j=-5;j<=5;j++)b.add('box',x-d*1.121,1.215,z+j*.251,.081,1.39,.045,0x512031);
    for(let j=0;j<4;j++)b.add('box',x-d*1.122,.55+.45*j,z,.081,.051,2.81,0x632138);
    for(const l of lados){
      b.add('box',x-d*1.134,y/2,z+l*1.571,.245,y,.228,tinto);
      b.add('box',x-d*1.155,.31,z+l*1.571,.272,.628,.268,tinta);
      b.add('box',x-d*1.155,.62,z+l*1.571,.281,.08,.275,oro);
    }
    b.add('box',x-d*1.16,y-.55,z,.61,.128,3.75,teja);
    for(let k=-2;k<=2;k++){
      b.add('box',x-d*1.44,y-.852,z+k*.58,.066,.664,.567,[0x347f9c,0xc33651,0x8f3978][i%3]);
      b.add('box',x-d*1.48,y-.822,z+k*.58,.018,.176,.182,0xffe4a3,0,PI/4);
    }
    b.add('box',x-d*1.17,y,z,1.53,.22,3.85,0x322536);
    for(let j=0;j<16;j++)b.add('cyl',x-d*1.04,y+.364,z-1.8+j*.24,.206,2.311,.186,teja,0,0,PI/2+d*.194);
    for(const h of lados){
      const X=x-d*1.836, Y=1.896,Z=z+h*1.587;
      b.add('box',X,(y+2.17)/2,Z,.032,y-2.17,.033,0x4c273c);
      farol(b,b2,X,Y,Z,h<0?0xff4e28:0xffbe59,.588);
      if(i>=1&&i<=4)foco(escena,X,Y,Z,2.1,0xff583a,.45);
    }
    if(i===2||i===5) {
      for(let j=0;j<12;j++){
        const ang=j*.31, dz=z+r()*2;
        b.add('ico',x+cos(ang),y+1.26+r(),dz,2.3,1.66,2.1,i===2?0xd13267:0xab4999,j);
      }
    }
  }
  for(const z of [-7.82,2.87,7.84])for(let j=-5;j<=5;j++){
    const y=4.32+.044*j*j,x=j*.831;
    if(j<5)b.seg([x,y,z],[x+.831,4.32+.044*(j+1)**2,z],.021,.021,tinta,'cyl6');
    farol(b,b2,x,y-.323,z,[0xff5640,0xfcbb4b,0xfa457a][(j+5)%3],.475);
    if(j%2===0)foco(escena,x,y-.323,z,1.31,0xff722d,.27);
  }
  malla(escena,b);malla(escena,b2,true);malla(escena,lino,true);
}
function farol(b,f,x,y,z,c,w){
  f.add('sph',x,y,z,w,1.29*w,w,c);
  for(const d of lados){
    b.add('cyl12',x,y+d*w*.569,z,w*.58,w*.116,w*.58,tinta);
    b.add('cyl12',x,y+d*w*.497,z,w*.707,w*.054,w*.707,oro);
  }
  for(let j=-2;j<=2;j++){
    const a=w*(1.051-.028*j*j);
    b.add('cyl12',x,y+j*w*.149,z,a,w*.026,a,0xd9452d);
  }
  b.add('cyl6',x,y-w*.749,z,w*.079,w*.348,w*.079,0xff7940);
}
function portal(a){
  const {escena,grupo,foco,malla}=a;
  const base=grupo(escena,0,0,-4.65), b=B(), rojo=0xe22718;
  const puertas=[],luceros=[];
  for(const d of lados){
    for(const x of [1.85,3.32]){
      b.add('cyl12',d*x,1.88,0,.45,3.8,.45,rojo);
      b.add('cyl12',d*x,.339,0,.527,.72,.527,0x181a31);
      for(const y of [.69,3.06,3.58])b.add('cyl12',d*x,y,0,.50,.145,.50,oro);
    }
    b.add('box',d*2.54,1.78,0,1.4,3.5,.3,0xb12427);
    for(let j=0;j<7;j++)b.add('box',d*(1.88+j*.225),1.77,.153,.095,3.48,.151,0x831733);
    b.add('box',d*2.58,2.034,.241,.81,.81,.25,oro,0,0,PI/4);
    b.add('box',d*2.58,2.034,.383,.66,.66,.12,0x223c5e,0,0,PI/4);
    b.add('box',d*2.58,2.034,.452,.33,.33,.075,luz,0,0,PI/4);
    const p=B();
    p.add('box',0,1.72,0,1.781,3.44,.125,0xa41c31);
    for(let j=-3;j<=3;j++)p.add('box',j*.247,1.73,.064,.21,3.4,.07,0xc72229);
    for(const y of [.224,1.22,2.56,3.12])p.add('box',0,y,.123,1.79,.165,.11,0x652842);
    for(const h of lados)p.add('box',h*.819,1.72,.133,.089,3.41,.096,0x6e1926);
    p.add('box',-d*.59,1.633,.134,.388,.388,.104,oro,0,0,PI/4);
    p.add('tor',-d*.59,1.543,.285,.25,.25,.25,0xf6bf4a);
    const hoja=malla(base,p);hoja.position.set(d*.89,0,-.31);puertas.push(hoja);
    for(let j=0;j<6;j++){
      const l=B(),f=B(),g=grupo(base,d*1.64,1.35,-1.29-j*1.21);
      farol(l,f,0,0,0,0xffc154,.433);
      malla(g,l);malla(g,f,true);foco(g,0,0,0,1.52,0xff6734,.3);luceros.push(g);
    }
  }
  b.add('box',0,3.27,0,7.03,.162,.65,oro);
  b.add('box',0,3.56,0,7.21,.52,.755,rojo);
  for(let j=-11;j<=11;j++)b.add('box',j*.318,3.83,0,.19,.238,.96,j%2?0x1f7d75:0xffba3d);
  b.add('box',0,3.62,.497,1.08,1.08,.17,oro,0,0,PI/4);
  b.add('box',0,3.62,.61,.902,.902,.133,0x193361,0,0,PI/4);
  for(let j=0;j<5;j++)b.add('sph',.191*cos(tau*j/5),3.62+.191*sin(tau*j/5),.699,.241,.241,.065,oro);
  G.FZ_FX2.roof(b,0,3.98,0,8.06,2.33,1.45,{lift:.52,shachi:true,col:0x30345a,trim:0x3881ac});
  malla(base,b);
  foco(base,0,1.45,-4.55,6.07,0xff7847,.39);
  return (t,elegido)=>{
    const k=elegido?tramo(.619,.778,t):0;
    puertas.forEach((p,i)=>p.position.x=lados[i]*(.89+1.73*k));
    luceros.forEach((p,i)=>p.position.y=1.06+.097*sin(t*31+i*.3)+k*.49);
  };
}
// Tsukumogami. La sombrilla salta sobre su único geta, el farol enciende
// las mejillas y el rollo de tela se ondula con la brisa.
function tejido(a,cabeza){
  // La trama es continua. Una costura y dos bandas por lado comparten cada
  // fila de vértices con la siguiente. El rostro conserva su plano rígido.
  const {T}=a, franjas=[-.32,-.282,-.233,.233,.282,.32];
  const tonos=[0xfff7f1,0x2d99a5,0xfff7f1,0x2d99a5,0xfff7f1];
  const v=[],cl=[],fila=[],filas=18;
  const put=(i,j,col)=>{
    const y=1.894-i*1.556/filas;
    v.push(franjas[j],y,i<=6 ? .072:.072-(i-6)*.069);
    cl.push(col.r,col.g,col.b);
    fila.push(i);
  };
  for(let i=0;i<filas;i++)for(let j=0;j<tonos.length;j++){
    const c=new T.Color(tonos[j]);
    if(i===filas-2)c.set(0xffb434);
    put(i,j,c);put(i+1,j,c);put(i,j+1,c);
    put(i,j+1,c);put(i+1,j,c);put(i+1,j+1,c);
  }
  const geo=new T.BufferGeometry();
  const p=new T.Float32BufferAttribute(v,3);
  geo.setAttribute('position',p);
  geo.setAttribute('color',new T.Float32BufferAttribute(cl,3));
  geo.computeVertexNormals();
  poner(cabeza,new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})));
  const dx=new Float32Array(filas+1),dz=new Float32Array(filas+1);
  return (paso,d)=>{
    for(let i=7;i<=filas;i++){
      const l=(i-6)/(filas-6);
      dx[i]=d*.147*l*sin(.694*paso-i*.342);
      dz[i]=.193*l*cos(.715*paso-i*.325);
    }
    for(let j=0;j<fila.length;j++){
      if(fila[j]<=6)continue;
      p.setX(j,v[j*3]+dx[fila[j]]);
      p.setZ(j,v[j*3+2]+dz[fila[j]]);
    }
    p.needsUpdate=true;
  };
}
function visitante(a,tipo){
  const {escena,grupo,malla,foco,sombra}=a;
  const g=grupo(escena), cabeza=grupo(g), ojos=grupo(cabeza), pie=grupo(g);
  const b=B(), f=B(), o=B(),rojo=0xf32b46;
  let lengua,onda;
  if(tipo===0){
    // Kasa-obake.
    b.add('cone',0,1.391,0,1.479,.983,1.479,0xe92f48);
    b.add('sph',0,1.834,0,.185,.21,.185,oro);
    for(let i=0;i<10;i++){
      const x=.737*sin(i*tau/10),z=.737*cos(i*tau/10);
      b.seg([0,1.84,0],[x,.903,z],.016,.016,oro,'cyl6');
      b.add('sph',x,.887,z,.066,.081,.066,luz);
    }
    b.add('cyl12',0,.937,0,1.417,.107,1.417,0xffc354);
    o.add('sph',0,1.267,.505,.488,.526,.167,marfil,0,-.53);
    o.add('sph',0,1.267,.58,.341,.382,.153,tinta,0,-.53);
    o.add('sph',-.043,1.314,.655,.094,.105,.077,marfil);
    b.add('cyl',0,.647,0,.116,.551,.116,0xf3a153);
    b.add('sph',0,.922,.679,.289,.152,.115,tinta);
    lengua=grupo(cabeza,0,.92,.735);
    malla(lengua,B().add('sph',0,-.125,.045,.145,.325,.111,0xff6784,0,-.34));
    malla(pie,B().add('box',0,.112,0,.279,.141,.571,0x843732)
      .add('sph',0,.249,.014,.272,.196,.371,marfil)
      .add('box',0,.339,.099,.256,.071,.089,rojo)
      .add('cyl',0,.406,0,.132,.31,.132,luz));
  }else if(tipo===1){
    // Chōchin-obake.
    farol(b,f,0,.941,0,0xff7929,1.032);
    for(const d of lados){
      o.add('sph',d*.175,1.029,.461,.214,.249,.112,marfil);
      o.add('sph',d*.176,1.008,.526,.118,.168,.073,tinta);
      o.add('sph',d*.176-.018,1.042,.563,.047,.052,.03,marfil);
      b.add('sph',d*.298,.837,.437,.14,.079,.045,rojo);
    }
    b.add('sph',0,.818,.531,.265,.126,.04,tinta);
    b.add('sph',0,.787,.547,.116,.059,.041,0xff7499);
    malla(cabeza,f,true);
    foco(cabeza,0,.98,-.25,2.38,0xff6530,.51);
  }else{
    // Ittan-momen de seda con dos cintas de añil.
    onda=tejido(a,cabeza);
    for(const d of lados){
      o.add('sph',d*.097,1.497,.126,.081,.134,.053,tinta);
      o.add('sph',d*.097,1.526,.153,.028,.027,.021,marfil);
      b.add('sph',d*.114,1.387,.111,.11,.053,.023,0xff7281);
    }
    b.add('sph',0,1.371,.101,.09,.059,.036,tinta);
    b.add('box',0,1.758,.102,.18,.18,.031,oro,0,0,PI/4);
  }
  malla(cabeza,b);suavizar(malla(ojos,o));
  const alto=[1.267,1.023,1.493][tipo];
  const s=sombra(1.429,1.074);
  return (t,d,z,x,escala,dir,i)=>{
    const paso=47*t+i*2.371;
    const brinco=tipo===0?Math.abs(sin(paso))*.196:.169+.111*cos(paso*.41);
    g.position.set(x,.046+brinco,z);g.rotation.y=dir;
    g.rotation.z=.075*sin(paso*.53);
    g.scale.setScalar(escala);
    s.position.set(x,.016,z);s.scale.set(1.39*escala,.93*escala,1);
    pie.rotation.x=.19*cos(paso);
    cabeza.rotation.z=.069*sin(paso*.73);
    if(tipo===0){
      // El eje gira junto al geta, con el pivote en el punto de unión.
      cabeza.position.x=.42*sin(cabeza.rotation.z);
      pie.position.z=-.414*sin(pie.rotation.x);
    }
    if(tipo===1)cabeza.rotation.y=.158*sin(paso*.474);

    if(lengua)lengua.rotation.x=.3*sin(paso*.77);
    if(onda)onda(paso,d);
    ojos.scale.y=1-.91*Math.max(0,cos(t*34+i*1.37))**43;
    ojos.position.y=alto*(1-ojos.scale.y);
  };
}
function luzCamino(a){
  const {T,escena,grupo,malla,foco}=a;
  const tramos=[],g=grupo(escena);
  for(let j=0;j<14;j++){
    const b=B();
    for(const h of lados)b.add('box',h*.214,0,0,.584,.033,.091,0xffc947,h*-.56);
    const p=malla(escena,b,true);
    p.position.set(0,.038,-1.68-j*.676);
    tramos.push(p);
  }
  // Tres monedas con hueco cuadrado. Los aros y el relieve comparten malla.
  const monedas=[];
  for(let j=0;j<3;j++){
    const sello=B();
    for(let m=0;m<24;m++){
      const u=tau*m/24,x=sin(u),y=cos(u);
      sello.add('box',x*.62,y*.62,0,.27,.71,.126,0xf99313,0,0,-u);
      sello.add('box',x*.936,y*.936,.005,.263,.128,.19,m<7||m>19?0xffef8a:oro,0,0,-u);
    }
    for(const d of lados){
      sello.add('box',d*.3,0,.016,.103,.69,.197,luz);
      sello.add('box',0,d*.3,.016,.69,.103,.197,luz);
      sello.add('box',0,d*.634,.088,.13,.22,.072,luz,0,0,PI/4);
      sello.add('box',d*.634,0,.088,.13,.22,.072,luz,0,0,PI/4);
    }
    monedas.push(malla(g,sello,true));
  }
  foco(g,0,.7,0,3.1,0xffbb56,.47);
  return (t,camino,z)=>{
    tramos.forEach((v,i)=>{
      const k=camino?tramo(.605+i*.012,.688+i*.012,t):0;
      v.visible=k>0&&z>v.position.z;
      v.scale.setScalar(1.52*k*(1+.18*cos(t*54-i*.766)));
    });
    const k=camino?0:tramo(.62,.79,t);
    g.visible=k>0;
    g.position.set(0,.2,z-.18);
    monedas.forEach((m,j)=>{
      const u=tramo(.627+.04*j,.888+.04*j,t);
      m.position.set((j-1)*.86*(1-.36*u),u*(j===1?2.25:1.85)+.61*sin(PI*u),.11);
      m.scale.setScalar(.286*u);m.rotation.y=tau*u;m.rotation.z=.24*(1-j);
    });
  };
}
function relatoNara(a){
  const {escena,malla}=a,arbol=cedro(a);
  claro(a);
  const ciervo=venado(a),sello=pergamino(a);
  // Huellas pares del guía. La luz desaparece antes de llegar al altar.
  const huellas=[];
  for(let i=0;i<14;i++){
    const par=B(),v=i/14;
    for(const d of lados)par.add('ico',d*.044,0,0,.084,.024,.149,luz,d*.21);
    const pezuña=malla(escena,par,true);
    pezuña.position.set(1.018+.24*sin(v*PI)+lados[i%2]*.164,.024,6.75-8.69*v);
    huellas.push(pezuña);
  }
  const galleta=malla(escena,B().add('cyl12',0,0,0,.306,.081,.306,0xf3a84b)
    .add('cyl12',0,.044,0,.245,.011,.245,0xffd88a));
  return (t,choice,cam,actor,reloj)=>{
    const entrega=choice===0, andar=tramo(.182,.536,t), avance=tramo(.172,.454,t), entrada=tramo(0,.17,t);
    const final=tramo(.644,.911,t), giro=tramo(.41,.574,t), enfasis=tramo(.722,.842,t);
    const sube=sin(PI*andar), curva=sin(PI*entrada);
    actor.position.set(-.91+.21*andar+.236*sin(PI*andar*2),0,8.021-8.862*andar);
    actor.rotation.y=2.26+.74*entrada-giro*1.157-final*1.459;
    const saludo=entrega?tramo(.673,.731,t)-tramo(.745,.812,t):tramo(.662,.771,t)-tramo(.793,.887,t);
    arbol(reloj);
    const hocico=ciervo(reloj,avance,saludo);
    huellas.forEach((o,i)=>{
      const k=avance-i/14;
      o.visible=k>.049&&k<.54&&t<.542;
      if(o.visible)o.scale.setScalar(1.62*(1-tramo(.354,.54,k))*(1-tramo(.458,.54,t)));
    });
    const k=tramo(.623,.721,t);
    galleta.visible=entrega&&k>0&&k<1;
    galleta.position.set(-.31,.86,-.777).lerp(hocico,k);
    galleta.position.y+=.195*sin(k*PI);
    galleta.position.x-=.22*sin(k*PI);
    galleta.scale.setScalar(1-tramo(.78,1,k));
    galleta.rotation.x=.63+tau*k;
    sello.visible=entrega&&t>.736;
    sello.position.set(-.18,1.17+.952*enfasis+.06*sin(47*t),-.614+.297*enfasis);
    sello.rotation.y=tau*tramo(.741,.845,t)+.096*sin(28*t);
    sello.scale.setScalar(.77*tramo(.737,.867,t));
    const foco=tramo(.467,.58,t)-tramo(.613,.781,t);
    a.toma(cam,.792-.97*entrada+1.223*sube-.46*final,1.69+.88*sube+.31*andar-.281*final,
      12.75-.37*entrada+2.45*sube-6.912*andar-.763*final,
      -.061+.07*entrada,1.197+1.31*sube-.69*foco+.174*final,7.316-8.511*andar,42+7*sube+1.89*curva);
    return {walk:andar>0&&andar<1,gaze:andar>0&&andar<1 ? .29 : .07};
  };
}
// Diez objetos animados y noventa hitodama completan el desfile. Las
// pequeñas llamas recorren la calle en dos espirales con una sola instancia.
function cortejo(a){
  const {T,escena,r}=a, llama=B();
  const gota=new T.SphereGeometry(.5,7,4).toNonIndexed();
  llama.add(gota,0,0,0,.99,1.02,.88,0x79e7fd);
  llama.add(gota,0,.29,0,.78,.784,.701,0x79e7fd);
  llama.add('cone',.107,.703,0,.648,.581,.6,0x79e7fd,0,0,-.302);
  llama.add(gota,0,-.038,.229,.822,.746,.543,0xe3ffff);
  for(const d of lados)llama.add('ico',d*.163,-.067,.49,.139,.247,.132,tinta);
  const fuegos=poner(escena,new T.InstancedMesh(llama.geometry(),new T.MeshBasicMaterial({
    vertexColors:true, toneMapped:false
  }),90));
  const temp=new T.Object3D();
  const ritmos=Array.from({length:fuegos.count},(_,i)=>({
    d:lados[i%2],v:.34+.617*r(),ancho:2.24+1.343*r(),fase:tau*r(),k:r()*.105+.098
  }));
  fuegos.frustumCulled=false;
  return (t,tiempo,via)=>{
    const abre=via?tramo(.63,.874,t):0;
    const altura=tramo(.421,.592,t);
    for(let i=0;i<fuegos.count;i++){
      const {d,v,ancho,fase,k}=ritmos[i];
      const ciclo=tiempo*v, z=11.08-14.82*((i/90+ciclo+.21)%1);
      const phi=fase+ciclo*17;
      const xa=(ancho+.47*sin(phi))*(1-.73*abre), recorrido=mezclar(z,z-9.24,abre);
      const y=2.757+.345*cos(phi)+.253*sin(z*2.5+fase)+altura*.223-abre*.87;
      temp.position.set(d*xa,y,recorrido);
      temp.rotation.set(.086*sin(phi),-d*.451*sin(phi),.275*cos(phi));
      const escala=k*tramo(-3.734,-2.38,z)*(1-tramo(8.48,11.07,z));
      temp.scale.setScalar(escala*(1-.22*abre));
      temp.updateMatrix();fuegos.setMatrixAt(i,temp.matrix);
    }
    fuegos.instanceMatrix.needsUpdate=true;
  };
}
function relatoKioto(a){
  const {escena,malla,foco,r}=a;
  calle(a);
  const umbral=portal(a), rastro=luzCamino(a), llamas=cortejo(a);
  const b=B(),traza=B();
  const lejano=B(), brillo=B();
  // Los abanicos de colinas dejan ver la pagoda al despejar el último arco.
  for(let j=0;j<24;j++){
    const x=25*r()-12.5,z=-15.84-7*r();
    lejano.add('ico',x,-.87,z,4.5+r()*5,5.86+r()*1.7,4.64,
      [0x224078,0x432574,0x4a2662][j%3],j);
    for(let m=0;m<5;m++)brillo.add('ico',x+.61*r(),r()*.82+.32,z+2.36,.21,.072,.07,0xffbb56);
  }
  for(const d of lados){
    for(let i=0;i<22;i++){
      const x=d*(2.87+r()*1.98),z=-6.68-r()*8;
      b.add('ico',x,.16,z,1.53,.914,1.31,i%2?0x294467:0x263161);
      for(let j=0;j<4;j++)b.add('ico',x+r()-.34,.524+r()*.41,z,.99+r()*.58,.542+r()*.44,1.42,
        [0x8f2860,0xbd3976,0xab4f9a,0xe95380][j],j);
    }
    for(let j=0;j<6;j++){
      const x=d*(2.41+.6*r()),z=-6.92-j*1.72;
      b.seg([x,.18,z],[x+d*.422,2.72,z],.158,.11,0x562f47);
      for(let k=0;k<21;k++)b.add('ico',x+d*.7+2*r()-1,2.92+r()*1.56,z+r()*1.5-.75,
        1.478,1.062,1.398,[0xf08abe,0x9a3d88,0xce5489,0xf65872][k%4],r()*PI);
    }
    for(let i=0;i<6;i++){
      b.add('cyl6',d*1.67,.51,-5.94-1.21*i,.082,1.047,.082,0x721636);
      b.add('box',d*1.72,.214,-5.94-1.21*i,.206,.148,1.21,0xf4382c);
    }
  }
  for(let i=0;i<94;i++)traza.add('ico',r()*25-12,r()*12+2.32,-18,.053,.04,.05,i%2?0xfaeeb9:0x9fa7ff);
  // Pagoda en miniatura bajo la luna, al fondo del pasadizo.
  for(let j=0;j<4;j++){
    const x=-.732,y=j*.664,z=-15.02,w=3.402-.407*j;
    b.add('box',x,y+.27,z,w*.53,.476,1.18,0xd1222c);
    for(let k=-1;k<=1;k++)brillo.add('box',x+k*w*.161,y+.282,z+.605,w*.119,.22,.033,0xffc545);
    G.FZ_FX2.roof(b,x,y+.498,z,w,w*.851,.754,{col:0x1c254d,trim:0xe35434,t1:j===3?1:.58,lift:.197});
  }
  b.add('cyl6',-.732,3.742,-15.02,.045,1.681,.045,oro);
  for(let i=0;i<8;i++) b.add('sph',-.732,3.314+i*.098,-15.02,.175-.009*i,.076,.182,oro);
  malla(escena,b);malla(escena,lejano);malla(escena,brillo,true);
  const cielo=malla(escena,traza,true);
  cielo.material=cielo.material.clone();cielo.material.fog=false;
  const luna=B().add('sph',0,0,0,3.86,3.86,1.02,0xfff1ab);
  const claro=malla(escena,luna,true);
  claro.material=cielo.material;
  claro.position.set(2.369,5.72,-19.49);
  foco(escena,2.369,5.72,-19.16,10,0xff9458,.41);
  // Dos koi de luz nadan sobre los adoquines. Toda la estela queda
  // agrupada con el pez, sin partículas nuevas ni luces por fotograma.
  const koi=lados.map(d=>{
    const v=B(),escamas=d>0?0xff7334:0x34c3db;
    v.add('sph',0,0,0,.36,.044,.82,marfil);
    v.add('sph',.012,.012,-.211,.272,.05,.216,escamas);
    v.add('sph',-.043,.012,.091,.211,.048,.209,escamas);
    for(const h of lados){
      v.add('sph',h*.112,.023,-.25,.053,.016,.064,tinta);
      v.add('sph',h*.193,0,.025,.131,.032,.277,escamas,h*.61);
      v.add('sph',h*.08,0,.441,.116,.029,.304,escamas,h*.64);
      for(let j=0;j<6;j++)v.add('sph',h*(.14+.095*sin(j)),0,.69+j*.127,.047-.005*j,.016,.065,oro);
    }
    return malla(escena,v,true);
  });
  const hilo=B(),cuerdas=B();
  for(const d of lados){
    for(let j=0;j<12;j++){
      const z=6.98-j*.948,x=1.332*d;
      for(let h=0;h<3;h++){
        hilo.add('box',x+d*.21*sin(j*4+h*3),.029,z-.18*h,.233+.12*cos(h+j),.016,.044,h===1?0xffdc96:0xe26655);
      }
    }
    let ini=[0,3.14,-3.44];
    for(let j=1;j<=6;j++){
      const x=d*.465*j, y=3.14+j*j*.018;
      cuerdas.seg(ini,[x,y,-3.44],.023,.023,0x532637);ini=[x,y,-3.44];
      cuerdas.add('cyl6',x,y-.17,-3.44,.015,.34,.015,oro);
      for(let m=0;m<5;m++){
        const u=tau*m/5;
        hilo.add('sph',x+.084*sin(u),y-.32+.084*cos(u),-3.44,.12,.124,.052,j%2?0xff92a6:marfil);
      }
      hilo.add('sph',x,y-.32,-3.398,.102,.106,.052,0xffbd42);
      hilo.add('cone',x,y-.56,-3.44,.096,.27,.084,j%2?0x51e5c7:0xff6843);
    }
  }
  malla(escena,hilo,true);malla(escena,cuerdas);
  const personajes=Array.from({length:10},(_,i)=>visitante(a,(i*2+1)%3));
  return (t,choice,cam,actor,reloj)=>{
    const p=tramo(.04,.52,t),k=tramo(.68,.995,t),baja=sin(PI*p),pronto=tramo(.42,.54,t);
    const via=choice===0, salida=via?k:0, premio=via?0:k;
    const z=7.861-8.677*p-7.1*salida;
    koi.forEach((pez,j)=>{
      const d=lados[j],u=reloj*3.1+j*PI;
      pez.position.set(d*(.926+.192*sin(u)),.065,z-.52+.53*cos(u*.64));
      pez.rotation.y=d*.38*cos(u);
      pez.scale.setScalar(1-.98*premio);
    });
    actor.position.set(.276*sin(tau*p),0,z);
    actor.rotation.y=2.45+.69*p-(.46*pronto*(1-k))-(PI-.19)*premio;
    umbral(t,via);rastro(t,via,z);llamas(t,reloj,via);
    const vertical=1-tramo(.48,1.26,cam.aspect);
    personajes.forEach((m,i)=>{
      const d=i%2?1:-1,j=Math.floor(i/2);
      const zz=5.85-2.19*j+.42*sin(reloj*4+j)+1.39*p+1.61*k;
      const xx=d*(2.243+.19*cos(reloj*7.12+i)+.37*k-.604*vertical);
      m(reloj,d,zz,xx,.926+j*.014,-d*(.467+.184*cos(21*reloj+i)),i);
    });
    const fijo=tramo(.424,.591,t)-tramo(.627,.793,t);
    a.toma(cam,-1.52+1.48*p+1.056*baja-.41*premio,
      1.61+1.145*p+.507*baja-1.014*salida-1.144*premio,11.954-5.28*p-9.469*salida-2.77*premio,
      .42*(1-p),1.192+.602*baja-.951*fijo+.125*salida-.343*premio,6.6-8.56*p-7.776*salida,
      46+3*baja-5*premio);
    return {walk:p>0&&p<1||salida>0&&salida<1,gaze:.48*sin(18*reloj)*(1-k)};
  };
}
// Una única pasada de geometría opaca y luces fijas. Los reflejos de suelo,
// la textura del sello y los halos pertenecen a la escena que libera el viaje.
G.FZ_PROCESION=(id,T,escena)=>{
  const nara=id==='nara', r=semillas();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
  const vivo=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const malla=(g,b,brilla=false)=>poner(g,b.mesh({mat:brilla?vivo:mat,cast:false}));
  const grupo=(g,...pos)=>poner(g,new T.Group(),...pos);
  const luzPapel=tela(T,128,128,c=>{
    difuso(c,64,64,63,63,'#ffffffba','#ffffff00');
    difuso(c,64,64,28,28,'#ffffffff','#ffffff00');
  });
  function foco(g,x,y,z,tam,color,opacity){
    const m=new T.SpriteMaterial({map:luzPapel,transparent:true,depthWrite:false,opacity,
      blending:T.AdditiveBlending,color,toneMapped:false,fog:false});
    return poner(g,new T.Sprite(m),x,y,z,tam);
  }
  const ms=new T.MeshBasicMaterial({color:0x130825,map:luzPapel,opacity:.73,transparent:true,depthWrite:false});
  const plano=new T.PlaneGeometry(1,1);
  function sombra(w,h){
    const s=poner(escena,new T.Mesh(plano,ms));
    s.rotation.x=-PI/2;s.scale.set(w,h,1);
    return s;
  }
  const suelo=poner(escena,new T.Mesh(new T.PlaneGeometry(32,32),new T.MeshStandardMaterial({
    map:camino(T,nara,r),roughness:.93
  })));
  suelo.rotation.x=-PI/2;
  const fondo=nara?0x87e5cb:0x393b8b;
  escena.background=new T.Color(fondo);
  escena.fog=new T.Fog(fondo,7,nara?23:26);
  const ambiente=new T.HemisphereLight(nara?0xffffee:0xede3ff,nara?0xffd2bb:0xf6809c,nara?1.62:1.35);
  escena.add(ambiente);
  poner(escena,new T.DirectionalLight(nara?0xffedbd:0xffdeb6,nara?2.07:1.73),-5,8,6);
  poner(escena,new T.DirectionalLight(nara?0xfff8bd:0x58bcff,nara?1.98:2.36),2,4,-6);
  const faro=poner(escena,new T.PointLight(nara?0xffc445:0xff8034,4.3,6,1),0,1.951,-2.91);
  function toma(cam,x,y,z,tx,ty,tz,angulo){
    const vertical=1-tramo(.48,1.26,cam.aspect);
    cam.fov=angulo+27*vertical;
    cam.updateProjectionMatrix();
    cam.position.set(x,y,z+.61*vertical);cam.lookAt(tx,ty,tz);cam.updateMatrixWorld();
  }
  const a={T,r,grupo,escena,malla,foco,sombra,toma};
  const relato=nara?relatoNara(a):relatoKioto(a), s=sombra(1.93,1.117);
  const polen=new T.BufferGeometry(), motas=Array.from({length:148},()=>[r()*10-5,r()*6,r()*17-6,r()]);
  const pos=new T.Float32BufferAttribute(new Float32Array(motas.length*3),3);
  polen.setAttribute('position',pos);
  const polvo=poner(escena,new T.Points(polen,new T.PointsMaterial({
    color:nara?0xffea6a:0xff94ce,size:.121,map:luzPapel,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,toneMapped:false
  })));
  polvo.frustumCulled=false;
  let segundos=0, ultimoCam,ultimoActor;
  function animar(t,choice,cam,actor){
    // El reloj de ambiente sigue al ciervo y al desfile durante la decisión.
    // El de la ruta y la cámara se queda en el punto exacto de la ventana.
    const reloj=t+segundos/10.8;
    const estado=relato(t,choice,cam,actor,reloj);
    s.position.set(actor.position.x,.021,actor.position.z);
    faro.intensity=4.21+.29*cos(39*reloj)+5*tramo(.612,.846,t);
    for(let i=0;i<motas.length;i++){
      const [x,y,z,f]=motas[i];
      pos.setXYZ(i,x+.52*sin(reloj*7+i),(y+reloj*(2.2+f))%6,z+.38*cos(reloj*11+i));
    }
    pos.needsUpdate=true;
    return estado;
  }
  return {
    frame(t,choice,cam,actor){
      if(t<.6)segundos=0;
      ultimoCam=cam;ultimoActor=actor;
      return animar(t,choice,cam,actor);
    },
    espera(s){
      if(!ultimoCam||!ultimoActor)return;
      segundos=s;
      animar(.6,null,ultimoCam,ultimoActor);
    },
    // El dueño del viaje libera la escena completa en su finally.
    dispose(){ultimoCam=null;ultimoActor=null;}
  };
};
})();
