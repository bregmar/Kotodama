// El jardín de los ecos. Cada pareja tiene un jardín, cuatro flores y su propio barajado.
(function(G){
'use strict';
const PI=Math.PI, limitar=t=>Math.max(0,Math.min(1,t)), pulso=t=>(t=limitar(t),t*t*(3-2*t));
const colores=['#ff506e','#4ca4ff','#ffbe27','#3bc88b'];
const barajar=(a,r)=>{
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(r()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
};
function iniciar(pl,teams,r=Math.random){
  const extras=barajar([3,4,5,6,7],r),fijas=barajar([0,1,2],r);
  const motivos=[...fijas.slice(0,2),...extras.slice(0,2)];
  const juego={fase:'mirar',t:0,ronda:1,pl:[],r,win:-1,mesas:[]};
  for(const [t,ids] of teams.entries()){
    const cartas=barajar([...motivos,...motivos],r);
    const m={t,ids:[...ids],cartas,listas:new Set(),puntos:0,fallos:0,acierto:false,recuerdo:[],pista:[]};
    juego.mesas.push(m);
    for(const [j,i] of m.ids.entries()){
      const p=pl[i];
      juego.pl[i]={i,t,j,nombre:p.name||'J'+(i+1),cpu:p.kind!=='human',remoto:!!p.dev,
        nivel:p.lvl??1,foco:j?7:0,k:-1};
    }
  }
  return juego;
}
const libre=(j,p,k)=>Number.isInteger(k)&&k>=0&&k<8&&!j.mesas[p.t].listas.has(k)&&
  (j.ronda<12||j.mesas[p.t].pista.includes(k))&&
  !j.mesas[p.t].ids.some(i=>j.pl[i].k===k);
function elegir(j,i,k){
  const p=j.pl[i];
  if(j.fase!=='elegir'||!p||p.k!==-1||!libre(j,p,k))return false;
  p.k=p.foco=k;
  const otro=j.pl[j.mesas[p.t].ids[1-p.j]];
  if(otro.k===-1&&otro.foco===k)mover(j,otro.i,1,0);
  return true;
}
function mover(j,i,dx,dy){
  const p=j.pl[i];
  if(!p||p.k!==-1||j.fase!=='elegir')return false;
  const a=p.foco;
  // Si sólo quedan dos cartas en diagonal, una dirección siempre alcanza la otra.
  const fila=(a>>2)*4,col=a%4,candidatas=[];
  if(dy){
    for(const paso of [0,1,-1,2])candidatas.push(4-fila+((col+paso+4)%4));
  }else{
    for(let n=1;n<4;n++)candidatas.push(fila+((col+dx*n+4)%4));
    for(let n=1;n<=4;n++)candidatas.push(4-fila+((col+dx*n+4)%4));
  }
  const k=candidatas.find(q=>libre(j,p,q));
  if(k==null)return false;
  p.foco=k;return true;
}
// La CPU puede consultar únicamente el recuerdo de las cartas ya mostradas.
// Olvida una parte del vistazo inicial e intenta no repetir un fallo reciente.
function pensar(j,p){
  const m=j.mesas[p.t],otro=j.pl[m.ids[1-p.j]],v=m.recuerdo;
  const disponibles=v.map((_,k)=>k).filter(k=>libre(j,p,k));
  const azar=a=>a[Math.floor(j.r()*a.length)];
  const memoria=[.38,.68,.91][p.nivel]??.68;
  if(m.pista.length&&(j.t>=4||j.ronda>=12)){
    const pista=m.pista.find(k=>disponibles.includes(k));
    if(pista!=null&&(otro.k<0||m.pista.includes(otro.k)))return pista;
  }
  if(j.r()<memoria){
    const pair=disponibles.find(k=>v[k]!=null&&(otro.k>=0?v[k]===v[otro.k]:
      disponibles.some(q=>q!==k&&v[k]===v[q])));
    if(pair!=null)return pair;
  }
  const sinVer=disponibles.filter(k=>v[k]==null);
  return azar(sinVer.length?sinVer:disponibles);
}
function avanzar(j,dt){
  j.t+=dt;
  const fase=(f)=>{j.t=0;j.fase=f;return f;};
  if((j.fase==='mirar'&&j.t>=3.8)||(j.fase==='volver'&&j.t>=.55)){
    for(const p of j.pl){p.k=-1;p.auto=false;}
    for(const m of j.mesas){
      if(j.fase==='mirar')m.recuerdo=m.cartas.map(v=>j.r()<.28?v:null);
      m.pista=[];
      if(m.fallos>=2||j.ronda>=9){
        const k=m.cartas.findIndex((v,k)=>!m.listas.has(k));
        m.pista=m.cartas.map((v,q)=>v===m.cartas[k]?q:-1).filter(q=>q>=0);
      }
      for(const i of m.ids){
        const p=j.pl[i];
        p.espera=(p.j?1.78:1.12)+j.r()*.68;
        if(j.ronda>=12)p.foco=m.pista[p.j];
        else if(m.listas.has(p.foco)){
          const otro=j.pl[m.ids[1-p.j]];
          p.foco=m.cartas.findIndex((_,k)=>!m.listas.has(k)&&otro.foco!==k);
        }
      }
    }
    return fase('elegir');
  }
  if(j.fase==='elegir'){
    // Al agotarse el reloj queda elegida la carta que está señalando la mano.
    for(const p of j.pl)if(p.k<0){
      const m=j.mesas[p.t],otro=j.pl[m.ids[1-p.j]];
      // Si juega con una persona le da margen para señalar su carta primero.
      // Espera al destello público para aprovechar una pista, como todos.
      if(p.cpu&&j.t>=p.espera){
        if(!otro.cpu&&otro.k<0&&j.t<4.8)continue;
        if(m.pista.length&&j.ronda<12&&j.t<4.35+p.j*.35)continue;
        elegir(j,p.i,pensar(j,p));
      }
      else if(j.t>=(j.ronda>=12?5:12)){
        const pista=j.mesas[p.t].pista.find(k=>libre(j,p,k));
        elegir(j,p.i,pista??p.foco);p.auto=true;
      }
    }
    if(j.pl.every(p=>p.k>=0))return fase('abrir');
  }else if(j.fase==='abrir'&&j.t>=.52){
    for(const m of j.mesas){
      const [a,b]=m.ids.map(i=>j.pl[i].k);
      m.recuerdo[a]=m.cartas[a];m.recuerdo[b]=m.cartas[b];
      m.acierto=m.cartas[a]===m.cartas[b];
      if(m.acierto){
        m.listas.add(a);m.listas.add(b);m.puntos++;m.fallos=0;
      }else m.fallos++;
    }
    return fase('mostrar');
  }else if(j.fase==='mostrar'&&j.t>=2.05){
    const [a,b]=j.mesas.map(m=>m.puntos);
    if(Math.max(a,b)===4){j.win=a===b?-1:a>b?0:1;return fase('fin');}
    j.ronda++;
    return fase('volver');
  }else if(j.fase==='fin'&&j.t>=2.35)return fase('listo');
}
function caras(ids){
  const cache=new Map();
  for(const id of ids){
    let c=G.FZ_NAIPES?.cara(id);
    if(!c){
      c=document.createElement('canvas');c.width=192;c.height=256;
      const g=c.getContext('2d');g.fillStyle=id<0?'#33235f':'#fed992';g.fillRect(0,0,192,256);
      g.fillStyle=id<0?'#fed992':'#33235f';g.font='900 96px system-ui';g.textAlign='center';
      g.fillText(id<0?'?':id+1,96,166);
    }
    cache.set(id,c);
  }
  return cache;
}
// Laca, nácar y ondas de seigaiha. Las dos mesas comparten los mismos cinco
// mapas de las estampas. Ningún lienzo se vuelve a pintar durante los giros.
function laca(t){
  const c=document.createElement('canvas');c.width=1024;c.height=890;
  const g=c.getContext('2d'),base=g.createLinearGradient(0,0,130,890);
  const borde=(d,radio,col,w)=>{
    g.beginPath();g.roundRect(d,d,c.width-2*d,c.height-2*d,radio);
    g.strokeStyle=col;g.lineWidth=w;g.stroke();
  };
  base.addColorStop(0,t?'#235a8c':'#aa3d5b');base.addColorStop(.42,t?'#122956':'#592342');
  base.addColorStop(1,t?'#111439':'#341638');
  g.beginPath();g.roundRect(4,4,1016,882,58);g.fillStyle=base;g.fill();g.clip();
  for(let y=2;y<930;y+=26){
    for(let x=(y%52===2?0:46);x<1100;x+=92){
      for(let r=10;r<48;r+=8){
        g.beginPath();g.arc(x,y,r,PI,2*PI);g.lineWidth=2;g.strokeStyle='#fff0bd15';g.stroke();
      }
    }
  }
  const grad=g.createLinearGradient(0,400,1024,0);
  ['#dd8a46','#ffe99d','#fbd072','#fffecd','#c78031'].forEach((k,i)=>grad.addColorStop(i/4,k));
  borde(6,55,'#1d0d29',14);borde(14,52,grad,7);borde(25,43,'#fff3a580',2);
  for(const x of [44,980])for(const y of [50,840]){
    g.save();g.translate(x,y);g.fillStyle=grad;
    for(let i=0;i<5;i++){
      g.rotate(PI*.4);g.beginPath();g.ellipse(0,-11,6,11,0,0,2*PI);g.fill();
    }
    g.restore();
  }
  return c;
}
function pincel(i){
  const c=document.createElement('canvas');c.width=c.height=144;
  const g=c.getContext('2d'),p=new Path2D('M33 98Q22 85 13 76C-2 60 12 51 23 60L39 69L37 20C37 2 60 1 60 20L62 44Q77 32 85 48Q100 41 108 57Q126 55 126 75L124 93Q123 102 110 112L107 130L38 130Z');
  const grad=g.createLinearGradient(34,18,80,132);
  ['white',colores[i],colores[i],'#502654'].forEach((v,i)=>grad.addColorStop([0,.23,.72,1][i],v));
  g.lineJoin='round';g.strokeStyle='#1b0b2c';g.lineWidth=15;g.stroke(p);g.strokeStyle='#fffadd';g.lineWidth=8;g.stroke(p);
  g.fillStyle=grad;g.fill(p);
  g.font='900 48px system-ui';g.textAlign='center';g.fillStyle='#291436';g.fillText(i+1,78,103);
  return c;
}
// Jardín de noche sobre el estanque. Se genera sólo al cambiar la orientación.
// Semilla separada para no alterar las barajas ni las elecciones de la CPU.
function noche(tex,proporcion){
  const c=tex.image;
  c.width=proporcion<1?768:1280;c.height=Math.min(1664,Math.round(c.width/proporcion));
  const w=c.width,h=c.height,l=Math.min(w,h),g=c.getContext('2d');
  let s=234;
  const azar=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const disco=(x,y,r,col)=>{
    g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=col;g.fill();
  };
  const humo=(x,y,r,col)=>{
    const v=g.createRadialGradient(x,y,1,x,y,r);v.addColorStop(0,col);v.addColorStop(1,'#ff913100');disco(x,y,r,v);
  };
  const trazo=(p,m,color)=>{
    g.lineCap='round';g.strokeStyle=color;g.lineWidth=m;g.stroke(new Path2D(p));
  };
  const fondo=g.createLinearGradient(0,0,0,h);
  ['#120f3c','#524087','#e7889a','#533663','#1c2049','#242247','#11132e'].forEach((col,i)=>fondo.addColorStop([0,.18,.34,.53,.74,.88,1][i],col));
  g.fillStyle=fondo;g.fillRect(0,0,w,h);
  for(let n=0;n<130;n++)disco(azar()*w,azar()*h*.24,azar()*1.6+.4,n%5?'#fffbdb96':'#f2e9ff');
  const mx=w*.72,my=h*.132;
  humo(mx,my,l*.24,'#ffa7a1');disco(mx,my,l*.067,'#fff4b7');
  disco(mx+l*.013,my-l*.017,l*.064,'#fffad9');
  for(let k=0;k<4;k++){
    const y=h*(.246+.077*k);
    g.beginPath();g.moveTo(-1,h);
    for(let i=-2;i<43;i++){
      const x=i*w/40;
      g.lineTo(x,y+l*(.062*Math.sin(i*.5+k)+.027*Math.sin(i*1.18)+.013*azar()));
    }
    g.lineTo(w+1,h);g.fillStyle=['#78538c','#56397c','#372958','#232043'][k];g.fill();
  }
  const torre=(x,y,r)=>{
    g.save();g.translate(x,y);g.scale(r,r);
    g.fillStyle='#241942';g.fillRect(-1,-28,2,34);
    for(let k=0;k<7;k++)disco(0,-k*3,4-k*.31,'#241942');
    for(let k=0;k<5;k++){
      g.translate(0,18);g.scale(1.1,1);
      g.fillStyle='#201837';g.fillRect(-19,-3,38,20);
      g.fill(new Path2D('M-36 3Q-16 2 0-17Q16 2 36 3L28 8H-28Z'));
      trazo('M-36 3Q0 10 36 3',1.9,'#ffc89b');
      for(let i=-3;i<=3;i++){g.fillStyle=k%2?'#ffe1a1':'#ff9d68';g.fillRect(i*5-1.5,9,3,5);}
    }
    g.restore();
  };
  torre(.27*w,h*.144,l/697);
  // Estanque, reflejos escalonados y las flores de loto de la orilla.
  const agua=g.createLinearGradient(0,h*.75,0,h);
  agua.addColorStop(0,'#525283');agua.addColorStop(1,'#151437');g.fillStyle=agua;g.fillRect(0,h*.75,w,h*.25);
  for(let i=0;i<420;i++){
    const x=azar()*w,y=azar()*h*.25+h*.75;
    g.fillStyle=Math.abs(x-mx)<.07*l?'#f9ae7980':i%5?'#7681be40':'#433776';
    g.fillRect(x,y,l*(.006+azar()*.043),1+azar()*3);
  }
  for(let lado=0;lado<2;lado++){
    g.save();g.translate(lado?w:0,0);g.scale((lado?-1:1)*l/780,l/780);
    trazo('M-28 48Q68 22 122 64T257 114M53 41Q125 26 212 22',10,'#23142e');
    trazo('M80 48Q116 92 192 151M131 72L201 43M163 99L245 86',5,'#351835');
    for(let i=0;i<124;i++){
      const x=azar()*221,y=(i%3?25:58+x*.25)+(azar()-.5)*49;
      disco(x,y,4+azar()*8,['#6e2556','#a73662','#e45a81','#f497a4','#ffc4c3'][i%5]);
    }
    for(let i=0;i<2;i++){
      const x=65+i*77,y=122+i*54;
      trazo('M'+x+' 41V'+(y+54),3,'#301230');
      humo(x,y,68,'#ff702fba');g.fillStyle='#371638';g.fillRect(x-11,y-31,22,62);
      g.beginPath();g.ellipse(x,y,18,26,0,0,2*PI);g.fillStyle='#ff643c';g.fill();
      humo(x,y,23,'#ffe890');disco(x,y,9,'#ffe69f');
      for(let m=-2;m<=2;m++)g.fillRect(x-16,y+9*m,32,1);
    }
    g.restore();
    for(let i=0;i<13;i++){
      const x=(lado?1:0)*w+(lado?-1:1)*azar()*w*.36,y=h-azar()*l*.08;
      g.beginPath();g.ellipse(x,y,28,10,0,0,2*PI);g.fillStyle=i%2?'#184750':'#17766d';g.fill();
      if(i%3===0)for(let k=-2;k<=2;k++){
        g.beginPath();g.ellipse(x+k*4,y-9+Math.abs(k)*2,5,10,k*.63,0,2*PI);
        g.fillStyle=k?'#ff809f':'#ffd7d2';g.fill();
      }
    }
  }
  tex.needsUpdate=true;
}
function escena(S,j){
  const T=window.THREE,st=S.st,sc=st.newScene();
  sc.userData.sun.castShadow=false;sc.fog=null;
  sc.userData.sun.position.set(-5,9,14);
  const luz=sc.children.find(o=>o.isHemisphereLight);if(luz)luz.intensity=1.76;
  const fondo=new T.CanvasTexture(document.createElement('canvas'));fondo.colorSpace='srgb';sc.background=fondo;
  st.setScene(sc);
  const cam=new T.PerspectiveCamera(17,1,.1,500);
  const tono=(a,op=1)=>new T.MeshBasicMaterial({color:a,transparent:op<1,opacity:op,fog:false,depthWrite:op===1});
  const tinta=c=>{
    const tx=new T.CanvasTexture(c);tx.colorSpace='srgb';tx.anisotropy=2;
    return new T.MeshBasicMaterial({map:tx,alphaTest:.35,fog:false});
  };
  const motivos=caras(new Set([-1,...j.mesas[0].cartas]));
  const materiales=new Map([...motivos].map(([k,c])=>[k,tinta(c)]));
  const lamina=new T.PlaneGeometry(1,1),canto=tono(0xf5ac4f),sombra=tono(0x120f2b,.52);
  const oscura=tono(0x130e2f,.42);
  const col=(padre,mat,x,y,z,w,h,geo=lamina)=>{
    const m=new T.Mesh(geo,mat);
    m.scale.set(w,h,1);m.position.set(x,y,z);padre.add(m);return m;
  };
  // El eje de la cámara cruza la mesa perpendicularmente. Nunca se invierte
  // la orientación de las cartas ni de los jugadores de arriba.
  const mesas=j.mesas.map(m=>{
    const raiz=new T.Group();sc.add(raiz);
    col(raiz,tinta(laca(m.t)),0,0,-.05,10,8.69);
    const cartas=m.cartas.map((id,k)=>{
      const x=(k%4-1.5)*2.275,y=k<4?.385:-2.575;
      const base=new T.Group();raiz.add(base);
      const brillo=col(raiz,tono(0xffd948),x,y,-.01,2.145,2.84);
      const dorso=col(base,materiales.get(-1),0,0,-.04,2.02,2.693);
      dorso.rotation.y=PI;
      col(base,materiales.get(id),0,0,.04,2.02,2.693);
      for(const d of [-1,1]){
        const l=col(base,canto,d*1,0,0,.08,2.49);
        l.rotation.y=d*PI*.5;
      }
      const suelo=col(raiz,sombra,x+.03,y-.082,0,1.99,2.68);
      base.position.set(x,y,.1);
      return {base,suelo,id,x,y,k,brillo};
    });
    const jugadores=m.ids.map((i,n)=>{
      const x=n?2.27:-2.27;
      const pad=new T.Group();raiz.add(pad);
      const sh=col(raiz,oscura,x,2.59,.05,1.98,.33,new T.CircleGeometry(.5,24));
      const mano=col(raiz,tinta(pincel(i)),x,2,1.9,1.12,1.12);
      return {i,pad,sh,x,mano,n};
    });
    return {raiz,cartas,jugadores};
  });
  // El marco sigue la ventana al abrir o cerrar la tableta.
  let W,H,turno=0;
  function ajustar(ov){
    // Preguntar el tamaño rehace la página: basta uno de cada ocho cuadros.
    if(W&&++turno%8)return;
    const w=st.host.clientWidth,h=st.host.clientHeight;
    if(!w||!h||w===W&&h===H)return;
    if(!W||Math.abs(w/h-W/H)>.12)noche(fondo,w/h);
    W=w;H=h;
    const vertical=w/h<1.06,alto=Math.min(68,h*.108),margen=8;
    const cw=vertical?w-margen*2:w/2-margen*2,ch=(h-alto-margen*2)/(vertical?2:1);
    const u=Math.min(cw/10,ch/8.87);
    cam.aspect=w/h;cam.position.set(0,0,h/(2*u*Math.tan(PI*17/360)));
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const paso=vertical?Math.min(ch,u*9):Math.min(cw+margen,u*10.28);
    ov.style.setProperty('--eco-u',u+'px');
    for(const [t,b] of mesas.entries()){
      const x=(t-.5)*(vertical?0:paso),y=(.5-t)*(vertical?paso:0)-alto*.5;
      b.raiz.position.set(x/u,y/u,0);
      Object.assign(b.panel.style,{left:w/2+x-u*5+'px',top:h/2-y-u*4.345+'px',width:u*10+'px',height:u*8.69+'px'});
    }
  }
  // El foco visual es el par, con un pequeño arco de acercamiento antes del sello.
  function cuadro(t,dt,calmo){
    const f=j.fase,a=j.t,mirar=f==='mirar',abre=f==='abrir',cierra=f==='volver';
    const giro=mirar?pulso((a-3.25)/.48):abre?1-pulso(a/.48):cierra?pulso(a/.48):0;
    for(const [e,b] of mesas.entries()){
      const m=j.mesas[e],ver=f==='mostrar',final=f==='fin'||f==='listo';
      const celebra=final&&j.win===e;
      const logro=ver&&m.acierto;
      const pista=f==='elegir'&&(j.ronda>=12||a>=4&&a<6);
      for(const c of b.cartas){
        const p=b.jugadores.find(o=>j.pl[o.i].k===c.k);
        const lista=m.listas.has(c.k),elegida=p&&f==='elegir';
        const rota=lista?0:mirar||p&&(abre||cierra||ver||final)?giro:1;
        c.base.rotation.y=PI*rota;
        const salto=!calmo&&p&&logro?Math.sin(PI*pulso(a/.84)):0;
        const z=.1+.18*Number(!!elegida)+.5*Math.sin(rota*PI)+.84*salto;
        c.base.position.z=z;
        // Las dos cartas reveladas se inclinan una hacia la otra al
        // formar pareja. Al fallar giran una vez en sentidos contrarios.
        const lectura=!calmo&&ver&&p ? Math.sin(PI*pulso(a/1.32)) : 0;
        const par=lectura?b.cartas[j.pl[b.jugadores[1-p.n].i].k]:null;
        const lado=par?Math.sign(c.x-par.x)||Math.sign(c.y-par.y):0;
        c.base.rotation.z=lectura*lado*(logro?.044:.061*Math.sin(a*7));
        c.base.scale.setScalar(1+.066*salto);
        c.brillo.visible=!!(lista||elegida||pista&&m.pista.includes(c.k));
        if(p&&ver) c.brillo.visible=true;
        if(c.brillo.visible)c.brillo.material.color.set(p&&ver?(logro?'#ffdb64':colores[p.i]):
          elegida?colores[p.i]:pista&&!lista?'#acfff8':'#ffe38a');
        c.suelo.position.y=c.y-.06-z*.10;
      }
      for(const o of b.jugadores){
        const p=j.pl[o.i],c=b.cartas[p.foco],d=o.n?-1:1;
        const juntos=b.jugadores.every(k=>j.pl[k.i].foco===p.foco);
        const mano=o.mano;
        mano.visible=f==='elegir';
        if(mano.visible){
          const k=calmo?1:1-Math.exp(-dt*28);
          mano.position.x+=(c.x+(juntos?-d*.39:0)-mano.position.x)*k;
          mano.position.y+=(c.y-.4+(calmo?0:.07*Math.sin(t*6))-mano.position.y)*k;
          mano.scale.setScalar(p.k>=0?.8:1.08);
        }
        const q=ver||final?Math.sin(PI*pulso((a-.08*o.n)/.85)):0;
        const bien=logro||celebra;
        o.pad.position.set(o.x+d*(bien?.26:0)*q,2.58+(bien?.16:-.07)*q,.11);
        o.pad.rotation.y=d*(.12+q*(bien?.29:.09));
        o.pad.rotation.x=ver&&!bien?.23*q:0;
        o.sh.scale.x=1.96-q*.28;
      }
    }
  }
  return {sc,cam,mesas,ajustar,cuadro};
}
function evento(j,b,estado){
  const C=G.FZK;
  if(estado==='elegir')C.tone?.(740,0,.09,'sine',.045,910);
  if(estado==='abrir'||estado==='volver')C.fxNoise?.(0,.18,.054,1900);
  if(estado!=='mostrar'&&estado!=='fin')return;
  const final=estado==='fin';
  if(final)C.sfx?.fan?.();
  else if(j.mesas.some(m=>m.acierto))C.sfx?.coin?.();
  else C.tone?.(322,0,.18,'triangle',.048,190);
  b.forEach((mesa,t)=>{
    const m=j.mesas[t],ok=final?j.win===t:m.acierto;
    for(const o of mesa.jugadores){
      const u=o.mon?.userData;
      if(!u)continue;
      G.FZ_GESTOS?.dar(o.i,final&&j.win===-1?'atento':ok?final?'triunfo':'alegria':'pena');
      if(final&&j.win===-1)u.act?.('wave',1.65);
      else if(ok)u.act?.(final||o.n?'cheer':'jump',final?2:1.38);
      else {
        u.mood?.(o.n?'wow':'sad',1.42);
        u.saludar?.(mesa.jugadores[1-o.n].mon,'espera',1250);
      }
    }
    if(ok){
      mesa.panel.classList.remove('eco-feliz');void mesa.panel.offsetWidth;
      mesa.panel.classList.add('eco-feliz');
    }
  });
}
// La propiedad de la carta siempre la valida elegir(), también para dos
// toques en un mismo fotograma o una pulsación que llega por el teléfono.
function controles(j,ov,b){
  const anterior=G._gpOwn;
  const propio=i=>ov.isConnected&&!!j.pl[i]&&!j.pl[i].cpu;
  G._gpOwn=propio;
  const gp=new Map(),pads=document.createElement('div');
  pads.className='fz-pads eco-pads';pads.dataset.edges='1';
  const pausa=()=>!ov.isConnected||window.kPause?.paused||document.hidden;
  const sonido=()=>G.FZK.tone?.(512,0,.074,'sine',.048,750);
  const confirmar=(p,k)=>{if(!pausa()&&p&&!p.cpu&&elegir(j,p.i,k))sonido();};
  const jugador=(m)=>{
    const libres=m.ids.map(i=>j.pl[i]).filter(p=>!p.cpu&&!p.remoto&&p.k<0);
    return libres.find(p=>!gp.has(p.i))||libres[0];
  };
  const local=j.pl.filter(p=>!p.cpu&&!p.remoto);
  const teclado=e=>{
    if(pausa()||e.repeat)return;
    for(let u=0;u<Math.min(2,local.length);u++){
      const p=local[u],lista=u?['KeyA','KeyD','KeyW','KeyS','Enter']:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'];
      const k=lista.indexOf(e.code);
      if(k<0)continue;
      e.preventDefault();
      if(k===4)confirmar(p,p.foco);
      else mover(j,p.i,[-1,1,0,0][k],[0,0,-1,1][k]);
    }
  };
  for(const m of j.mesas){
    const mesa=b[m.t];
    const area=document.createElement('div');area.className='eco-toques';
    mesa.panel.append(area);mesa.zona=area;
    m.cartas.forEach((_,k)=>{
      const celda=document.createElement('div');celda.dataset.carta=k;area.append(celda);
      const emblema=document.createElement('span');emblema.className='eco-flor';
      emblema.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true">'+Array.from({length:5},(_,i)=>'<path transform="rotate('+i*72+' 20 20)" d="M20 21Q5 6 17 3L20 6L23 3Q35 7 20 21Z" fill="#ff98ae" stroke="#fff9d8" stroke-width="1.8"/>').join('')+'<circle cx="20" cy="20" r="5" fill="#ffdc62" stroke="#9b334a" stroke-width="2"/></svg>';
      const numero=document.createElement('span');numero.className='eco-numero';numero.textContent=k+1;
      celda.append(emblema,numero);
      celda.onpointerdown=e=>{
        e.preventDefault();e.stopPropagation();
        const p=jugador(m);
        if(p)confirmar(p,k);
      };
    });
    for(const i of m.ids){
      const p=j.pl[i];
      if(p.cpu||!p.remoto)continue;
      const el=document.createElement('div');
      el.className='eco-telefono';el.style.setProperty('--c',G.FZK.COLS[i]);
      const titulo=document.createElement('strong');
      titulo.textContent=(m.t?'Azul':'Rojo')+' · Elige una carta';el.append(titulo);
      for(let k=0;k<8;k++){
        const btn=document.createElement('button');btn.textContent=k+1;
        btn.onpointerdown=()=>confirmar(p,k);
        el.append(btn);
      }
      pads.append(el);p.entrada=el;
    }
  }
  if(pads.children.length)ov.append(pads);
  window.addEventListener('keydown',teclado);
  const pulsado=b=>!!b&&(b.pressed||b.value>.52);
  function leer(dt){
    if(!navigator.getGamepads||!G.GP)return;
    for(const valor of gp.values())valor.activo=false;
    [...navigator.getGamepads()].filter(Boolean).forEach((g,k)=>{
      const i=G.GP.playerOf(k),p=j.pl[i];
      if(!p||p.cpu||p.remoto)return;
      const a=g.axes,b=g.buttons;
      const x=pulsado(b[14])?-1:pulsado(b[15])?1:a[0]||0;
      const y=pulsado(b[12])?-1:pulsado(b[13])?1:a[1]||0;
      const pulsar=[0,1,2,3].some(h=>pulsado(b[h]));
      let q=gp.get(i);
      if(!q||q.pad!==g.index){q={pad:g.index,x:0,y:0,antes:pulsar,repite:0};gp.set(i,q);}
      q.activo=true;
      const umbral=(q.x||q.y) ? .37 : .59;
      const dx=Math.abs(x)>=Math.abs(y)&&Math.abs(x)>umbral?Math.sign(x):0;
      const dy=!dx&&Math.abs(y)>umbral?Math.sign(y):0;
      q.repite-=dt;
      if(dx!==q.x||dy!==q.y||q.repite<=0){
        if(dx||dy)mover(j,i,dx,dy);
        q.repite=dx===q.x&&dy===q.y ? .21 : .39;q.x=dx;q.y=dy;
      }
      if(!q.antes&&pulsar)confirmar(p,p.foco);
      q.antes=pulsar;
    });
    for(const [i,v] of gp)if(!v.activo)gp.delete(i);
  }
  return {leer,jugador,cerrar(){
    window.removeEventListener('keydown',teclado);
    if(G._gpOwn===propio)G._gpOwn=anterior;
    pads.remove();
  }};
}
function paneles(j,b){
  const ov=document.createElement('div');
  ov.className='eco-jardines';
  ov.innerHTML='<div class="eco-titulo"></div>';
  const titulo=ov.firstElementChild;
  for(const [e,m] of j.mesas.entries()){
    const panel=b[e].panel=document.createElement('div');
    panel.className='eco-equipo';panel.style.setProperty('--eco-t',e?'#65e2ff':'#ff9fa7');
    const hojas=[0,1,2,3,4,5,6,7].map((k)=>'<i style="--x:'+((k%4-1.5)*18)+'%;--y:'+(-8-(k%3)*17)+'%;--a:'+(k*51)+'deg"></i>').join('');
    panel.innerHTML='<div class="eco-marca"><b></b><small></small></div><div class="eco-petalos">'+hojas+'</div>';
    b[e].marca=panel.querySelector('b');b[e].sub=panel.querySelector('small');
    for(const o of b[e].jugadores){
      const p=j.pl[o.i],txt=document.createElement('div');
      txt.className='eco-yo';txt.style.setProperty('--eco-p',colores[p.i]);
      txt.style.left=o.n?'72.7%':'27.3%';
      txt.innerHTML='<strong>J'+(p.i+1)+'</strong><span></span>';
      txt.lastElementChild.textContent=p.nombre;
      G.FZ_GESTOS?.colocar(o.i,txt);
      panel.append(txt);o.yo=txt;
    }
    ov.append(panel);
  }
  document.getElementById('fzov').append(ov);
  const mandos=controles(j,ov,b);
  let anterior='';
  function actualizar(){
    const f=j.fase,n=Math.ceil((j.ronda>=12?5:12)-j.t);
    const id=[f,f==='elegir'?n:0,...j.pl.map(p=>p.k)].join('/');
    if(anterior===id)return;
    anterior=id;
    const elegir=f==='elegir',mostrar=f==='mostrar',fin=f==='fin'||f==='listo';
    const faltan=j.pl.filter(p=>p.k<0);
    titulo.textContent=f==='mirar'?'Memoriza las parejas':elegir?
      (j.ronda>=12?'Toca las dos que brillan':n<=4?'Elige ya':faltan.length===1?'Falta una carta':faltan.length<4?'Faltan '+faltan.length:'Una carta por persona')+'  ·  '+n+' s':
      fin?j.win===-1?'¡Dos jardines en flor!':j.win?'¡Gana el azul!':'¡Gana el rojo!':mostrar?'Recuerda su lugar':'¡A la vez!';
    for(const m of j.mesas){
      const mesa=b[m.t],activa=mandos.jugador(m);
      mesa.marca.textContent=(m.t?'Azul':'Rojo')+'  '+m.puntos+'/4';
      mesa.sub.textContent=fin?j.win===-1?'Empate':j.win===m.t?'¡En flor!':'¡Bien jugado!':
        mostrar?m.acierto?'¡Pareja!':'Casi…':elegir&&m.ids.every(i=>j.pl[i].k>=0)?'¡Listos!':
        elegir&&m.pista.length&&(j.ronda>=12||n===8||n===7)?'Sigue el brillo':'Ronda '+j.ronda;
      for(let k=0;k<8;k++){
        const celda=mesa.zona.children[k];
        celda.classList.toggle('eco-sello',m.listas.has(k));
        celda.classList.toggle('eco-indice',elegir&&!m.listas.has(k));
      }
      for(const o of mesa.jugadores){
        const p=j.pl[o.i];
        o.yo.classList.toggle('eco-elegido',elegir&&p.k>=0);
        o.yo.classList.toggle('eco-turno',elegir&&activa===p);
        o.yo.querySelector('strong').textContent='J'+(p.i+1)+(elegir&&p.k>=0?' · '+(p.k+1):'');
        if(p.entrada){
          p.entrada.firstChild.textContent=p.k>=0?'Carta '+(p.k+1):'J'+(p.i+1)+' · '+(m.t?'Azul':'Rojo');
          for(let k=0;k<8;k++)p.entrada.children[k+1].disabled=!elegir||p.k>=0||!libre(j,p,k);
        }
      }
    }
  }
  return {ov,mandos,actualizar};
}
let activa;
async function jugar(S){
  const st=S.st;
  if(S.teams?.length!==2||S.teams.some(a=>a.length!==2)||S.pl.length!==4)return {win:-1};
  const j=iniciar(S.pl,S.teams),esc=escena(S,j),{sc,mesas,cam}=esc;
  const anterior=st.render2,calmo=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const modelos=await Promise.all(S.pl.map(p=>G.FZK.makeMon(p.c,1.37)));
  if(st.dead||st.s!==sc)return {win:-1};
  for(const b of mesas)for(const o of b.jugadores){
    const mon=modelos[o.i];o.mon=mon;
    mon.userData.noFace=true;mon.userData.hold=true;
    mon.scale.multiplyScalar(mon.userData.flyer ? .75 : 1);
    mon.position.y=mon.userData.flyer?-.32:0;
    o.pad.add(mon);
  }
  const u=paneles(j,mesas);
  activa={juego:j,mesas,cam,ov:u.ov};
  const render=r=>r.render(sc,cam);
  st.render2=render;
  return new Promise((resolve,reject)=>{
    let cerrado=false;
    function cerrar(error){
      if(cerrado)return;
      cerrado=true;
      const i=st.upd.indexOf(paso);
      if(i>=0)st.upd.splice(i,1);
      st.cierresMini?.delete(cerrar);
      // El festejo del motor usa su cámara habitual. Partir del mismo plano
      // frontal al cederla evita ver el tablero anterior de lado durante el corte.
      if(!st.dead&&st.s===sc&&st.cam){
        const z=cam.position.z*Math.tan(cam.fov*PI/360)/Math.tan(st.cam.fov*PI/360);
        st.camP.set(0,0,z);st.camT.copy(st.camP);st.camAt.set(0,0,0);
        st._la?.copy(st.camAt);st._lift=0;
      }
      if(st.render2===render)st.render2=anterior;
      if(activa?.juego===j)activa=null;
      u.mandos.cerrar();u.ov.remove();
      if(error instanceof Error)reject(error);
      else resolve({win:j.win,sc:j.mesas.map(m=>m.puntos)});
    }
    function paso(t,dt){
      try{
        if(st.dead||st.s!==sc||!u.ov.isConnected){cerrar();return;}
        if(window.kPause?.paused||document.hidden)return;
        esc.ajustar(u.ov);
        u.mandos.leer(dt);
        const f=avanzar(j,dt);
        if(f==='mostrar' && j.mesas.some(m=>m.puntos===4))st.toma?.cerrar?.(480);
        if(f==='listo'){cerrar();return;}
        if(f)evento(j,mesas,f);
        u.actualizar();
        esc.cuadro(t,dt,calmo);
      }catch(e){cerrar(e);}
    }
    st.upd.push(paso);st.cierresMini?.add(cerrar);
    paso(0,0);
  });
}
G.FZ_ECOS={iniciar,elegir,mover,avanzar,ver:()=>activa};
const M=G.FZ_TEAM.ecos={
  n:'El jardín de los ecos',e:'花',sz:['2v2'],noFit:true,noDress:true,noFace:true,ownEnd:true,
  d:'Memoricen las cartas de su jardín. Elijan una cada uno. Gana la pareja que encuentre los cuatro pares primero.',
  how:()=> 'Una carta por persona · Busca dos iguales',
  run:jugar
};
if(G.FZ_COMO)G.FZ_COMO['e:ecos']=[
  'Encuentren los cuatro pares de su jardín antes que el otro equipo.',
  'Cada uno elige una carta. Tócala o mueve la mano con {P} y pulsa {A}.',
  'Al elegir los cuatro se revelan juntas. Las iguales florecen.',
  'Si fallan dos veces, sigan el brillo de un par.'
];
if(G.FZ_GPMAP)G.FZ_GPMAP['e:ecos']={s:'Mueve la mano con la palanca o la cruceta',b:['Elige una carta']};
const clip=G.FZ_CLIP,previa=G.FZ_PREVIA,pista=G.FZ_PISTA;
G.FZ_CLIP=m=>m===M?'':clip?.(m);
G.FZ_PISTA=m=>m===M?{nivel:2,habilidad:'Memoria',consejo:'Digan en voz alta dónde vieron cada dibujo.'}:pista?.(m);
// Un ejemplo con los mismos naipes. Dos manos recuerdan al daruma tras
// fallar una vez, cambian sólo la segunda elección y hacen florecer el par.
function ejemplo(o){
  const zona=o.querySelector('.fz-mp-clip');if(!zona)return;
  const cv=document.createElement('canvas');
  cv.width=720;cv.height=405;cv.style='position:absolute;inset:0;width:100%;height:100%;object-fit:contain';
  cv.setAttribute('aria-label','Dos manos eligen cartas diferentes y luego encuentran los dos darumas.');
  const g=cv.getContext('2d'),ids=[0,1,2,3,1,2,0,3],cache=caras([-1,0,1,2,3]);
  const fondo=laca(0),manos=[pincel(0),pincel(2)];
  zona.replaceChildren(cv);zona.classList.remove('wait');
  const estatico=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let antes=0,t=0;
  const X=k=>171+126*(k%4),Y=k=>129+166*(k>>2);
  function ver(ms){
    if(!cv.isConnected)return;
    if(!estatico)requestAnimationFrame(ver);
    if(!estatico&&(ms-antes<40||document.hidden||window.kPause?.paused))return;
    t=estatico?8.5:(t+Math.min(100,ms-antes)*.001)%10.2;antes=ms;
    g.drawImage(fondo,0,0,720,405);g.font='900 36px system-ui';g.textAlign='center';g.textBaseline='middle';
    const bien=t>7.7;
    g.fillStyle=bien?'#fff097':'#fffeef';
    g.fillText(t<1.8?'Recuerda su lugar':t<3.7?'Elijan una cada uno':t<5.25?'Son distintos':t<7.7?'Busca otro daruma':'¡Una pareja!',360,25);
    const a=0,b=t<5.35?3:6;
    ids.forEach((id,k)=>{
      const elegido=k===a||k===b,x=X(k),y=Y(k);
      const f=t<2?1-pulso((t-1.4)/.55):elegido?(t<5.35?pulso((t-3.35)/.5)*(1-pulso((t-4.8)/.54)):pulso((t-7.26)/.47)):0;
      const w=113*Math.abs(Math.cos(f*PI));
      if(bien&&elegido){g.shadowColor='#fff7a7';g.shadowBlur=22;g.fillStyle='#fff79a';g.fillRect(x-59,y-79,118,158);}
      g.drawImage(cache.get(f>.5?id:-1),x-w/2,y-75,w,150);g.shadowBlur=0;
    });
    if(t>=1.8&&t<3.65||t>5.35&&t<7.65||estatico){
      const u=pulso((t-5.6)/1.22);
      g.drawImage(manos[0],X(a)-14,Y(a)-13,84,84);
      g.drawImage(manos[1],X(3)+(X(6)-X(3))*u-14,Y(3)+(Y(6)-Y(3))*u-13,84,84);
    }
    if(bien){
      for(let i=0;i<22;i++){
        const v=(i*.72+t*.55)%1;
        g.beginPath();g.fillStyle=i%2?'#ffc5cb':'#fff59a';
        g.ellipse(i*77%720,410-v*400,4,10,i+t*2,0,2*PI);g.fill();
      }
    }
  }
  requestAnimationFrame(ver);
}
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(m===M)ejemplo(o);
  return o;
},previa);
})(K.games);
