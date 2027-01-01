// Gran Teatro Kabuki. Las bocas del plato son fijas. Sólo se mueven los
// enlaces del interior para que ni las fichas ni los sellos cambien de sitio.
(function(G){
'use strict';
const L=(a,b)=>window.KFJ?.en?b:a,pi=Math.PI;
const bi=G.FZ_BOARDS.length,M=G.FZ_MECA;
const actos=[
 L('Cada tres rondas gira el escenario. Las trampillas suben al palco y la pasarela da fichas.','The stage turns every three rounds. Trapdoors lead to the balcony and the runway pays coins.'),
 L('Pasen por tres marcas de maquillaje distintas para abrir la obra de tinta.','Pass three different face paint marks to open the ink act.'),
 L('Hasta cinco rondas. Un aplauso por pisar maquillaje cada ronda y dos por ganar el minijuego. Quien más reúna gana un goshuin.','Up to five rounds. One clap for visiting paint each round and two for winning the minigame. Most claps wins a goshuin.')
];
G.FZ_BOARDS.push({
 id:'kabuki',n:L('Gran Teatro Kabuki','Grand Kabuki Theatre'),kanji:'歌舞伎',emb:'舞',city:L('Tokio · Ginza','Tokyo · Ginza'),
 dato:L('El hanamichi es la pasarela que cruza el patio de butacas. Por ella aparecen los actores a pocos pasos del público.','The hanamichi is a runway through the audience. Actors make their entrance just steps from the spectators.'),
 nophoto:true,map:'img/fiesta/maps/kabuki.webp',sky:['#21152e','#64324a','#fca46b'],ground:0x982d26,accent:0xcc2b37,diff:3,d:actos[0],rules:actos
});
const rank=G.FZ_RANK;
G.FZ_RANK=k=>k===bi?0:rank?rank(k):k;
const pintura=[2,8,13,19,25,29,32,35],trampas=[4,20],camerinos=[11,26],pasarela=[38,39];
G.FZ_LAYOUT[bi]=()=>{
  const N=[],tile=(x,z,k,nx,y=0)=>N.push({x,z,k,nx,y});
  // Anillo de 32 casillas. Las dos entradas están frente a frente.
  const tipos='start blue item red evt vs blue shop item blue prz evt blue item red blue shrine blue shop item evt red blue vs blue item evt blue prz item red blue'.split(' ');
  for(let i=0;i<32;i++){
    const a=i*pi/16;
    tile(15.3*Math.sin(a),12.5*Math.cos(a),tipos[i],[(i+1)%32]);
  }
  N[0].nx.push(32);N[16].nx.push(34);
  tile(0,8.8,'item',[33]);tile(0,4.6,'blue',[36]);
  tile(0,-8.8,'blue',[35]);tile(0,-4.6,'item',[40]);
  tile(4.6,0,'blue',[37]);tile(9.9,0,'shop',[8]);
  // El hanamichi elevado permite salir por el lateral del palco.
  tile(-18.3,-6,'evt',[39],1.25);tile(-18.3,-2.8,'evt',[24],1.25);
  tile(-4.6,0,'red',[41]);tile(-9.9,0,'prz',[24]);
  N[21].nx.push(38);
  return {N,start:0,shrine:16};
};
function conexiones(S,v){
  const n=S.nodes;
  n[33].nx=[v?40:36];n[35].nx=[v?36:40];
  S.prv=n.map(()=>[]);n.forEach((x,k)=>x.nx.forEach(j=>S.prv[j].push(k)));
}
function refrescar(S){
  const t=S.mec.teatro,x=S.tablas;
  if(!t)return;
  conexiones(S,t.giro);
  if(!x)return;
  x.plato.rotation.y=t.giro*pi/2;
  x.tinta.visible=t.activo;x.normal.visible=!t.activo;
  for(const [i,f] of x.focos)f.visible=t.activo||!t.vistas.includes(i);
}
function sumar(A,i,n){
  const S=A.S,t=S.mec.teatro;
  if(!t.activo||!n)return;
  t.puntos[i]+=n;A.act(S.pl[i].obj,'cheer',.9);A.hud();
}
async function visitar(i,A,at){
  const S=A.S,t=S.mec.teatro;
  if(!t)return;
  if(pasarela.includes(at)){
    if(t.paso[i]!==S.round){t.paso[i]=S.round;A.addF(i,3);A.sfx?.coin?.()}
    return;
  }
  if(!pintura.includes(at))return;
  if(t.activo){
    if(t.ultima[i]!==S.round){
      t.ultima[i]=S.round;sumar(A,i,1);
      await A.banner('<b>'+L('¡Un aplauso!','One clap!')+'</b>',800,'gold');
    }
  }else if(!t.fin&&!t.vistas.includes(at)&&t.vistas.length<3&&S.round<S.rounds){
    t.vistas.push(at);refrescar(S);A.sfx?.coin?.();A.hud();
    const siguiente=t.vistas.length===3;
    await A.banner('<b>'+L('Maquillaje','Face paint')+' '+t.vistas.length+'/3</b><small>'+
        (siguiente?L('Próxima ronda · La obra de tinta','Next round · The ink act'):actos[1])+'</small>',1550,'gold');
  }else A.addF(i,2);
}
async function camerino(i,A){
  const S=A.S,t=S.mec.teatro,p=S.pl[i];
  if(t.seguro[i]>=S.round||p.f<2||S.round>=S.rounds){A.addF(i,2);return}
  const compra=A.human(i)?await A.ask('<h3>'+L('Camerino · Maquillaje dorado','Dressing room · Gold paint')+'</h3><p>'+
    L('Paga 2 fichas. Recupera hasta 6 de la primera pérdida en rojo durante las dos próximas rondas.','Pay 2 coins. Recover up to 6 from your first red space loss in the next two rounds.')+'</p>',
    [L('Pasar','Pass'),L('Comprar · 2','Buy · 2')]):p.f>12?1:0;
  if(compra===1){t.seguro[i]=S.round+2;A.addF(i,-2);A.hud()}
}
async function cambio(A,abrir){
  const S=A.S,st=S.st,x=S.tablas;
  if(!x)return;
  const f=x.plato.rotation.y;
  const suave=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  st.look?.(new THREE.Vector3(0,1,0),12,13);
  if(abrir){
    x.actor.visible=true;x.actor.userData.act('cheer',2.1);
    x.actor.position.y=-2.9;
  }
  if(!suave)await st.tween(abrir?1580:970,q=>{
    const u=q*q*(3-2*q);
    if(abrir){
      x.actor.userData.tick(.024);x.actor.position.y=-2.9+3.1*Math.min(1,u*4)+.48*Math.sin(pi*u);
      if(q>.42){x.tinta.visible=true;x.normal.visible=false}
      x.telones.forEach((c,j)=>c.position.x=(j?1:-1)*(19-9*Math.sin(pi*u)));
    }else x.plato.rotation.y=f+u*pi/2;
  });
  x.actor.visible=false;x.telones.forEach((c,j)=>c.position.x=(j?1:-1)*19);
  refrescar(S);
}
M.defs.kabuki={
 names:{pintura:L('Maquillaje','Face paint'),palco:L('Trampilla','Trapdoor'),oro:L('Camerino','Dressing room'),flor:L('Pasarela','Runway')},
 setup(st,S){
  const ceros=()=>S.pl.map(()=>0);
  S.mec.teatro={giro:0,vistas:[],activo:false,fin:false,puntos:ceros(),ultima:ceros(),paso:ceros(),seguro:ceros()};
  for(const [ids,k,hex,letra] of [[pintura,'pintura',0xe12d68,'舞'],[trampas,'palco',0x523897,'↑'],[camerinos,'oro',0xd89028,'金'],[pasarela,'flor',0xbc3a40,'+3']]){
    for(const at of ids)M.markTile(S,at,k,hex,M.emblem('kabuki'+k,'#43112b',(c,emb,kanji)=>kanji(letra,144,'#fffdeb','#ffd159')));
  }
  refrescar(S);
 },
 refresh:refrescar,
 tour(S,P){return actos.map((t,i)=>({t,at:P([33,2,38][i]),d:11,h:8}))},
 pass:visitar,
 async land(i,A){
  const S=A.S,p=S.pl[i],at=p.pos;
  if(camerinos.includes(at))return camerino(i,A);
  if(trampas.includes(at)){
    const acepta=A.human(i)?await A.ask('<h3>'+L('¿Subes al palco?','Up to the balcony?')+'</h3><p>'+
      L('Sal por el lado izquierdo y gana 3 fichas.','Exit on the left and earn 3 coins.')+'</p>',
      [L('Quedarme','Stay'),L('Subir','Go up')]):at===20?1:0;
    if(acepta===1){await A.teleport(i,38);if(!S.st.dead&&p.pos===38)await visitar(i,A,38)}
    return;
  }
  await visitar(i,A,at);
 },
 async round(A){
  const S=A.S,t=S.mec.teatro;
  if(!t)return;
  const giro=Math.floor((S.round-1)/3)%2;
  if(giro!==t.giro){
    t.giro=giro;await cambio(A,false);
    if(S.st.dead)return;
    await A.banner('<b>'+L('¡Gira el escenario!','The stage turns!')+'</b><small>'+L('Los dos atajos cambian de salida.','Both shortcuts switch exits.')+'</small>',1450,'gold');
  }
  if(t.vistas.length===3&&!t.activo&&!t.fin){
    t.activo=true;t.hasta=Math.min(S.rounds,S.round+4);await cambio(A,true);
    if(!S.st.dead)await A.banner('<b>'+L('La obra de tinta','The ink act')+' · '+(t.hasta-S.round+1)+'</b><small>'+actos[2]+'</small>',3800,'gold');
  }
 }
};
async function cierre(A,antes){
  const S=A.S,t=S.mec.teatro;
  if(!t?.activo||t.cerrada===S.round)return;
  t.cerrada=S.round;
  S.pl.forEach((p,i)=>sumar(A,i,p.sx.mini1>antes[i]?2:0));
  if(S.round<t.hasta)return;
  t.activo=false;t.fin=true;refrescar(S);
  const max=Math.max(...t.puntos);
  if(!max)return;
  const ganan=[];
  S.pl.forEach((p,i)=>{if(t.puntos[i]===max){p.lan++;ganan.push(A.esc(p.name));A.act(p.obj,'cheer',2)}});
  A.hud();
  await A.banner('<b>'+L('Ovación · +1 goshuin','Ovation · +1 goshuin')+'</b><small>'+ganan.join(' · ')+' · '+max+'</small>',2600,'gold');
}
function estado(S,i){
  const t=S.mec?.teatro;if(!t)return '';
  if(t.activo)return L('Palmas ','Claps ')+t.puntos[i];
  return t.seguro[i]>=S.round?L('Oro','Gold'):t.fin?'':t.vistas.length+'/3';
}
function proteger(S,i,perdida){
  const t=S.mec?.teatro;
  if(!t||perdida<=0||t.seguro[i]<S.round)return 0;
  t.seguro[i]=0;return Math.min(6,perdida);
}
G.FZ_KABUKI=Object.assign(G.FZ_KABUKI||{},{cierre,estado,proteger,pintura});
})(K.games);

// Escenografía sin luces dinámicas ni reflejos en tiempo real. Los listones,
// butacas, lámparas y barandillas se agrupan por material y geometría.
(function(G){
'use strict';
const pi=Math.PI;
function lienzo(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace||'srgb';return tex;
}
function cuadro(c,tinta){
 const cielo=c.createLinearGradient(0,0,0,384);
 cielo.addColorStop(0,tinta?'#ebba82':'#362157');cielo.addColorStop(1,tinta?'#fff7de':'#ea866b');
 c.fillStyle=cielo;c.fillRect(0,0,1024,384);
 const disco=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=color;c.fill()};
 disco(521,151,102,tinta?'#c93c34':'#ffdf9e');
 for(let i=0;i<4;i++){
   c.fillStyle=(tinta?['#d6ae89','#b39779','#81635c','#35283b']:['#b9646d','#874774','#482c5a','#2a1d47'])[i];
   c.beginPath();c.moveTo(0,384);
   for(let x=0;x<=1024;x+=8)c.lineTo(x,188+i*41+34*Math.sin(i*4+x*.018)+17*Math.sin(x*.041-i));
   c.lineTo(1024,384);c.fill();
 }
 for(let i=0;i<4;i++){
   c.lineWidth=5;c.strokeStyle=tinta?'#fff3d7':'#ffce7b';
   c.beginPath();c.moveTo(162+i*159,147+i*22);c.lineTo(394+i*164,147+i*22);c.stroke();
 }
 for(let s=0;s<2;s++){
   c.save();if(s){c.translate(1024,22);c.scale(-1,.88)}
   c.strokeStyle='#2a192a';c.lineCap='round';
   for(let j=0;j<7;j++){
     const x=72+j*49,y=319-j*37;
     c.lineWidth=26-j*3;c.beginPath();c.moveTo(x-75,y+61);c.quadraticCurveTo(x+34,y+29,x,y-15);c.stroke();
     for(let i=-2;i<=2;i++){
       const a=x+i*28,b=y-19+Math.abs(i)*6;
       disco(a,b-4,26,'#e6a853');disco(a,b,26,tinta?'#323137':'#19424c');
       for(let k=1;k<7;k++){
         c.lineWidth=1.5;c.strokeStyle='#a1ac70';c.beginPath();c.moveTo(a,b+8);c.lineTo(a+23*Math.cos(k*.45),b-20*Math.sin(k*.45));c.stroke();
       }
     }
   }
   c.restore();
 }
 if(tinta){
  for(let j=0;j<4;j++)for(let x=-50;x<1100;x+=82)for(let k=0;k<5;k++){
    c.strokeStyle=k%2?'#f4ebca':'#204764';c.lineWidth=6;
    c.beginPath();c.arc(x+(j%2)*41,340+j*22,45-k*6,pi,2*pi);c.stroke();
  }
  c.save();c.translate(526,146);c.strokeStyle='#321f2a';c.lineCap='round';
  for(let i=0;i<78;i++){
    const x=i*4-156,y=38*Math.sin(i*.108);
    c.fillStyle='#1c2537';c.beginPath();c.arc(x,y,7+i*.13,0,pi*2);c.fill();
    c.fillStyle='#faf0bf';c.fillRect(x,y+2,2,4);
    if(!(i%3)){c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x-15,y-26);c.stroke()}
  }
  disco(153,36,26,'#211e33');disco(173,48,14,'#211e33');disco(159,29,5,'#ffcc52');
  for(const dy of [-1,1]){c.beginPath();c.moveTo(173,41);c.quadraticCurveTo(233,27+dy*62,230,42);c.stroke()}
  c.restore();
 }
}
// Decorado de papel recortado. Un atlas para los palcos y una sola textura
// para los cuatro biombos de suelo. Los dibujos no se repintan por cuadro.
function ornamento(c){
 const oro='#ffcb71',tinta='#26142e';
 function circulo(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 function curva(x,y,a,b,e,f,w,col){
   c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,e,f);c.stroke();
 }
 for(let i=0;i<9;i++){
   const a=(i-4)*.314;c.save();c.translate(256,379);c.rotate(a);
   c.fillStyle=['#cb2540','#eb733e','#921f37'][i%3];c.beginPath();c.moveTo(0,0);
   c.arc(0,0,225,-pi/2-.17,-pi/2+.17);c.fill();
   c.strokeStyle=oro;c.lineWidth=5;c.stroke();c.fillStyle='#673148';c.fillRect(-3,-198,6,219);
   circulo(0,-204,8,oro);c.restore();
 }
 c.save();c.translate(256,253);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  c.fillStyle=oro;c.beginPath();c.moveTo(83,-72);c.quadraticCurveTo(139,-89,151,-188);
  c.quadraticCurveTo(181,-86,118,13);c.fill();
  c.fillStyle='#f6ddae';c.beginPath();c.moveTo(-2,-136);c.quadraticCurveTo(99,-145,118,-78);
  c.quadraticCurveTo(151,60,34,142);c.lineTo(-2,142);c.fill();
  for(let k=0;k<3;k++)curva(17,20+29*k,76,0+35*k,110,-119+50*k,16-3*k,'#c32139');
  curva(23,-38,65,-91,121,-69,16,tinta);
  curva(21,-15,62,8,117,-41,13,tinta);
  curva(10,78,42,89,66,58,7,tinta);
  for(let j=0;j<3;j++)circulo(54+j*12,27-j*7,4,oro);
  c.restore();
 }
 circulo(0,-92,25,'#cc2538');circulo(0,-92,14,oro);
 curva(-31,33,0,71,31,33,13,tinta);curva(-33,95,0,111,33,95,8,'#cb2540');
 c.restore();
 for(let i=0;i<6;i++){
   c.fillStyle=i%2?'#f1954f':'#a21d36';c.fillRect(227+i*10,418,9,71-Math.abs(3-i)*6);
 }
 circulo(256,413,21,oro);circulo(256,413,12,'#9d2131');
}
function patio(c){
 const piel=['#ffca8b','#ef9f64','#fff1bd','#dd884c'],ropa=['#598b96','#923e67','#a12b42','#e4753d','#495489'];
 function ova(x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,pi*2);c.fillStyle=f;c.fill()}
 for(let fila=0;fila<3;fila++){
   const y=65+fila*79;
   c.fillStyle='#2a1b37';c.fillRect(0,y+15,1024,31);
   for(let i=0;i<14;i++){
     const k=fila*14+i;
     c.save();c.translate(i*73+38,y+6*Math.sin(k*12.7));c.rotate(.125*Math.sin(k*9));
     ova(0,34,34,34,ropa[(k*13)%5]);ova(0,-8,33,31,'#271831');
     if(k%3)ova(k%2?11:-12,-33,13,12,'#301d32');
     ova(0,0,28,24,piel[k%4]);ova(-10,-18,19,9,'#231731');
     for(const s of [-1,1]){
       ova(12*s,1,3,5,'#22172b');ova(18*s,7,5,3,'#ee784e');
       ova(25*s,22+8*Math.sin(k*s),8,9,piel[k%4]);
     }
     ova(0,11,4,k%3===0?6:2,'#7e343a');
     if(k%2)ova(22,-21,8,8,'#ffb837');
     c.restore();
   }
   c.fillStyle='#c7393b';c.fillRect(0,y+33,1024,10);c.fillStyle='#ffca68';c.fillRect(0,y+33,1024,3);
 }
}
function arbol(c){
 const rama=(x,y,u,v,a,b,g)=>{
   for(const [w,col] of [[g,'#321730'],[g*.26,'#8a4951']]){
     c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);c.stroke();
   }
 };
 rama(258,491,151,347,300,104,42);
 for(let i=0;i<14;i++){
   const x=249+160*Math.cos(i*4.4),y=75+159*(i/14)+34*Math.sin(i*13);
   rama(219,330,x,274,x,y,10);
   for(let j=0;j<25;j++){
    const a=x+70*Math.cos(j*7.3)*j/26,b=y+45*Math.sin(j*5.71);
    c.beginPath();c.arc(a,b,17+j%7,0,pi*2);c.fillStyle=['#ab294f','#e74969','#fe8590','#ffbbaf'][Math.floor(j/7)];c.fill();
    for(let l=0;l<7;l++){
      c.fillStyle=l%2?'#ffe0bc':'#d83d53';c.fillRect(a+14*Math.sin(l*4),b+15*Math.cos(l*4),4,4);
    }
   }
 }
}

function tablas(st,S){
 const T=THREE,s=st.s;
 S.groundAt=()=>0;s.userData.boardSky=true;
 if(s.fog){s.fog.color.set(0x993c41);s.fog.near=40;s.fog.far=89}
 const penumbra=lienzo(128,64,c=>{
       const a=c.createRadialGradient(64,32,0,64,32,60);
       a.addColorStop(0,'#321025cf');a.addColorStop(1,'#30102300');c.fillStyle=a;c.fillRect(0,0,128,64);
     }), planos=new Map();
 function plan(w,h,map,x,y,z,suelo){
   const key=w+'/'+h;
   if(!planos.has(key))planos.set(key,new T.PlaneGeometry(w,h));
   const o=new T.Mesh(planos.get(key),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
   o.position.set(x,y,z);if(suelo)o.rotation.x=-pi/2;s.add(o);return o;
 }
 const oro=lienzo(1024,192,c=>{
   c.fillStyle='#5a122a';c.fillRect(0,0,1024,192);
   for(let i=0;i<24;i++){
     const x=i*44;
     c.fillStyle=i%2?'#851431':'#bd2535';c.fillRect(x,0,44,192);
     for(let j=0;j<6;j++){
       c.strokeStyle='#f8b950';c.lineWidth=3;c.beginPath();c.arc(x,86,30+j*14,0,pi);c.stroke();
     }
   }
   c.fillStyle='#ffcb72';c.fillRect(0,174,1024,5);
 });
 plan(36,2,oro,0,11.8,-17,false);
 const normal=plan(35,12,lienzo(1024,384,c=>cuadro(c,false)),0,5.9,-18);
 const tinta=plan(35,12,lienzo(1024,384,c=>cuadro(c,true)),0,5.9,-18);tinta.visible=false;
 const piso=lienzo(1536,1024,c=>{
   const col=['#ab5136','#a54432','#b75638','#98422d','#c3603a'];
   for(let j=0;j<64;j++){
     c.fillStyle=col[(j*13+Math.floor(j/3))%5];c.fillRect(0,j*16,1536,16);
     c.fillStyle='#773228';c.fillRect(0,j*16,1536,1);
     for(let k=0;k<6;k++)c.fillRect((j*183)%270+k*270,j*16,1,16);
     c.fillStyle='#ffc08342';c.fillRect(0,j*16+2,1536,1);
   }
   const luz=c.createRadialGradient(768,512,100,768,512,791);
   luz.addColorStop(0,'#ffbb4e47');luz.addColorStop(1,'#230e2acf');c.fillStyle=luz;c.fillRect(0,0,1536,1024);
   c.translate(768,512);c.scale(32,32);c.lineCap='round';
   for(const d of [-1,1])for(const z of [-1,1]){
     c.save();c.translate(8*d,5*z);c.scale(d,z);
     for(let j=0;j<4;j++){
       c.fillStyle=['#482031','#e59552','#963545','#7a2d40'][j];
       c.beginPath();c.ellipse(0,0,4.24-.13*j,2.61-.12*j,.32,0,pi*2);c.fill();
     }
     for(let i=0;i<12;i++){
       c.beginPath();c.arc(2.35-i*.45,-.37*Math.sin(i*.23),1.03,0,pi);
       c.lineWidth=.045;c.strokeStyle='#f5a957';c.stroke();
     }
     c.restore();
   }
   for(const n of S.nodes){
     c.beginPath();c.ellipse(n.x+.13,n.z+.25,1.32,1.36,0,0,pi*2);c.fillStyle='#3410278c';c.fill();
   }
   S.nodes.forEach((n,i)=>n.nx.forEach(b=>{
    if(i===33||i===35||b===38||i===38)return;
    const m=S.nodes[b];
    for(const [col,w] of [['#482237',1.55],['#eab967',1.35],['#992539',1.15]]){
     c.beginPath();c.moveTo(n.x,n.z);c.lineTo(m.x,m.z);c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
   }));
   for(let i=0;i<28;i++){
    const a=i*pi/14;
    c.fillStyle='#eaa452';c.save();c.translate(13.4*Math.sin(a),10.8*Math.cos(a));c.rotate(-a);
    for(let k=0;k<5;k++){c.rotate(.4*pi);c.beginPath();c.ellipse(0,.19,.065,.12,0,0,7);c.fill()}c.restore();
   }
 });
 plan(48,32,piso,0,-.012,0,true);
 const panel=lienzo(512,512,ornamento),asientos=lienzo(1024,320,patio),flor=lienzo(512,512,arbol);
 function recorte(w,h,map,x,y,z,giro){
   const o=plan(w,h,map,x,y,z,false);o.material.alphaTest=.49;o.rotation.y=giro;return o;
 }
 for(const d of [-1,1]){
   recorte(6.6,6.6,panel,d*10,5.36,-16.95,-d*.12);
   recorte(31,5.7,asientos,d*21.7,4.75,0,-d*1.567);
   recorte(7.6,7.5,flor,d*16.2,3.75,-12.8,-d*.4);
   for(let k=0;k<2;k++){
     const t=recorte(3.56,2.85,flor,d*(k?8.2:8.1),1.45,k?5.45:-4.4,-d*.21);
     if(k)t.scale.x=-1;
     const sombra=plan(5.9,3.38,penumbra,t.position.x,.009,t.position.z,true);sombra.material.transparent=true;
   }
 }
 const plato=plan(10.9,10.9,lienzo(512,512,c=>{
   c.translate(256,256);
   for(const [r,col] of [[255,'#2c1629'],[249,'#ffc458'],[244,'#741630'],[225,'#e0a354'],[222,'#52223a']]){
    c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,pi*2);c.fill();
   }
   for(let i=0;i<40;i++){c.rotate(pi/20);c.fillStyle='#ffd490';c.fillRect(231,-3,7,6)}
   for(let i=0;i<12;i++){
    c.rotate(pi/6);c.beginPath();c.ellipse(0,52,13,38,0,0,pi*2);c.fillStyle='#c55a42';c.fill();
   }
   for(let i=0;i<2;i++){
    c.rotate(pi);
    for(const [w,col] of [[76,'#edaf4b'],[63,'#ae2a39'],[12,'#ffe298']]){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,216);c.lineTo(216,0);c.stroke();
    }
   }
 }),0,.035,0,true);
 plato.material.transparent=true;plato.material.alphaTest=.46;
 // Girar en el plano del suelo, sin inclinar el disco.
 const pivote=new T.Group();s.add(pivote);pivote.add(plato);
 const actor=G.FZ_KABUKI.actor(3.6);
 const sombra=new T.Mesh(new T.CircleGeometry(1.45,36),new T.MeshBasicMaterial({color:0x290c29,transparent:true,opacity:.38}));
 sombra.rotation.x=-pi/2;sombra.position.y=-.21;actor.add(sombra);actor.visible=false;s.add(actor);
 const focos=new Map();
 for(const i of G.FZ_KABUKI.pintura){
  const n=S.nodes[i],aro=new T.Mesh(new T.RingGeometry(1.21,1.29,32),new T.MeshBasicMaterial({color:0xffd564}));
  aro.rotation.x=-pi/2;aro.position.set(n.x,.13,n.z);s.add(aro);focos.set(i,aro);
 }
 const rayas=lienzo(256,384,c=>{
  for(let i=0;i<12;i++){
    const x=i*22,g=c.createLinearGradient(x,0,x+22,0);
    g.addColorStop(0,'#5d1029');g.addColorStop(.56,'#d52e39');g.addColorStop(1,'#7f1624');
    c.fillStyle=g;c.fillRect(x,0,22,384);
  }
  c.fillStyle='#fac45c';c.fillRect(0,341,256,4);c.fillRect(0,351,256,11);
 });
 const telones=[-1,1].map(d=>plan(9,12,rayas,d*19,6,-17.7));
 S.tablas={normal,tinta,actor,plato:pivote,focos,telones};
}
function decor(st,S){
 const T=THREE,s=st.s,tipos=new Map(),tmp=new T.Object3D();
 const brillo=0xffcb6a,negro=0x351931,laca=0xae2334;
 function pieza(x,y,z,w,h,d,color,g=0,luz=false){
   const clave=color*4+g*2+Number(luz);
   if(!tipos.has(clave))tipos.set(clave,{color,g,luz,items:[]});
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.updateMatrix();tipos.get(clave).items.push(tmp.matrix.clone());
 }
 const farol=(x,y,z)=>{
   pieza(x,y,z,.53,1.33,.53,0xff7541,1,true);
   for(let i=-1;i<=1;i+=2){
    pieza(x,y+.68*i,z,.38,.15,.38,negro,1);
    pieza(x,y+.48*i,z,.54,.064,.54,brillo,1,true);
   }
   pieza(x,y-.97,z,.08,.49,.08,brillo,1);
 };
 for(const d of [-1,1]){
   for(let k=0;k<10;k++){
     const z=k*3.18-14;
     pieza(d*20.5,2.6,z,.33,5.2,.33,laca,1);
     pieza(d*20.5,1,z,.36,.25,.36,brillo,1);
     farol(d*20.5,4.56,z);
     for(let fila=0;fila<3;fila++){
       const y=1+fila*1.1,x=d*(21.65+1.42*fila);
       pieza(x,y-.63,z,1.45,1.2,3.19,negro);
     }
   }
   for(const y of [1.2,1.64,5.3])pieza(d*20.5,y,0,.29,.16,34,y===1.64?brillo:laca);
   for(let j=0;j<4;j++)pieza(d*(14.3+j*1.22),5.6,-17.1,1,11.2,.46,[negro,laca,0x395342,laca][j]);
   for(let j=0;j<5;j++)farol(d*(1.55+j*2.66),10.6,-16.8);
   pieza(d*2.57,2.12,-16,.23,4.24,.23,laca,1);
   pieza(d*2.57,3.75,-16,.26,.28,.26,brillo,1);
 }
 for(let i=0;i<4;i++)pieza(0,11.95+i*.32,-17.7,42+i,.31,2.2+i*.35,i%2?negro:brillo);
 for(let j=0;j<3;j++)pieza(0,4.2+.3*j,-16,6.4+j*.56,.29,2,j===1?brillo:negro);
 pieza(0,3.57,-15.87,1.86,1.13,.54,brillo);
 pieza(0,3.57,-15.58,1.66,.94,.15,laca);
 for(let k=-7;k<=7;k++){
   pieza(k*.49,4.98,-14.95,.09,.15,.12,brillo,1);
   pieza(k*.49,4.51,-15.24,.16,.29,1.67,laca);
 }
 const placa=lienzo(384,192,c=>{
    c.fillStyle='#842139';c.fillRect(0,0,384,192);c.textAlign='center';c.fillStyle='#ffdc84';c.font='bold 119px serif';
    c.fillText('歌舞伎',192,142);
 });
 const cartel=new T.Mesh(new T.PlaneGeometry(1.6,.87),new T.MeshBasicMaterial({map:placa}));
 cartel.position.set(0,3.57,-15.47);s.add(cartel);
 pieza(-18.3,.55,-4.1,3,1.37,6.82,laca);
 pieza(-18.3,1.22,-4.1,3.08,.14,6.89,brillo);
 for(const {items,g,color,luz} of tipos.values()){
   const geo=g?new T.CylinderGeometry(.95,.95,1,12):new T.BoxGeometry(1,1,1);
   const m=luz?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color});
   const o=new T.InstancedMesh(geo,m,items.length);
   items.forEach((mat,i)=>o.setMatrixAt(i,mat));o.frustumCulled=false;s.add(o);
 }
}
G.FZ_SCENE.kabuki={ground:tablas,decor};
})(K.games);
