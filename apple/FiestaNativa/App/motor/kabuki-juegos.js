// Tres números del Gran Teatro. La simulación no depende de Three ni del tamaño del modelo.
(function(G){
'use strict';
const L=(es,en)=>window.KFJ?.en?en:es,PI=Math.PI,lim=x=>Math.min(1,Math.max(0,x));
function iniciar(tipo,n,cpu,azar=Math.random){
  const actores=Array.from({length:n},(_,i)=>{
    const ang=2*PI*(i+.5)/n, x=Math.sin(ang)*2,z=Math.cos(ang)*2;
    return {i,x,z,vx:0,vz:0,dx:0,dz:0,ang:ang+PI,pts:0,fuera:false,aire:0,recarga:0,
      trazo:[],fase:azar()*2*PI,lado:0,espera:azar()*.8,caida:0};
  });
  const a={actores,t:0,reloj:0,paso:0,fin:false,r:4.42};
  function empezar(){
    a.t=0;a.pausa=false;a.paso++;
    a.sol=azar()<.5?-1:1;
    a.plazo=tipo===0?4.6:Math.max(.82,2.14-a.paso*.16);
    for(const p of actores){
      p.lado=0;p.elegido=0;p.golpe=false;
      const nivel=cpu(p.i);
      p.reaccion=.24+azar()*.49;
      p.decision=azar()<.08+.026*a.paso+.055*(3-nivel)?-a.sol:a.sol;
      p.error=(azar()*2-1)*(.72-.14*nivel);
    }
  }
  empezar();
  a.desvio=p=>Math.sin(p.fase+a.t*(2.2+.58*a.paso));
  a.pulsar=i=>{
    const p=actores[i];if(!p||p.fuera||a.fin||a.pausa)return;
    if(tipo===0&&p.trazo.length<a.paso){
      const d=a.desvio(p);p.trazo.push(d);p.pts+=Math.round(100*lim(1-Math.abs(d)));
      p.golpe=true;
    }
    if(tipo===2&&!p.recarga){
      p.recarga=.84;p.aire=.42;p.dir=p.ang;p.golpe=true;
      p.bx=p.x;p.bz=p.z;p.impactos=0;
    }
  };
  a.mover=(i,x,z)=>{
    const p=actores[i];if(!p||p.fuera||a.fin)return;
    p.dx=x;p.dz=z;
    if(tipo===1&&!a.pausa&&Math.abs(x)>.38)p.lado=Math.sign(x);
    if(tipo===2&&Math.hypot(x,z)>.17)p.ang=Math.atan2(x,z);
  };
  function viento(dt){
    a.r=4.42-2.92*lim((a.t-8)/19);
    for(const p of actores)if(!p.fuera){
      p.recarga=Math.max(0,p.recarga-dt);
      if(cpu(p.i)){
        if((p.espera-=dt)<=0){
          p.espera=.13+.17*azar();
          let d=Infinity,dx=-p.x,dz=-p.z;
          for(const q of actores)if(q!==p&&!q.fuera){
            const l=Math.hypot(q.x-p.x,q.z-p.z);
            if(l<d){dx=q.x-p.x;dz=q.z-p.z;d=l}
          }
          const borde=Math.hypot(p.x,p.z)>a.r*.72;
          const ang=Math.atan2(borde?-p.x:dx,borde?-p.z:dz)+(azar()-.5)*(.94-.14*cpu(p.i));
          a.mover(p.i,Math.sin(ang),Math.cos(ang));
          if(d<3.7&&azar()<.49+.1*cpu(p.i))a.pulsar(p.i);
        }
      }
      p.aire=Math.max(0,p.aire-dt);
    }
    // Se resuelven los dos conos a la vez. Dos corrientes enfrentadas se neutralizan.
    for(const p of actores)if(p.aire>0&&!p.fuera){
      const alcance=.5+3.6*(1-p.aire/.42);
      for(const q of actores)if(q!==p&&!q.fuera&&!(p.impactos&(1<<q.i))){
        const x=q.x-p.bx,z=q.z-p.bz,d=Math.hypot(x,z);
        if(d>alcance||x*Math.sin(p.dir)+z*Math.cos(p.dir)<.73*d)continue;
        p.impactos|=1<<q.i;
        if(q.aire>0&&Math.cos(p.dir-q.dir)<-.76){q.impactos|=1<<p.i;continue}
        const f=12.5-d*1.24;
        q.vx+=Math.sin(p.dir)*f;q.vz+=Math.cos(p.dir)*f;
      }
    }
    for(const p of actores)if(!p.fuera){
      for(const q of actores)if(q.i>p.i&&!q.fuera){
        const x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,z);
        if(d<1.16){
          const k=(1.16-d)*.5/(d||1);
          p.x-=x*k;p.z-=z*k;q.x+=x*k;q.z+=z*k;
        }
      }
      const k=dt*2.54/Math.max(1,Math.hypot(p.dx,p.dz));
      p.x+=p.dx*k+p.vx*dt;p.z+=p.dz*k+p.vz*dt;
      p.vx*=Math.exp(-4*dt);p.vz*=Math.exp(-4*dt);
      p.pts=Math.round(a.t*100);
      if(Math.hypot(p.x,p.z)>a.r+.08)p.fuera=true;
    }
    if(actores.filter(p=>!p.fuera).length<=1||a.t>=30){
      for(const p of actores)if(!p.fuera)p.pts=Math.ceil(a.t*100)+1;
      a.fin=true;
    }
  }
  a.tick=dt=>{
    if(a.fin)return;
    a.reloj+=dt;a.t+=dt;
    for(const p of actores)if(p.fuera)p.caida+=dt;
    if(tipo===2){viento(dt);return}
    if(a.pausa){
      if(a.t>=1.05){
        if(a.paso===(tipo===0?3:8)||actores.filter(p=>!p.fuera).length<=1)a.fin=true;
        else empezar();
      }
      return;
    }
    for(const p of actores)if(!p.fuera&&cpu(p.i)&&a.t>p.reaccion){
      if(tipo===0&&Math.abs(a.desvio(p)-p.error)<.085)a.pulsar(p.i);
      if(tipo===1)p.lado=p.decision;
    }
    if(a.t>=a.plazo||(tipo===0&&actores.every(p=>p.trazo.length===a.paso))){
      a.pausa=true;a.t=0;
      for(const p of actores)if(!p.fuera){
        if(tipo===0&&p.trazo.length<a.paso)p.trazo.push(null);
        if(tipo===1){if(p.lado===a.sol)p.pts++;else p.fuera=true}
      }
    }
  };
  return a;
}
G.FZ_TEATRO_JUGAR=iniciar;
// Las capas son texturas de sólo lectura. Se mueve la lámina, sin subir un lienzo por cuadro.
function tinta(c){
  const oval=(x,y,w,h,color,ang=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,ang,0,PI*2);c.fill()};
  const l=(color,ancho,...p)=>{
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
    if(ancho){c.strokeStyle=color;c.lineWidth=ancho;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  };
  return {oval,l};
}
const oro='#ffcf60',sumi='#25122e',rojo='#de2940';
function careta(c,paso){
  const {oval,l}=tinta(c);
  if(!paso){
    oval(256,260,200,238,sumi);oval(256,260,189,228,oro);oval(256,256,178,217,'#6e162f');
    for(let i=0;i<24;i++){
      const t=i*PI/12;oval(256+156*Math.sin(t),254+197*Math.cos(t),8,22,oro,-t);
    }
    oval(256,253,142,193,sumi);oval(256,266,135,176,'#ffdfa8');
    oval(256,267,131,164,'#fffae6');
    l('#ffb79b',0,260,243,277,310,241,311);
    for(const x of [190,322]){
      oval(x,250,42,22,sumi);oval(x,247,37,17,'white');
      oval(x,247,17,18,sumi);oval(x+6,241,5,5,'white');
    }
    l(rojo,0,227,118,256,142,285,118,256,184);
  }
  if(paso===1||paso===2){
    for(const lado of [-1,1]){
      c.save();c.translate(256,0);c.scale(lado,1);
      if(paso===1){
        l(rojo,0,10,221,76,172,124,118,109,177,67,209);
        l(sumi,0,12,229,79,195,116,163,91,207,22,232);
      }else{
        l(rojo,0,34,278,97,263,150,207,114,282,78,303,101,285);
        l(rojo,0,54,318,136,287,94,321,73,354);
      }
      c.restore();
    }
  }
  if(paso===3){
    oval(256,362,52,26,sumi);oval(255,375,31,10,rojo);
    l(rojo,0,185,337,235,346,256,331,279,346,326,337,292,359,223,359);
    l(oro,4,235,395,275,395);
  }
}
function signo(c,sol){
  const {oval,l}=tinta(c);
  oval(256,256,236,236,sumi);oval(256,256,223,223,oro);
  const col=sol?'#c52929':'#243178';
  oval(256,256,211,211,col);
  if(sol){
    for(let j=0;j<16;j++){
      c.save();c.translate(256,256);c.rotate(PI*j/8);
      l(oro,0,-13,122,0,198,13,122);c.restore();
    }
    oval(256,256,110,110,'#fff1a3');
  }else{
    oval(246,249,150,150,'#fffad5');oval(302,205,132,132,col);
    for(const [x,y] of [[302,203],[351,285],[240,271]]){
      l(oro,0,x,y-34,x+6,y-6,x+24,y,x+6,y+6,x,y+34,x-6,y+6,x-24,y,x-6,y-6);
    }
  }
}
function juegoVisual(sc,C,T){
  const forma=(raiz,geo,col,x,y,z)=>{
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.68}));
    raiz.add(m);m.position.set(x,y,z);return m;
  };
  // Recursos de una partida. Conservar materiales independientes para
  // la opacidad, compartir solo superficies y dibujos idénticos.
  const texturas=new Map(),planos=new Map();
  const capa=(g,w,h,x,y,z,pinta,op=1,clave=pinta)=>{
    const key=w+'/'+h;
    if(!planos.has(key))planos.set(key,new T.PlaneGeometry(w,h));
    if(!texturas.has(clave))texturas.set(clave,C.canvasTex(512,512,pinta));
    const map=texturas.get(clave);
    const o=new T.Mesh(planos.get(key),new T.MeshBasicMaterial({
      map,transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide}));
    o.position.set(x,y,z);g.add(o);return o;
  };
  function disco(g,r,h,y,col){
    return forma(g,new T.CylinderGeometry(r,r,h,64),col,0,y,0);
  }
  function tarima(r,x,z,col){
    const g=new T.Group();g.position.set(x,0,z);sc.add(g);
    disco(g,r,.58,-.35,0x701828);disco(g,r+.02,.15,-.13,0xe49237);
    disco(g,r,.1,-.05,col);
    return g;
  }
  const fondo=c=>{
    const {l,oval}=tinta(c);
    c.fillStyle='#311533';c.fillRect(0,0,512,512);
    for(let j=0;j<18;j++){
      const x=j*30;
      c.fillStyle=j%3===0?'#982740':j%3===1?'#21142f':'#156064';c.fillRect(x,0,28,512);
      c.fillStyle='#ffffff14';c.fillRect(x+3,0,7,512);
      for(let i=0;i<6;i++)oval(x+13,45+76*i,6,11,'#f7ac425c');
    }
    for(const x of [53,148,256,364,459]){
      const y=119+100*Math.abs(Math.sin(.015*x));
      l(oro,2,x,0,x,y);oval(x,y,15,39,'#f3422d');oval(x,y,11,35,'#ffab57');
      for(let i=-3;i<=3;i++)l('#c13733',1,x-13,y+9*i,x+13,y+9*i);
      for(const k of [-1,1])l(sumi,8,x-9,y+37*k,x+9,y+37*k);
    }
    for(const y of [331,348,462])l(oro,5,0,y,512,y);
  };
  capa(sc,30,16,0,1,-8,fondo);
  return {capa,forma,tarima};
}
async function jugar(S,tipo){
  const C=G.FZK,T=THREE,st=S.st,n=S.pl.length;
  const a=iniciar(tipo,n,i=>G.FZ_CPU(S.pl[i]));
  const sc=st.newScene('#210f39','#b54d4f','#f4b74f',false);st.setScene(sc);
  const {capa,forma,tarima}=juegoVisual(sc,C,T),modelos=[],soles=[],pisos=[];
  const cam=[[0,2.58,10.1,2.39],[0,6.65,10.55,1.23],[0,11.65,7.95,.18]][tipo];
  st.camT.set(cam[0],cam[1],cam[2]);st.camAt.set(0,cam[3],0);
  st.camP.copy(st.camT);st._la?.copy(st.camAt);
  if(tipo){
    const bajo=capa(sc,46,38,0,-2.4,0,c=>{
      c.fillStyle=tipo===1?'#50315c':'#143c58';c.fillRect(0,0,512,512);
      c.strokeStyle='#ffddac39';c.lineWidth=1.4;
      for(let y=0;y<28;y++)for(let x=-1;x<15;x++)for(let j=0;j<4;j++){
        c.beginPath();c.arc(x*40+(y%2)*20,y*20,20-j*4,PI,2*PI);c.stroke();
      }
    });
    bajo.rotation.x=-PI/2;
  }
  let juez,abanico,pista,puente;
  if(!tipo)tarima(9,0,-4,0x8a3240);
  if(tipo===1){
    puente=tarima(2.6,0,1,0x773355);puente.position.y=-.12;
    tarima(2.25,0,-4,0xc44839);
    juez=await C.makeMon({pj:'zumian'},3.16);sc.add(juez);juez.position.set(-1.3,0,-4.1);
    abanico=new T.Group();sc.add(abanico);abanico.position.set(.3,1.35,-3.65);
    forma(abanico,new T.CylinderGeometry(.088,.095,1.99,12),0x6c2631,0,.62,0);
    for(const y of [.04,.29,.65])forma(abanico,new T.CylinderGeometry(.112,.112,.12,12),0xf6b234,0,y,0);
    for(const [k,sign] of [-1,1].entries()){
      soles.push(capa(abanico,3.08,3.08,0,2.19,.05,c=>signo(c,k===0),1,'astro'+k));
      const o=tarima(2.88,sign*3.12,1,k?0x3a52a9:0xd94235);
      capa(o,3.37,3.37,0,.04,.1,c=>signo(c,k===0),1,'astro'+k).rotation.x=-PI/2;pisos.push(o);
    }
  }
  if(tipo===2){
    pista=tarima(a.r,0,0,0x354e84);
    capa(pista,8.79,8.79,0,.016,0,c=>{
      const {oval,l}=tinta(c);
      for(const [r,col] of [[255,oro],[246,'#9e3744'],[235,oro],[231,'#354e84']])oval(256,256,r,r,col);
      for(let i=0;i<16;i++){
        c.save();c.translate(256,256);c.rotate(i*PI/8);
        l('#566c9a',0,0,0,-26,177,0,224,26,177);c.restore();
      }
      for(let i=0;i<5;i++)oval(256+44*Math.sin(i*PI*.4),256+44*Math.cos(i*PI*.4),29,48,'#ed966c',-i*PI*.4);
      oval(256,256,23,23,oro);
    }).rotation.x=-PI/2;
  }
  for(const p of a.actores){
    const h=tipo===0?1.72:tipo===1?1.5:1.66;
    const g=await C.makeMon(S.pl[p.i].c,h);g.userData.noFace=true;sc.add(g);
    if(g.userData.flyer){g.scale.multiplyScalar(.82);g.userData.hold=true}
    const marca=forma(sc,new T.RingGeometry(.51,.65,24),C.COLS[p.i],0,.05,0);marca.rotation.x=-PI/2;
    const sombra=forma(sc,new T.CircleGeometry(.51,24),0x230e33,0,.04,0);
    sombra.material.transparent=true;sombra.material.opacity=.39;sombra.rotation.x=-PI/2;
    const m={g,marca,sombra,capas:[],estado:''};modelos.push(m);
    if(!tipo){
      p.x=(p.i-(n-1)/2)*3.37;p.z=.85;
      for(let j=0;j<=3;j++){
        const o=capa(sc,3.55,3.55,p.x,3.74,j*.01,c=>careta(c,j),1,'mascara'+j);o.renderOrder=1+j;m.capas.push(o);
        if(j){const guia=o.clone();guia.material=o.material.clone();guia.material.opacity=.29;
          guia.position.z-=.006;guia.renderOrder=1;sc.add(guia);o.userData.guia=guia}
      }
    }else if(tipo===1){
      p.x=(p.i%2?1:-1)*.77;p.z=1.24+(Math.floor(p.i/2)-.5)*1.78;
    }else{
      m.viento=capa(sc,5.7,2.9,0,0,0,c=>{
        for(let j=0;j<5;j++){
          c.strokeStyle=j%2?'#ccedff':'white';c.lineWidth=13-2*j;c.beginPath();
          c.arc(256,-58,307+j*42,.84,2.3);c.stroke();
        }
      },1,'viento');
      m.viento.rotation.order='YXZ';m.viento.rotation.x=-PI/2;
      m.arma=capa(sc,1.32,1.2,0,0,0,c=>{
        const {l}=tinta(c);
        for(let j=-6;j<6;j++){
          const x=t=>256+227*Math.sin(.18*t),y=t=>377-237*Math.cos(.18*t);
          l(j%2?oro:C.COLS[p.i],0,256,389,x(j),y(j),x(j+1),y(j+1));l(sumi,5,256,439,x(j),y(j));
        }
      });
      m.arma.rotation.x=-.85;
    }
  }
  const hud=document.createElement('div');hud.className='kt-acto';
  hud.innerHTML='<strong></strong><div>'+a.actores.map(p=>'<b style="border-color:'+C.COLS[p.i]+'"><img alt=""><span></span></b>').join('')+'</div>';
  const texto=hud.firstElementChild,puntos=hud.lastElementChild.children;
  // Cada rótulo conserva el mismo retrato y la misma cifra toda la partida.
  // Se responde al suceso ya resuelto, nunca a la decisión del rival.
  for(const p of a.actores){
    const j=S.pl[p.i],m=modelos[p.i],b=puntos[p.i],foto=b.firstElementChild;
    foto.style.setProperty('--col',C.COLS[p.i]);
    m.cara=G.FZ_MEDALLON?.(foto,j.c.pj,j);
    if(!m.cara)foto.src=C.pjCut(j.c.pj);
    m.valor=b.lastElementChild;m.resto=0;m.vio=0;
  }
  function reaccion(m,i,gesto){
    m.cara?.(gesto);
    if(gesto==='atento'||gesto==='reposo')return;
    m.resto=gesto==='pena'?1.36:.97;
    st.grada?.dar(i,gesto);
    G.FZ_LATIDOS?.decir(m.g,gesto);
  }
  const pon=(e,t)=>{if(e.textContent!==t)e.textContent=t};
  const ov=document.getElementById('fzov');
  function situar(dt){
    if(tipo===1){
      puente.position.y=-.12-(a.pausa?7*lim(a.t/.65)**2:0);
      abanico.rotation.z=-.58+.14*Math.sin(PI*lim(a.t/.42));
      for(let j=0;j<2;j++){
        soles[j].visible=a.sol===j*2-1;
        pisos[j].position.y=a.pausa&&!soles[j].visible?-7*lim(a.t/.65)**2:0;
      }
    }
    if(pista)pista.scale.set(a.r/4.42,1,a.r/4.42);
    for(const p of a.actores){
      const m=modelos[p.i],g=m.g;
      if(!tipo){
        for(let j=1;j<=3;j++){
          const o=m.capas[j],d=p.trazo[j-1],va=j===a.paso&&d===undefined;
          o.visible=va||d!=null;o.userData.guia.visible=va;
          o.position.x=p.x+(va?a.desvio(p):d||0)*.92;
        }
      }else if(tipo===1){
        const x=p.lado?p.lado*3.12+((p.i%2)-.5)*1.62:(p.i%2?1:-1)*.77;
        p.x+=(x-p.x)*(1-Math.exp(-dt*13));
      }else{
        const vx=Math.sin(p.ang),vz=Math.cos(p.ang),v=m.viento;
        v.visible=p.aire>0&&!p.fuera;
        if(v.visible){
          const u=1-p.aire/.42,d=.45+u*2.97;
          v.position.set(p.bx+d*Math.sin(p.dir),.36,p.bz+d*Math.cos(p.dir));
          v.rotation.y=p.dir;v.scale.setScalar(.36+.64*u);v.material.opacity=1-u;
        }
        m.arma.position.set(p.x+vx*.89,.84,p.z+vz*.89);
        m.arma.rotation.z=-p.ang;m.arma.visible=!p.fuera;
        m.arma.scale.setScalar(p.aire?.87+.6*Math.sin(p.aire*PI/.42):p.recarga?.41:1);
        g.rotation.y=p.ang;
      }
      const cae=p.fuera?Math.min(7,11*p.caida*p.caida):0;
      g.position.set(p.x,-cae,p.z);g.visible=cae<6;
      for(const o of [m.marca,m.sombra]){
        o.position.x=p.x;o.position.z=p.z;o.visible=!p.fuera;
      }
      if(p.golpe){C.sfx.hit();p.golpe=false;g.userData.hitK=.42}
      const d=p.trazo[p.trazo.length-1],bien=tipo!==0||d!=null&&Math.abs(d)<.4;
      const estado=p.fuera?'fall':a.pausa&&bien?'cheer':tipo===2&&Math.hypot(p.dx,p.dz)>.17?'run':'idle';
      if(m.estado!==estado){
        C.act(g,estado);m.estado=estado;
        if(estado==='fall'){C.sfx.bump();reaccion(m,p.i,'pena')}
        if(estado==='cheer'&&tipo===1)reaccion(m,p.i,p.pts===8?'triunfo':'alegria');
      }
      if(!p.fuera){
        m.resto=Math.max(0,m.resto-dt);
        if(tipo===0&&m.vio!==p.trazo.length){
          m.vio=p.trazo.length;
          reaccion(m,p.i,d==null?'pena':Math.abs(d)<.1?'triunfo':bien?'alegria':'susto');
        }else if(tipo===2){
          const golpe=Math.abs(p.vx)+Math.abs(p.vz)>4;
          const borde=Math.hypot(p.x,p.z)>a.r-.6;
          if(a.fin)reaccion(m,p.i,'triunfo');
          else if((golpe&&!m.golpe)||(borde&&!m.borde))reaccion(m,p.i,'susto');
          else if(p.impactos&&p.aire>0&&!m.impacto&&!golpe)reaccion(m,p.i,'alegria');
          m.golpe=golpe;m.borde=borde;m.impacto=p.aire>0&&p.impactos;
        }
        if(!m.resto)m.cara?.(tipo===2&&p.recarga>.05?'reposo':'atento');
      }
      const valor=tipo===2?(p.fuera?p.pts:'enPie'):p.pts;
      if(m.ultimo!==valor){
        m.ultimo=valor;
        pon(m.valor,(window.KFJ?.en?'P':'J')+(p.i+1)+'   '+(tipo===2?(p.fuera?(p.pts/100).toFixed(1)+' s':L('En pie','In')):p.pts));
      }
    }
    const segundos=Math.ceil(a.plazo-a.t);
    const titulo=tipo===2?L('Empuja con el abanico','Push with your fan')+'   '+Math.max(0,Math.ceil(30-a.t))+' s':
      tipo===1?(a.sol<0?L('Sol   ·   Izquierda','Sun   ·   Left'):L('Luna   ·   Derecha','Moon   ·   Right')):
      L(['Cejas','Mejillas','Labios'],['Brows','Cheeks','Lips'])[a.paso-1]+'   ·   '+L('Pulsa al centrar','Press at the center');
    pon(texto,titulo+(tipo!==2&&!a.pausa?'   '+segundos+' s':''));
  }
  const quitar=[];
  try{
    situar(0);await C.countdown();st._fzGo=true;ov.appendChild(hud);
    if(tipo)quitar.push(C.pads(S.pl,'stick',a.mover));
    if(tipo!==1)quitar.push(C.pads(S.pl,'tap',a.pulsar));
    await G.FZM.runLoop(st,(_,dt)=>{
      const pausaTV=a.pausa;
      if(st.toma?.activa&&!pausaTV){
        if(tipo===2){
          if(a.t>=28.7||a.actores.some(p=>p.aire&&!p.fuera&&Math.hypot(p.x,p.z)>a.r-1.6))st.toma.preparar(860);
        }else if(tipo===0?a.paso===3:a.paso===8||a.actores.filter(p=>!p.fuera).length<=2){
          if(a.t<.15||a.plazo-a.t<1.25)st.toma.preparar(1340);
        }
      }
      // Integrar en pasos cortos también si se pierde un cuadro.
      for(let r=Math.min(.15,dt);r>0&&!a.fin;r-=1/60)a.tick(Math.min(r,1/60));
      if(tipo===2?a.fin:!pausaTV&&a.pausa&&(a.paso===(tipo===0?3:8)||a.actores.filter(p=>!p.fuera).length<=1))
        st.toma?.cerrar(tipo===2?0:310);
      situar(dt);return a.fin;
    });
    const fin=G.FZM.rankBy(n,i=>a.actores[i].pts);
    if(tipo===2)fin.sc=fin.sc.map(x=>x/100);
    return fin;
  }finally{for(const f of quitar)f();st._fzGo=false;hud.remove()}
}
const juegos=['kumadoriTV','gunbaiTV','abanicosTV'],fichas=[
  [L('Maquillaje desastroso','Makeup Mayhem'),L('Centra las tres capas en tu máscara. Hasta 100 puntos por capa.','Center all three layers on your mask. Score up to 100 points per layer.'),L('Pulsa al pasar sobre la guía. Una vez por capa.','Press when the paint lines up with the guide. Once per layer.'),L('Precisión','Accuracy')],
  [L('Sol y Luna','Sun and Moon'),L('El árbitro muestra el suelo seguro. Sobrevive ocho señales.','The referee shows the safe platform. Survive eight calls.'),L('Mueve a la izquierda para sol o a la derecha para luna en cada señal.','Move left for sun or right for moon on every call.'),L('Reflejos','Reflexes')],
  [L('La batalla de los abanicos','Battle of the Fans'),L('Saca a los demás del círculo antes de que se encoja. Dos ráfagas opuestas se anulan.','Blow rivals out of the shrinking ring. Opposing gusts cancel out.'),L('Apunta al moverte. Pulsa para soplar. El abanico crece al recargarse.','Move to aim. Press to blow. Your fan grows when ready.'),L('Combate','Battle')]
];
const ids=new Map();
juegos.forEach((k,i)=>{
  const [n,d,how,habilidad]=fichas[i];
  const m=G.FZ_MINI[k]={n,d,how:()=>how,e:'舞',noFace:true,noFit:true,noDress:true,run:S=>jugar(S,i)};
  ids.set(m,{k,habilidad});
  if(G.FZ_GPMAP)G.FZ_GPMAP['g:'+k]=[
    {b:[L('Pinta','Paint')],p:['D']},{s:L('Elige lado','Choose side')},
    {s:L('Muévete y apunta','Move and aim'),b:[L('Sopla','Blow')],p:['D']}][i];
});
const {FZ_CLIP:clip,FZ_PREVIA:previa,FZ_PISTA:pista}=G;
G.FZ_CLIP=m=>ids.has(m)?'':clip?.(m);
G.FZ_PISTA=m=>ids.has(m)?{nivel:2,habilidad:ids.get(m).habilidad,consejo:m.d}:pista?.(m);
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(ids.has(m)){
    const z=o.querySelector('.fz-mp-clip');
    if(z){z.classList.remove('wait');z.innerHTML='<img style="width:100%;height:100%;object-fit:cover" src="img/fiesta/fotos/g-'+ids.get(m).k+'.jpg" alt="">'}
  }
  return o;
},previa);
})(K.games);
