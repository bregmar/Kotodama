// Actor del Gran Teatro. El rostro pintado se curva con la cabeza y las
// mangas giran en los hombros. No necesita GLB ni un segundo reloj de dibujo.
(function(G){
'use strict';
const PI=Math.PI,sen=Math.sin;
function textura(T,w,h,pinta){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  pinta(c.getContext('2d'));
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace||'srgb';return m;
}
function rostro(c,gesto){
  c.fillStyle='#fff4df';c.fillRect(0,0,384,320);
  c.translate(192,170);
  const feliz=gesto==='bien',pena=gesto==='pena';
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    function trazo(color,x,y,...p){
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<p.length;j+=4)c.quadraticCurveTo(...p.slice(j,j+4));
      c.fillStyle=color;c.fill();
    }
    const rojo='#cc1b30',tinta='#21162e';
    trazo(rojo,18,17,26,-70,89,-117,49,-64,55,-25,108,-45,156,-117,145,-27,100,0,50,-5,18,17);
    trazo(rojo,41,33,117,21,165,-32,143,44,92,45,63,46,41,33);
    trazo(rojo,70,54,123,53,161,17,129,82,70,54);
    trazo(tinta,24,pena?-56:-19,45,pena?-38:-52,125,pena?-23:-55,54,pena?-23:-26,24,pena?-37:-11);
    if(gesto==='cierre'||feliz){
      c.translate(67,8);c.scale(1,feliz?-1:1);
      trazo(tinta,-33,-5,0,13,36,-10,4,31,-33,-5);
    }else{
      const oval=(x,y,a,b,col)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=col;c.fill()};
      trazo(tinta,47,-10,95,-28,117,-40,104,-9,77,4,57,6,47,-10);
      oval(65,5,31,32,tinta);oval(65,15,23,19,'#965239');oval(65,2,22,22,'#1d1330');
      oval(65-9*s,-7,9,9,'#ffffff');oval(65+11*s,17,4,4,'#ffe9b4');
      if(pena)oval(80,37,7,10,'#7ad9ed');
    }
    c.restore();
  }
  c.lineCap='round';c.lineWidth=7;c.strokeStyle='#532134';c.beginPath();
  c.moveTo(-19,61);c.quadraticCurveTo(0,pena?44:feliz?95:76,19,61);c.stroke();
  c.fillStyle='#c6243b';c.fillRect(-4,29,8,5);
}
function brocado(c){
  c.fillStyle='#382045';c.fillRect(0,0,384,192);
  for(let i=0;i<18;i++){
    const x=(i%6)*64+32,y=Math.floor(i/6)*64+32;
    c.save();c.translate(x,y);c.rotate(.42*i);
    for(let k=0;k<5;k++){
      c.rotate(PI*2/5);c.fillStyle=i%2?'#ae2440':'#e59642';c.beginPath();
      c.moveTo(0,0);c.quadraticCurveTo(-15,12,0,26);c.quadraticCurveTo(15,12,0,0);c.fill();
    }
    c.fillStyle='#ffdc76';c.fillRect(-4,-4,8,8);c.restore();
  }
  for(const y of [12,168]){c.fillStyle='#ffca57';c.fillRect(0,y,384,9)}
}
// Mechones con una sección elíptica que se afina y se curva al final.
// Toda la melena se dibuja como una sola malla.
function melena(T){
  const xyz=[],ind=[],color=[];
  for(let j=0;j<17;j++){
    const a=(j-8)*.266,l=.35+.11*Math.cos(a*2)+.05*Math.cos(j*PI);
    for(let v=0;v<=7;v++){
      const t=v/7,r=.35+l*t,w=.158*Math.pow(sen((.15+.849*t)*PI),.68);
      for(let u=0;u<10;u++){
        const k=xyz.length/3,b=2*PI*u/10;
        const x=w*Math.cos(b)+.123*t*t*(j%2?1:-1);
        xyz.push(Math.cos(a)*x+sen(a)*r,Math.cos(a)*r-sen(a)*x,-.026+.17*t+1.45*w*sen(b));
        const f=.54+.44*t+.04*sen(b);color.push(f,f*.94,.65+.25*t);
        if(v){const d=u===9?-9:1;ind.push(k-10,k-10+d,k,k,k-10+d,k+d)}
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(ind);g.computeVertexNormals();return g;
}
function actor(h=2){
  const T=THREE,g=new T.Group(),base=new T.Group();g.add(base);base.scale.setScalar(h/2.21);
  function nodo(p,x,y,z){const a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
  const material=(color,map=null)=>new T.MeshStandardMaterial({color,map,roughness:.76});
  const oro=material(0xffbb3f),rojo=material(0xe32938),oscuro=material(0x231631),blanco=material(0xfff1d6);
  const tela=material(0xffffff,textura(T,384,192,brocado));
  function malla(p,geo,mat,x,y,z){
    const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;
  }
  const esfera=new T.SphereGeometry(1,24,16);
  function oval(p,m,x,y,z,w,a,d){
    const o=malla(p,esfera,m,x,y,z);o.scale.set(w,a,d);return o;
  }
  const tronco=nodo(base,0,.39,0),cabeza=nodo(tronco,0,.99,0);
  const traje=malla(tronco,new T.CylinderGeometry(.234,.365,.56,20),tela,0,.185,0);
  traje.scale.z=.88;
  const obi=malla(tronco,new T.CylinderGeometry(.32,.334,.128,24),oro,0,.166,0);obi.scale.z=.93;
  oval(tronco,rojo,0,.17,.303,.096,.079,.054);
  oval(tronco,oro,0,.17,.353,.045,.045,.02);
  const mel=malla(cabeza,melena(T),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0);
  oval(cabeza,blanco,0,0,0,.593,.559,.495);
  const caras={};
  for(const t of ['normal','bien','pena','cierre'])caras[t]=textura(T,384,320,c=>rostro(c,t));
  const cara=malla(cabeza,new T.SphereGeometry(1,36,28,.39,PI-.78,.46,PI-.92),material(0xffffff,caras.normal),0,0,0);
  cara.scale.set(.601,.567,.505);
  // El labio sigue la curvatura de la máscara bajo la línea del maquillaje.
  const labios=nodo(cabeza,0,-.251,.456);
  labios.rotation.x=.447;
  const interior=oval(labios,material(0x491427),0,-.01,0,.075,.047,.009);
  const lengua=oval(labios,material(0xe96769),0,-.025,.006,.045,.018,.006);
  const diccion={};let apertura=0;
  const pierna=[],brazo=[];
  for(const s of [-1,1]){
    const b=nodo(tronco,.26*s,.39,0);brazo.push(b);
    const manga=malla(b,new T.CylinderGeometry(.12,.177,.34,16),rojo,0,-.12,0);
    malla(b,new T.CylinderGeometry(.174,.18,.053,16),oro,0,-.274,0);
    oval(b,blanco,0,-.343,.025,.117,.122,.108).name=s<0?'RightHand':'LeftHand';
    oval(b,blanco,-s*.089,-.33,.08,.052,.066,.052);
    const p=nodo(base,.168*s,.32,0);pierna.push(p);
    oval(p,oscuro,0,-.079,0,.146,.196,.144);
    oval(p,blanco,0,-.211,.048,.148,.081,.201);
    oval(p,rojo,0,-.236,.05,.152,.036,.207);
    oval(p,oscuro,0,-.268,.046,.155,.045,.21);
    const borde=malla(tronco,new T.BoxGeometry(.068,.34,.03),oro,.09*s,.349,.236);borde.rotation.z=-s*.64;
    oval(cabeza,rojo,.458*s,.306,.195,.105,.07,.094);
  }
  const fan=nodo(brazo[1],0,-.374,.036);
  const papel=malla(fan,new T.RingGeometry(.122,.406,24,1,-2.72,2.3),
    new T.MeshStandardMaterial({color:0xffbf42,side:T.DoubleSide}),0,0,0);
  for(let k=-3;k<=3;k++){
    const varilla=nodo(fan,0,0,0);varilla.rotation.z=.38*k;
    malla(varilla,new T.BoxGeometry(.012,.389,.018),rojo,0,-.191,.009);
  }
  let accion='idle',tiempo=0,fase=0,dura=0,vel=0,gana=0,pierde=0,x=0,z=0;
  function aplicar(t,p,v,a,tr){
    const k=sen(p)*v,b=sen(t*3.4);
    tronco.position.y=.394+.05*Math.abs(k)+.012*b+.06*a-.062*tr;
    tronco.rotation.z=.047*k-.092*a+.05*tr;tronco.rotation.x=.1*v+.135*tr;
    cabeza.rotation.set(.036*b+.17*tr-.094*a,-.114*k+.077*sen(t*1.74),.068*k-.103*a+.038*b);
    mel.rotation.z=-.036*k-.018*b;
    cara.material.map=caras[a>.59?'bien':tr>.42?'pena':t%3.31>3.19?'cierre':'normal'];
    for(let i=0;i<2;i++){
      const s=i*2-1,q=s*k;
      pierna[i].rotation.x=q*.57;pierna[i].position.y=.32+.089*Math.max(0,-q);
      brazo[i].rotation.set(-.16-.61*q-.34*a,.08*s,s*(.51+.044*b+(i?1.75:.69)*a-.28*tr));
    }
    fan.visible=a>.14;fan.scale.setScalar(a);
  }
  const d=g.userData;
  // Con el abanico plegado golpea con la otra manga. Mismo reloj
  // que el dado aunque el intérprete no use clips esqueléticos.
  let golpe=null;
  d.golpe=t=>{golpe=t==null?.9:t;return true;};
  d.pj='kabukimaru';d.h=h;d.w=.76*h;
  d.act=(n,secs)=>{accion=n;dura=secs||1.27};
  d.pose=(n,u)=>{const w=/walk|run|move/.test(n);aplicar(u,2*PI*u,+w,/cheer|win/.test(n)?Math.min(1,u*2):0,/sad|lose/.test(n)?1:0);return 1};
  d.anim=()=>[accion,1];d.expresionMini=d.act;
  d.mood=(n,secs)=>{K.VOZ?.mood?.(d.pj,n,g);d.act(n,secs)};
  labios.visible=false;
  d.tick=dt=>{
    dt=Math.max(0,Math.min(.075,dt));tiempo+=dt;
    if((dura-=dt)<=0)accion='idle';
    const paso=Math.hypot(g.position.x-x,g.position.z-z);x=g.position.x;z=g.position.z;
    const f=1-Math.exp(-11*dt);
    vel+=((/walk|run|move/.test(accion)||paso>.002&&paso<2?1:0)-vel)*f;
    gana+=((/win|cheer|happy|celebr|jump/.test(accion)?1:0)-gana)*f;
    pierde+=((/sad|lose|fall|hurt|fail|hit/.test(accion)?1:0)-pierde)*f;
    const nivel=K.VOZ?.mouth?.(d.pj,diccion)??0;
    apertura+=(nivel*(1-.56*(diccion.aire||0))-apertura)*(1-Math.exp(-44*dt));
    labios.visible=apertura>.038;
    if(labios.visible){
      labios.scale.set(1-.43*(diccion.redondeo||0),.19+.91*apertura,1);
      lengua.visible=apertura>.24;
      interior.position.y=-.01-.006*apertura;
    }
    fase+=dt*(7+vel*4);aplicar(tiempo,fase,vel,gana,pierde);
    if(golpe!==null){
      const t=golpe,curva=(l,r)=>{const x=Math.min(1,Math.max(0,(t-l)/(r-l)));return x*x*(3-2*x);};
      const flex=curva(0,.28)-curva(.3,.51),toque=curva(.27,.55)-curva(.61,.96);
      const cae=curva(.81,.95)-curva(.97,1.2);
      tronco.rotation.z+=.12*flex-.068*toque;
      tronco.rotation.x+=.11*flex+.082*cae;
      cabeza.rotation.z-=.06*flex;
      brazo[0].rotation.z-=.45*flex+2.05*toque;
      brazo[0].rotation.x-=.52*flex;
      if(t>=.9)golpe=t+dt<1.2?t+dt:null;
    }
    d.apoyoTV=sen(fase)*vel;
    const vida=G.FZ_LATIDOS?.cuadro(g,dt,vel<.15&&gana<.1&&pierde<.1,vel>.2,vel,0,0,d.compasDado||d.hold);
    if(vida){
      cabeza.rotation.y+=vida.giro;
      cabeza.rotation.x-=vida.alto;
      cabeza.rotation.z+=vida.ladea;
      if(vida.cerrar>.63)cara.material.map=caras.cierre;
      brazo[0].rotation.x-=vida.codo;
      brazo[1].rotation.z-=vida.palma;
      tronco.rotation.x+=vida.pecho-.09*vel;
      tronco.rotation.z+=vida.banco;
      tronco.rotation.y=.43*vida.cadera;
      mel.rotation.z+=vida.cola*.14+.055*vida.onda;
      fan.rotation.y=.31*vida.muelle+.42*vida.saludo;
      fan.rotation.x=-.15*vida.onda;
    }
    const eco=G.FZ_CRONICA_TV?.accion(g,dt,true);
    cabeza.rotation.y+=(eco?.giro||0)+(d.dadoTV||0);
    cabeza.rotation.x-=eco?.alto||0;
    cabeza.rotation.z+=eco?.inclina||0;
    mel.rotation.z+=(eco?.cola||0)*.28;
    tronco.rotation.x+=eco?.pecho||0;
  };
  aplicar(0,0,0,0,0);g.reloj=traje;return g;
}
G.FZ_KABUKI={actor};
if(G.FZ_DESPLAZA)G.FZ_DESPLAZA.perfiles.kabukimaru=['paso',0x461748,0xcf2040,0xffbc56,1];
})(K.games);
