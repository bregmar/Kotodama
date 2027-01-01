// El farol impostor. El oni deja una pista visual. Las respuestas permanecen
// privadas hasta que los tres detectives han votado o se ha acabado el tiempo.
(function(G){
'use strict';
const L=(a,b)=>window.KFJ?.en?b:a;
const tau=2*Math.PI;
function iniciar(equipos,cpu,azar=Math.random){
  const tres=equipos[0],uno=equipos[1][0],orden=[uno,...tres];
  const j={tres,uno,orden,fuera:new Set(),farol:true,tiro:0,trucos:0,aciertos:0,zonas:4,win:null};
  const dado=n=>Math.floor(azar()*n);
  function fase(f,seg){
    j.fase=f;j.t=0;j.limite=seg;j.eleccion=[];
  }
  // Todas las permutaciones sin puntos fijos. El destino jamás se
  // deduce de la casilla elegida por el oni.
  const viajes=[[1,0,3,2],[1,2,3,0],[1,3,0,2],[2,0,3,1],[2,3,0,1],
                [2,3,1,0],[3,0,1,2],[3,2,0,1],[3,2,1,0]];
  function barajar(){
    const fichas=[0,1,2,3,4,5,6];
    for(let i=fichas.length-1;i>0;i--){
      const k=dado(i+1);
      [fichas[k],fichas[i]]=[fichas[i],fichas[k]];
    }
    return fichas;
  }
  // Empezar buscando un cambio. En cuatro noches se ven las cuatro reglas.
  const primero=dado(2),tercero=dado(2);
  const pruebas=[primero,1-primero,2+tercero,3-tercero,dado(2)];
  function noche(){
    const regla=pruebas[j.tiro++];
    j.color=!!(regla%2);j.igual=regla>=2;
    const formas=barajar(),papeles=barajar();
    j.signos=formas.splice(0,4);j.tonos=papeles.splice(0,4);
    j.reserva=j.color?papeles:formas;
    j.intruso=-1;j.correctos=0;
    fase('elegir',5);
    if(cpu(uno))j.eleccion[uno]=dado(4);
  }
  function mezclar(){
    const orden=viajes[dado(viajes.length)];
    const elegida=j.intruso;
    j.signos=orden.map(i=>j.signos[i]);j.tonos=orden.map(i=>j.tonos[i]);
    j.intruso=orden.indexOf(elegida);
    const rasgo=j.color?j.tonos:j.signos;
    for(let i=0;i<4;i++)if((i===j.intruso)!==j.igual)rasgo[i]=j.reserva.pop();
  }
  j.participa=i=>j.fase==='elegir'?i===uno:j.fase==='votar'&&tres.includes(i);
  j.elegir=(i,k)=>{
    if(!j.participa(i)||j.eleccion[i]!=null||k<0||k>=4||!Number.isInteger(k))return false;
    j.eleccion[i]=k;return true;
  };
  const rasgo=()=>j.color?L('color','color'):L('dibujo','picture');
  j.texto=()=>j.fase==='elegir'?
      (j.igual?L('Oni, conserva un ','Oni, keep one '):L('Oni, cambia un ','Oni, change one '))+rasgo()+L(' · Trío, memoriza',' · Trio, remember'):
    j.fase==='velo'?L('¡Se mezclan los faroles!','Lantern shuffle!'):
    j.fase==='votar'?(j.igual?L('¿Qué '+rasgo()+' sigue igual?','Which '+rasgo()+' stayed the same?'):
      L('¿Qué '+rasgo()+' es nuevo?','Which '+rasgo()+' is new?')):
    j.fase==='fin'?(j.win?L('¡Gana el oni!','Oni wins!'):L('¡Gana el trío!','Trio wins!')):
    L('Farol ','Lantern ')+(j.intruso+1)+'   ·   '+j.correctos+L(' de 3 acertaron',' of 3 correct');
  j.tick=dt=>{
    j.t+=dt;
    if(j.fase==='elegir'){
      if(j.t>=j.limite){
        j.intruso=j.eleccion[uno]??dado(4);
        fase('velo',.88);
      }
    }else if(j.fase==='velo'&&j.t>=j.limite){
      mezclar();
      fase('votar',5);
      // Solo la memoria del rasgo anunciado cuenta, nunca la posición antigua.
      // Se resuelven los votos de la máquina antes de recibir los humanos.
      for(const i of tres)if(cpu(i)){
        const falla=(j.intruso+1+dado(3))%4;
        j.elegir(i,azar()<.5?j.intruso:falla);
      }
    }else if(j.fase==='votar'&&(j.t>=j.limite||j.t>=1.4&&tres.every(i=>j.eleccion[i]!=null))){
      for(const i of tres)if((j.eleccion[i]??dado(4))===j.intruso)j.correctos++;
      if(j.correctos>=2)j.aciertos++;else j.trucos++;
      fase('revelar',1.65);
    }else if(j.fase==='revelar'&&j.t>=j.limite){
      if(j.trucos===3||j.aciertos===3){j.win=Number(j.trucos===3);fase('fin',1.3)}
      else noche();
    }
    return j.fase==='fin'&&j.t>=j.limite;
  };
  noche();return j;
}
G.FZ_FAROL={iniciar};
function paisaje(T,C,sc){
  const papel=C.canvasTex(1024,576,c=>{
    const cielo=c.createLinearGradient(0,0,0,576);
    for(const [k,v] of [[0,'#110f37'],[.39,'#3a3478'],[.69,'#e17580'],[.71,'#2d3367'],[1,'#101835']])cielo.addColorStop(k,v);
    c.fillStyle=cielo;c.fillRect(0,0,1024,576);
    function sol(x,y,r,v){c.fillStyle=v;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
    for(let i=0;i<95;i++)sol(i*137%1024,23+i*109%281,.55+i%2,'#ffecbf99');
    sol(768,123,80,'#fcb57319');sol(768,123,52,'#ffe3b122');sol(768,123,38,'#fff0bd');
    for(let j=0;j<3;j++){
      c.fillStyle=['#534080','#382c5c','#27274d'][j];
      c.beginPath();c.moveTo(0,411);
      for(let x=0;x<=1024;x+=8)c.lineTo(x,302+28*j+31*Math.sin(x*.012+j)+11*Math.cos(x*.024)+6*Math.cos(x*.075));
      c.lineTo(1024,411);c.fill();
    }
    for(const x of [130,835,945]){
      for(let i=0;i<4;i++){
        const y=390-i*41,d=64-i*10;
        c.fillStyle='#271c40';c.fillRect(x-d*.61,y-36,d*1.22,48);
        for(let k=-2;k<=2;k++){c.fillStyle=k%2?'#ffaa5d':'#ffe0a1';c.fillRect(x+k*d*.20-3,y-25,6,10)}
        c.fillStyle='#151735';c.beginPath();c.moveTo(x,y-64);
        c.quadraticCurveTo(x+d*.74,y-26,x+d,y-47);c.lineTo(x+d*.8,y-32);
        c.lineTo(x-d*.8,y-32);c.lineTo(x-d,y-47);c.quadraticCurveTo(x-d*.74,y-26,x,y-64);c.fill();
        c.fillStyle='#df8c5f';c.fillRect(x-d*.8,y-32,1.6*d,2);
      }
    }
    for(let i=0;i<340;i++){
      const x=(i*197)%1024,y=412+i*71%162;
      c.fillStyle=Math.abs(x-768)<50?'#ffbc8059':i%3?'#958dfa47':'#fff1d321';c.fillRect(x,y,8+i%36,2);
    }
    for(let k=0;k<33;k++){
      const x=k*32,y=61+20*Math.sin(k*.4);
      c.fillStyle='#191436';c.fillRect(x,0,2,y);
      sol(x,y,15,'#ff72422a');sol(x,y,8,'#ff974d');sol(x-1,y,5,'#ffe398');
    }
  });
  const o=new T.Mesh(new T.PlaneGeometry(23,13),new T.MeshBasicMaterial({map:papel}));
  o.position.set(0,2,-5);sc.add(o);
}
function sello(c,k){
  const tinta='#561e38';
  c.fillStyle=tinta;c.strokeStyle=tinta;c.lineWidth=10;c.lineCap='round';
  const disco=(x,y,r,v=tinta)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=v;c.fill()};
  switch(k){
    case 0: // Flor de ciruelo
      for(let i=0;i<5;i++){c.rotate(tau/5);disco(0,-47,30)}
      disco(0,0,22,'#ffcb64');disco(0,0,10);break;
    case 1: // Cumbres nevadas
      c.beginPath();c.moveTo(-83,51);c.lineTo(-13,-65);c.lineTo(15,-65);c.lineTo(83,51);c.fill();
      c.fillStyle='#fff1b2';c.beginPath();c.moveTo(-34,-31);c.lineTo(35,-31);c.lineTo(18,-9);c.lineTo(1,-22);c.lineTo(-14,-6);c.fill();break;
    case 2: // Portal
      for(const x of [-45,33])c.fillRect(x,-48,12,113);
      c.fillRect(-68,-18,136,12);c.fillRect(-6,-47,12,34);
      c.beginPath();c.moveTo(-74,-59);c.quadraticCurveTo(0,-40,74,-59);c.stroke();break;
    case 3: // Abanico
      c.beginPath();c.moveTo(0,49);c.arc(0,49,111,-2.4,-.74);c.fill();
      for(let i=-2;i<=2;i++){c.save();c.translate(0,49);c.rotate(i*.31);c.fillStyle='#ffda89';c.fillRect(-2,-91,4,88);c.restore()}
      disco(0,49,12);break;
    case 4: // Luna
      disco(0,0,69);disco(25,-17,56,'#ffeab1');break;
    case 5: // Mariposa
      for(const s of [-1,1]){disco(41*s,-28,35);disco(32*s,33,26)}
      c.fillRect(-7,-49,14,111);break;
    case 6: // Estrella
      c.beginPath();
      for(let i=0;i<10;i++){
        const a=tau*i/10,r=i%2?35:81;
        c.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
      }
      c.closePath();c.fill();break;
  }
}
// Reutilizar los mismos triángulos del papel para imprimir el motivo.
// Las dos capas comparten posición y escala. El sesgo de profundidad
// distingue la tinta de la superficie sin separarlas en el espacio.
function medallon(T,forma){
  const geo=forma.clone(),p=geo.attributes.position,uv=geo.attributes.uv;
  const indice=forma.index.array,frente=[];
  for(let n=0;n<p.count;n++){
    uv.setXY(n,.5+p.getX(n)/1.53,.5+p.getY(n)*1.24/1.53);
  }
  for(let k=0;k<indice.length;k+=3){
    const a=indice[k],b=indice[k+1],c=indice[k+2];
    if(p.getZ(a)>0&&p.getZ(b)>0&&p.getZ(c)>0)frente.push(a,b,c);
  }
  geo.setIndex(frente);
  return geo;
}
function procesion(T,C,sc,j){
  paisaje(T,C,sc);
  const papel=['#e32325','#00715e','#bb358f','#194cc9','#f19f05','#51228f','#09b2c7'];
  const laca=new T.MeshStandardMaterial({color:0x421b36,roughness:.52});
  const bronce=new T.MeshStandardMaterial({color:0xffbe5e,roughness:.36});
  const sellos=Array.from({length:7},(_,k)=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,map:C.canvasTex(192,192,c=>{
    c.translate(96,96);
    c.fillStyle='#ffeab1';c.beginPath();c.arc(0,0,95,0,tau);c.fill();
    c.strokeStyle='#a83525';c.lineWidth=3;c.beginPath();c.arc(0,0,89,0,tau);c.stroke();
    c.scale(.9,.9);sello(c,k);
  })}));
  const forma=new T.SphereGeometry(1.19,28,20),aro=new T.CylinderGeometry(.68,.68,.18,24);
  const cuerda=new T.CylinderGeometry(.029,.029,3.1,6),fleco=new T.CylinderGeometry(.055,.15,.40,10);
  const centro=medallon(T,forma);
  // Una textura por color para toda la partida. Cada color tiene
  // también una cenefa de uno a siete rombos que viaja con él.
  const mapas=papel.map((tono,indice)=>{
    const mapa=C.canvasTex(256,256,c=>{
      const luz=c.createLinearGradient(0,0,0,256);
      for(const [u,b] of [[0,'#381a34'],[.16,tono],[.47,tono],[.81,tono],[1,'#361831']])luz.addColorStop(u,b);
      c.fillStyle=luz;c.fillRect(0,0,256,256);
      for(let h=0;h<256;h+=9){
        c.fillStyle='#44132880';c.fillRect(0,h,256,1.6);c.fillStyle='#fff1a948';c.fillRect(0,h+2,256,1);
      }
      for(const y of [62,191]){
        c.fillStyle='#ffcf69';c.fillRect(0,y-7,256,2);c.fillRect(0,y+7,256,2);
        for(let x=0;x<=256;x+=12){c.save();c.translate(x,y);c.rotate(.785);c.fillRect(-3,-3,6,6);c.restore()}
      }
      c.fillStyle='#fff8ce';
      for(let n=0;n<=indice;n++){
        c.save();c.translate(64+(n-indice/2)*7,180);c.rotate(tau/8);c.fillRect(-2.2,-2.2,4.4,4.4);c.restore();
      }
    });
    return mapa;
  });
  const piezas=Array.from({length:4},(_,i)=>{
    const bastidor=new T.Group();sc.add(bastidor);
    const montar=(geo,mat,y,z=0)=>{
      const o=new T.Mesh(geo,mat);o.position.set(0,y,z);bastidor.add(o);return o;
    };
    const luz=new T.MeshBasicMaterial({map:mapas[j.tonos[i]]});
    montar(cuerda,bronce,2.79);
    const papel=montar(forma,luz,0);papel.scale.y=1.24;
    for(const k of [-1,1]){
      montar(aro,laca,k*1.28);montar(aro,bronce,k*1.18).scale.set(1.09,.24,1.09);
    }
    montar(fleco,bronce,-1.56);
    const cara=montar(centro,sellos[j.signos[i]],0);
    cara.scale.copy(papel.scale);
    cara.rotation.y=papel.rotation.y=Math.atan2((1.5-i)*3.1,10.15);
    return {bastidor,luz,cara};
  });
  sc.background=new T.Color(0x17112d);
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return t=>{
    const apagado=j.fase==='velo',cortina=apagado?Math.min(1,j.t*4,(.88-j.t)*4):0;
    for(let i=0;i<4;i++){
      const {bastidor,luz,cara}=piezas[i];
      const premio=(j.fase==='revelar'||j.fase==='fin')&&j.intruso===i;
      const salto=premio?(j.fase==='fin'?1:Math.min(1,j.t*3)):0;
      const u=quieto?0:salto*salto*(3-2*salto);
      const onda=quieto?0:Math.sin(t*1.62+i*1.2);
      bastidor.position.set((i-1.5)*3.1,2.35+.08*onda+.32*u,.32*u);
      bastidor.rotation.z=.045*onda;
      const k=premio?1.18:1;
      luz.map=mapas[j.tonos[i]];
      luz.color.setScalar(apagado?Math.max(0,1-6*j.t):k);
      if(apagado&&!quieto)bastidor.position.y+=.24*cortina;
      cara.visible=!apagado;
      cara.material=sellos[j.signos[i]];
    }
  };
}
async function jugar(S){
  const C=G.FZK,st=S.st,j=iniciar(S.teams,i=>G.FZ_CPU(S.pl[i]));
  const sc=st.newScene('#16112c','#422254','#e89973');st.setScene(sc);
  const mostrar=procesion(THREE,C,sc,j);
  st.camAt.set(0,2,0);st.camT.set(0,2,10.15);
  st.camP.copy(st.camT);st._la?.copy(st.camAt);
  let ui;
  try{
    mostrar(0);await C.countdown();
    st._fzGo=true;ui=G.FZ_COMETA.controles(S,j);
    await G.FZM.runLoop(st,(t,dt)=>{
      if(j.fase==='votar'&&(j.trucos===2||j.aciertos===2)&&j.t<j.limite-1.2&&j.t+dt>=j.limite-1.2)
        st.toma?.preparar(1350);
      const antes=j.fase,fin=j.tick(dt);
      mostrar(t);ui.pintar();
      if(antes!==j.fase){
        if(j.fase==='velo')C.sfx.whoosh();
        if(j.fase==='votar')C.sfx.coin();
        if(j.fase==='votar'&&(j.trucos===2||j.aciertos===2))st.toma?.preparar(1550);
        if(j.fase==='revelar'){
          if(j.trucos===3||j.aciertos===3)st.toma?.cerrar(540);
          for(const i of j.orden)st.grada?.dar(i,(i===j.uno)===(j.correctos<2)?'alegria':'pena');
          st.burst(new THREE.Vector3((j.intruso-1.5)*3.1,2.75,1.35),['#fff6ce','#ffb550','#ffa188'],16,{spd:2});
          C.sfx.land();
        }
        if(j.fase==='fin')C.sfx.fan();
      }
      return fin;
    });
    return {win:j.win,sc:[j.aciertos,j.trucos]};
  }finally{ui?.quitar();st._fzGo=false}
}
const juego=G.FZ_TEAM.farolFalso={e:'灯',sz:['3v1'],noFace:true,noFit:true,noDress:true,ownEnd:true,
  n:L('El farol impostor','The Impostor Lantern'),
  d:L('Memoriza los dibujos o los colores. Los faroles se mezclan. Gana quien llegue a tres puntos.','Remember pictures or colors. The lanterns shuffle. First to three wins.'),
  how:()=>L('Pulsa el botón de la posición nueva. Los rombos también indican el color.','Press the button below the new position. Diamonds also show color.'),
  run:jugar};
const {FZ_COMO_BANDOS:bandos,FZ_CLIP:clip,FZ_PREVIA:previa,FZ_PISTA:pista}=G;
G.FZ_COMO_BANDOS=(m,tp)=>m!==juego?bandos?.(m,tp):[
  {side:1,role:'Oni',html:L('Elige el único que cambia o el que sigue igual. Si engañas a dos, sumas un punto.','Pick the only one to change or stay the same. Fool two to score.')},
  {side:0,role:L('Detectives','Detectives'),html:L('Busquen el dibujo o color nuevo, o el único que se repite. Voten donde está ahora. Dos aciertos dan un punto.','Find the new picture or color, or the only repeat. Vote for its new spot. Two correct votes score a point.')}];
G.FZ_CLIP=m=>m===juego?'':clip?.(m);
G.FZ_PISTA=m=>m===juego?{nivel:1,habilidad:L('Memoria','Memory'),consejo:m.d}:pista?.(m);
if(G.FZ_GPMAP)G.FZ_GPMAP['e:farolFalso']={b:['1','2','3','4'],p:['L','D','U','R']};
if(previa)G.FZ_PREVIA=Object.assign(function(m,...args){
  const o=previa(m,...args);
  if(m===juego){
    const z=o.querySelector('.fz-mp-clip');
    if(z){z.classList.remove('wait');z.innerHTML='<img style="width:100%;height:100%;object-fit:cover" src="img/fiesta/fotos/e-farolFalso.jpg" alt="">'}
  }
  return o;
},previa);
})(K.games);
