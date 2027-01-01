// Las partidas guardadas antes de la carrera conservan la postal de pago.
(function(G){
'use strict';
const precio=6;
const puestos=new Map([[2,0],[5,1],[30,1],[11,2],[16,3],[21,4],[34,4],[25,5]]);
const circuito=[2,7,11,16,21,25];
const carrera=S=>S?.mec?.carreraDaruma===1;
const fin=S=>carrera(S)&&S.mec.ganadorDaruma!=null;
const estacion=(pos,S)=>carrera(S)?circuito.indexOf(pos):puestos.get(pos)??-1;
const falta=(S,i,n)=>!(S.mec.postales?.[i]?.tinta&(1<<n));
const metas=(S,i)=>circuito.filter((_,n)=>falta(S,i,n));
function iniciar(S){
  S.mec.carreraDaruma=1;
  S.mec.postales=S.pl.map(()=>({tinta:0,hechas:0}));
  S.pl.forEach(p=>p.lan=0);
  ronda(S);
}
// El motor usa un horizonte finito para programar eventos de varias rondas.
// La condición de salida de la carrera solo depende de la tinta.
function ronda(S){
  if(carrera(S)&&!fin(S))S.rounds=Math.max(25,S.round+8);
}
function tour(){
  return [
    {act:'wave',t:L('¡Empieza la carrera! Cada uno lleva una <b>postal en blanco</b>.','The race is on! Everyone starts with a <b>blank card</b>.')},
    {key:'goal',t:L('Pasa por los <b>seis darumas</b> en cualquier orden. El primero en completar su dibujo gana al instante.','Pass <b>six darumas</b> in any order. The first to finish the drawing wins on the spot.')},
    {key:'salida',t:L('Estampar es gratis. Los atajos pueden saltarse puestos. Mira el <b>mapa</b> antes de elegir.','Stamps are free. Shortcuts can skip stations. Check the <b>map</b> before choosing.')},
    {key:'mec',t:L('Si cae la torre, entramos en la <b>aldea de los deseos</b>. ¡Prepara el pincel!','If the tower falls, we enter the <b>Village of Wishes</b>. Get your brush ready!')}
  ];
}
const L=(a,b)=>window.KFJ?.en?b:a;
function total(n){let c=0;for(;n;n&=n-1)c++;return c}
function progreso(S,i){
  const bits=S.mec?.postales?.[i]?.tinta;
  return bits||carrera(S)?total(bits||0)+'/6':'';
}
function pintar(g,bits){
  const oro='#ebb551',tinta='#30233b',marfil='#fff4d4';
  const oval=(x,y,a,b,c)=>{
    g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill();
  };
  // El dibujo de fondo da una pista incluso si la primera estampa fue
  // una ceja o un detalle del traje.
  const capa=k=>bits&(1<<k);
  g.clearRect(0,0,360,360);
  g.lineCap='round';g.lineJoin='round';
  const cuerpo=()=>{
    g.beginPath();g.moveTo(180,22);g.bezierCurveTo(291,22,321,155,319,232);
    g.bezierCurveTo(317,318,265,332,180,332);
    g.bezierCurveTo(95,332,43,318,41,232);
    g.bezierCurveTo(39,155,69,22,180,22);g.closePath();
  };
  const lacre=g.createLinearGradient(0,31,0,330);
  lacre.addColorStop(0,'#fc5433');lacre.addColorStop(.55,'#e52a36');lacre.addColorStop(1,'#891636');
  cuerpo();g.fillStyle=capa(0)?lacre:'#ead6b4';g.fill();
  g.strokeStyle=capa(0)?'#681f37':'#c39772';g.lineWidth=7;g.stroke();
  oval(180,150,107,91,capa(1)?'#ffbd5f':'#fcf1db');
  oval(180,151,99,83,capa(1)?marfil:'#f8e9cf');
  if(capa(0)){
    g.beginPath();g.moveTo(92,77);g.quadraticCurveTo(115,39,165,36);
    g.strokeStyle='#ff9961';g.lineWidth=7;g.stroke();
  }
  for(const l of [-1,1]){
    g.save();g.translate(180,152);g.scale(l,1);
    oval(44,-1,32,32,capa(1)?'#b86b49':'#d6bd9b');oval(44,-1,28,28,'#fffdf1');
    if(capa(2)){
      g.fillStyle=tinta;g.beginPath();g.moveTo(5,-37);g.bezierCurveTo(37,-64,53,-41,80,-61);
      g.quadraticCurveTo(70,-35,51,-38);g.quadraticCurveTo(24,-32,5,-37);g.fill();
      g.lineWidth=4;g.strokeStyle=tinta;g.beginPath();g.moveTo(33,-55);g.quadraticCurveTo(53,-48,65,-64);g.stroke();
    }
    if(capa(3)){
      oval(59,30,15,7,'#fc9470');g.beginPath();g.moveTo(0,42);
      g.bezierCurveTo(14,27,43,62,69,38);g.quadraticCurveTo(46,66,0,42);
      g.fillStyle=tinta;g.fill();
    }
    if(capa(4)){
      for(let k=0;k<3;k++){
        g.save();g.translate(90+14*k,131-11*k);g.rotate(.54);
        oval(0,0,5,29-k*3,oro);g.restore();
      }
    }
    if(capa(5)){oval(42,-1,19,23,tinta);oval(40-l*6,-10,6,7,'#ffffff')}
    g.restore();
  }
  if(capa(3)){oval(180,176,12,6,'#c25647');oval(180,210,16,4,tinta)}
  if(capa(4)){
    oval(180,278,42,41,'#701836');oval(180,278,37,37,oro);
    oval(180,278,32,32,'#fff1ac');
    for(let a=0;a<5;a++)oval(180+Math.sin(a*1.257)*15,278+Math.cos(a*1.257)*15,10,10,'#ac2939');
    oval(180,278,7,7,oro);
  }
}
// Dos dibujos estáticos. Solo se desplaza el mango de laca en el fotograma.
function mango(g){
  const oval=(y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(90,y,w,h,0,0,Math.PI*2);g.fill()};
  g.fillStyle='#401435';g.fillRect(16,116,148,34);
  oval(150,74,19,'#45132c');oval(144,72,18,'#e9a344');
  oval(139,72,18,'#a11930');oval(117,74,23,'#f5bf54');
  oval(113,71,22,'#b92238');oval(111,63,18,'#e84a39');
  oval(105,38,14,'#761637');oval(103,33,12,'#ffda83');
  g.fillStyle='#84152b';g.fillRect(66,49,48,52);
  g.fillStyle='#d53537';g.fillRect(73,49,26,53);
  oval(99,24,8,'#a71b29');oval(67,30,9,'#e3a753');
  oval(43,39,34,'#611335');oval(39,36,32,'#ce2331');
  oval(31,29,24,'#ee4939');oval(24,20,14,'#ff8056');oval(20,11,6,'#fff7cf');
}
async function estampar(A,p,bits,n,fin){
  const ov=document.getElementById('fzov');if(!ov||A.S.st.dead)return;
  const tarjeta=document.createElement('div');tarjeta.className='kt-postal kt-carrera';
  tarjeta.innerHTML='<canvas width="360" height="360"></canvas><b></b><strong></strong><canvas class="kt-lacre" width="180" height="180"></canvas>';
  const [cv,b,c,m]=tarjeta.children,g=cv.getContext('2d');
  const cuenta=v=>b.textContent=p.name+' · '+total(v)+'/6';
  const previo=bits&~(1<<n);
  cuenta(previo);pintar(g,previo);mango(m.getContext('2d'));
  c.textContent=L('Estación ','Station ')+(n+1);
  ov.appendChild(tarjeta);
  let impacto=false;
  const mover=k=>{
    if(A.S.st.dead)return;
    const t=Math.max(0,(k-.49)/.51);
    const alto=k<.46?1-(k/.46)**3:t*(2-t);
    m.style.transform='translateY('+(-8.8*alto)+'vw) rotate('+(-12*alto)+'deg)';
    m.style.opacity=String(Math.max(0,Math.min(1,k*8,(1-k)*5)));
    if(!impacto&&k>=.46){
      impacto=true;pintar(g,bits);cuenta(bits);A.sfx.coin();
      if(fin){c.textContent=L('¡Daruma completo!','Daruma complete!');A.sfx.fan();if(p.obj)A.act(p.obj,'cheer',1)}
    }
  };
  try{
    mover(0);
    if(A.S.st.tween)await A.S.st.tween(820,mover,k=>k);
    mover(1);
    if(!A.S.st.dead)await A.sleep(fin?1650:460);
  }finally{tarjeta.remove()}
}
async function muestra(A,p,bits,n,fin){
  const ov=document.getElementById('fzov');if(!ov)return;
  const tarjeta=document.createElement('div');tarjeta.className='kt-postal';
  tarjeta.innerHTML='<canvas width="360" height="360"></canvas><b></b><strong></strong>';
  const [cv,b,c]=tarjeta.children;
  pintar(cv.getContext('2d'),bits);
  b.textContent=p.name+' · '+total(bits)+'/6';
  c.textContent=fin?L('+1 goshuin','+1 temple stamp'):L('Estación ','Station ')+(n+1);
  ov.appendChild(tarjeta);
  try{
    if(fin){A.sfx.fan();if(p.obj)A.act(p.obj,'cheer',1)}
    else A.sfx.coin();
    await A.sleep(fin?1650:710);
  }finally{tarjeta.remove()}
}
async function pasar(A,i){
  const S=A.S,p=S.pl[i],k=estacion(p.pos,S);
  if(k<0||G.FZ_BOARDS[S.bi]?.id!=='katsuoji'||S.st.dead)return;
  const todas=S.mec.postales??={};
  const q=todas[i]??={tinta:0,hechas:0};
  if(q.tinta&(1<<k))return;
  if(carrera(S)){
    if(fin(S))return;
    q.tinta|=1<<k;
    p.lan=total(q.tinta);
    if(q.tinta===63){
      q.hechas=1;S.mec.ganadorDaruma=i;
      S.rounds=S.round;S.premiosFin=[];
      K.partidas?.auto?.('fz',S,{ph:'podio'});
    }
    A.hud();
    return estampar(A,p,q.tinta,k,fin(S));
  }
  if(!q.tinta){
    if(p.f<precio||q.oferta===S.round||k!==0&&k!==3)return;
    q.oferta=S.round;
    const si=A.human(i)?(await A.ask(
      L('<h3>La postal de Katsuō-ji</h3><p>Pasa por las seis estaciones para dibujar tu daruma. Cada postal completa suma un goshuin al marcador. Cualquier camino sirve.</p>',
        '<h3>The Katsuō-ji postcard</h3><p>Pass six stations to draw your daruma. Each full card adds a temple stamp to your score. Any path works.</p>'),
      [L('Ahora no','Not now'),L('Comprar por 6 fichas','Buy for 6 coins')]))===1:p.f>=precio+4;
    if(!si||G._fz()!==S||S.st.dead||S.pl[i]!==p||p.f<precio)return;
    A.addF(i,-precio,'sello');p.sx.lost-=precio;p.sx.spent+=precio;
  }
  const bits=q.tinta|(1<<k),completa=bits===63;
  q.tinta=completa?0:bits;
  if(completa){
    q.hechas++;p.lan++;q.oferta=S.round;
  }
  A.hud();
  await muestra(A,p,bits,k,completa);
}
G.FZ_POSTAL={estacion,progreso,pasar,pintar,carrera,fin,metas,falta,ronda,iniciar,tour};
})(K.games);
