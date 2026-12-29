// Zōjō-ji · El invierno de las mil bufandas.
// El hilo da impulso en la tirada normal. Las entregas de toda la mesa
// se convierten en escamas de la carpa que sobrevuela la Torre de Tokio.
(() => {
'use strict';
const G=K.games;
const activar=S=>Object.values(S.mec?.hat||{}).filter(i=>i!=null).length>=3;
const iniciar=S=>({escamas:[],entregas:S.pl.map(()=>0),impulso:S.pl.map(()=>false)});
const premio=(d,i)=>d.entregas[i]?3:2;
const avance=(d,i)=>d.impulso[i]?3:2;
function plan({d,i,p,n,r,total}) {
  const fichas=premio(d,i),pasos=avance(d,i);
  const queda=r<total-1;
  return {
    titulo:'El invierno de las mil bufandas',
    texto:queda?'Cada bufanda enciende una escama y da más impulso al próximo viaje.':
      'Último viaje. ¡La carpa con vuestras bufandas volará sobre Tokio!',
    opciones:[
      {nombre:'Seguir en trineo',detalle:'Sal por el arco. Avanza '+n+' + '+pasos+' pasos.'},
      {nombre:'Entregar bufanda',detalle:'Avanza '+n+' y recibe '+fichas+' fichas.'}
    ],
    auto:p.f<6||queda&&!d.entregas[i]&&n>=3?1:0
  };
}
function resolver({d,i,ultimo},op) {
  const vuelo=ultimo?' ¡La carpa alza el vuelo!':'';
  if(op!==1){
    const pasos=avance(d,i);
    d.impulso[i]=false;
    return {titulo:'¡Salida a toda velocidad!',texto:'El trineo te da '+pasos+' pasos más.'+vuelo,pasos};
  }
  const fichas=premio(d,i);
  d.escamas.push(i);
  d.entregas[i]++;
  d.impulso[i]=true;
  return {titulo:'¡Gracias por abrigarme!',texto:'Una escama más y '+fichas+' fichas para ti.'+vuelo,fichas};
}

const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos;
const colores=['#fa4660','#4185f9','#ffa612','#12b880'];
const fondos=new WeakMap();
function suave(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);}
function oval(g,x,y,w,h,c,a=0) {
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill();
}
function trazo(g,c,w) {g.lineWidth=w;g.strokeStyle=c;g.stroke();}
function forma(g,c) {g.fillStyle=c;g.fill();}
function linea(g,p,c,w) {
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  if(w)trazo(g,c,w);else forma(g,c);
}
function grad(g,y,h,...cs) {
  const a=g.createLinearGradient(0,y,0,y+h);
  cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));
  return a;
}
function luz(g,x,y,r,c) {
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
  g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
}
function brillo(g,x,y,r,c) {
  linea(g,[x,y-r,x+.21*r,y-.19*r,x+.7*r,y,x+.21*r,y+.2*r,x,y+r,x-.2*r,y+.2*r,x-.75*r,y,x-.21*r,y-.19*r],c);
}
function torre(g) {
  g.save();g.translate(700,22);
  g.lineJoin='round';g.lineCap='round';
  const coral='#ce4759',claro='#fff3d8';
  g.fillStyle=coral;g.fillRect(-3,0,6,57);
  for(let j=0;j<3;j++){
    g.fillStyle=claro;g.fillRect(-3,7+j*15,6,7);
  }
  const curva=y=>5+Math.pow(y/255,3)*85;
  for(let j=0;j<10;j++){
    const a=50+j*21,b=a+21,c=j%4<2?coral:claro,wa=curva(a),wb=curva(b);
    for(const d of [-1,1]){
      linea(g,[wa*d,a,wb*d,b],c,6);
      linea(g,[wa*d,a,0,b,wb*d,b],c,2.6);
      linea(g,[wa*d,a,wb*d,b],claro,1.1);
    }
    if(j<8)linea(g,[0,a,0,b],c,3);
  }
  for(const y of [55,147]){
    const r=y===55?15:40;
    linea(g,[-r,y-7,r,y-7,r*.8,y+10,-r*.8,y+10],coral);
    g.fillStyle=claro;g.fillRect(-r,y-4,2*r,10);
    for(let j=-r+3;j<r;j+=6){
      g.fillStyle='#e48d62';g.fillRect(j,y-3,1.7,8);
    }
    luz(g,0,y,r*1.6,'#ffb4627e');
  }
  g.beginPath();g.moveTo(-68,237);g.quadraticCurveTo(0,146,68,237);trazo(g,coral,8);
  g.beginPath();g.moveTo(-68,234);g.quadraticCurveTo(0,143,68,234);trazo(g,claro,1.7);
  g.restore();
}
function pino(g,x,y,h) {
  g.save();g.translate(x,y);g.scale(h,h);
  g.fillStyle='#423751';g.fillRect(-.033,-.4,.066,.42);
  for(let j=0;j<4;j++){
    const a=-.68+j*.17,w=.145+.05*j;
    linea(g,[-w,a,0,a-.356,w,a,0,a+.066],'#1a4868');
    linea(g,[-w,a,0,a-.356,w,a,0,a+.008],'#b4d7ee');
    linea(g,[-w*.98,a,0,a-.356,w*.42,a-.13,-.026,a-.054],'#f8fdff');
    for(let k=-2;k<=2;k++)
      oval(g,k*w*.405,a-.009,.24*w,.03,k>0?'#badbef':'#f7fcff');
  }
  g.restore();
}
function base(g) {
  let c=fondos.get(g.canvas);if(c)return c;
  c=document.createElement('canvas');
  const escala=g.canvas.width<900?.65:1;
  c.width=960*escala;c.height=540*escala;
  const b=c.getContext('2d');if(!b)return null;
  b.scale(escala,escala);
  b.fillStyle=grad(b,0,300,'#292455','#665594','#db87aa','#ffb986');b.fillRect(0,0,960,540);
  luz(b,719,133,224,'#ffda8f94');
  for(let j=0;j<54;j++){
    const x=(j*251)%950,y=(j*79)%174;
    if(j%6)oval(b,x,y,1,1,'#fff8df');else brillo(b,x,y,4,'#fffad3');
  }
  for(let j=0;j<7;j++) {
    const y=135+j*8,x=55+j*137;
    oval(b,x,y,113,8,'#ffd4c135');oval(b,x-30,y-6,36,7,'#ffd4c132');
  }
  // Luces de las casas sobre el horizonte y tejados escalonados.
  for(let j=0;j<42;j++) {
    const x=j*24,y=203+18*cos(j*48)+12*sin(j*1.4);
    b.fillStyle=j%2?'#776698':'#605687';
    b.fillRect(x,y,25,98);
    b.fillRect(x+5,y-6,10,7);
    for(let a=0;a<6;a++)for(let l=0;l<3;l++){
      b.fillStyle=sin(j*91+a*4+l)>0?'#fed999':'#443d71';
      b.fillRect(x+4+l*7,y+6+a*9,4,5);
    }
  }
  torre(b);
  for(let j=0;j<22;j++){
    const x=j*49,y=269+cos(j*4)*6;
    pino(b,x,y,38+17*sin(j*13));
  }
  b.fillStyle=grad(b,245,295,'#ffc9bc','#d2edfd','#acccef','#729dd9');
  b.beginPath();b.moveTo(0,242);b.quadraticCurveTo(616,288,960,232);b.lineTo(960,540);b.lineTo(0,540);forma(b,b.fillStyle);
  // Reflejos fríos del cielo y la última luz cálida sobre la nieve.
  for(let j=0;j<6;j++) {
    const y=310+j*47;
    b.beginPath();b.moveTo(0,y);b.bezierCurveTo(310,y-118,641,y+92,960,y-69);
    trazo(b,j%2?'#ecf4fc96':'#839fdd49',12);
  }
  for(const d of [-1,1])for(let j=0;j<6;j++)
    pino(b,480+d*(240+j*51),268+j*12,76+j*35);
  for(let j=0;j<137;j++){
    const x=(281*j)%960,y=270+(239*j)%267;
    oval(b,x,y,1+j%3,1,'#ffffff89');
  }
  // Puerta lacada al final de la vía rápida.
  b.save();b.translate(814,272);b.scale(1.38,1);b.rotate(-.028);
  for(const dir of [-1,1]){
    b.fillStyle='#913a5e';b.fillRect(dir*50-10,-91,19,101);
    b.fillStyle='#eb5351';b.fillRect(dir*50-6,-91,13,101);
    b.fillStyle='#712349';b.fillRect(dir*50-12,-14,23,25);
    b.fillStyle='#ffe68d';b.fillRect(dir*50-12,-17,23,5);
    oval(b,dir*50,11,18,5,'#fff');
  }
  b.fillStyle='#b32c43';b.fillRect(-70,-78,140,11);
  linea(b,[-93,-109,-40,-101,40,-101,93,-109,79,-89,-79,-89],'#30234e');
  b.beginPath();b.moveTo(-90,-109);b.quadraticCurveTo(0,-95,90,-109);trazo(b,'#e3eaff',9);
  b.restore();
  fondos.set(g.canvas,c);return c;
}
// Bufanda de lana. Cada punto en V deja ver el color de la hebra inferior.
function lana(g,x,y,w,c) {
  oval(g,x,y,w,12,'#941d39');
  oval(g,x,y-5,w,11,c);
  g.beginPath();
  for(let j=-w+7;j<w-5;j+=8){
    const yy=y+1-4*(j/w)**2;
    g.moveTo(x+j-3,yy-4);g.lineTo(x+j,yy);g.lineTo(x+j+2,yy-4);
  }
  trazo(g,'#fff5c7a8',1.55);
}
function jizo(g,x,y,s,t,c,bufanda=0) {
  g.save();g.translate(x,y);g.scale(s,s);
  oval(g,0,0,72,11,'#6473aa60');
  oval(g,0,-7,63,10,'#f9fcff');
  oval(g,0,-44,49,54,grad(g,-96,90,'#e2dde3','#bfbdd1','#737caa'));
  oval(g,-13,-51,27,36,'#ddd9dc');
  linea(g,[-30,-83,28,-83,15,-32,-13,-32],c);
  // Manos juntitas y puños de piedra.
  for(const d of [-1,1]){
    oval(g,24*d,-47,14,24,'#adb2cd',d*-.56);
    oval(g,8*d,-49,8,17,'#efe7e1',d*.05);
  }
  g.save();g.translate(0,-87);g.rotate(.028*sin(t*2)+bufanda*.1);
  for(const d of [-1,1])oval(g,d*55,-18,12,17,'#a4a7c3');
  const cara=g.createRadialGradient(-15,-47,9,2,-29,67);
  cara.addColorStop(0,'#fff4e4');cara.addColorStop(.7,'#e0d9d7');cara.addColorStop(1,'#a7a6c0');
  oval(g,0,-28,57,53,cara);
  oval(g,0,-42,4,4,'#ab685a');
  for(const d of [-1,1]){
    const xx=21*d;
    g.beginPath();g.moveTo(xx-8,-23);g.quadraticCurveTo(xx,-16+5*bufanda,xx+8,-23);trazo(g,'#4e4159',3.4);
    oval(g,33*d,-11,9,5,'#f89e9c');
  }
  g.beginPath();g.moveTo(-8,-9);g.quadraticCurveTo(0,-1+7*bufanda,8,-9);trazo(g,'#654253',2.6);
  oval(g,0,-65,55,37,grad(g,-97,51,'#ff806a','#e52a47','#aa1243'));
  for(let j=-4;j<=4;j++){
    g.beginPath();g.moveTo(6*j,-95+j*j*.72);g.quadraticCurveTo(13*j,-76,11*j,-57);
    trazo(g,'#ffe0b836',3);
  }
  lana(g,0,-52,59,'#e42c47');
  oval(g,-7,-100,14,14,'#f8e8ec');oval(g,-10,-105,10,8,'#fff');
  for(let j=0;j<3;j++)oval(g,-32+j*16,-90-6*sin(j*1.4),12,5,'#f5f6ff');
  g.restore();
  if(bufanda>0){
    g.save();g.translate(0,-71);g.scale(bufanda,bufanda);
    g.beginPath();g.moveTo(18,2);g.bezierCurveTo(52,10,37,40,67,34+sin(t*6)*7);
    trazo(g,'#942842',18);trazo(g,c,14);
    lana(g,0,0,45,c);
    g.restore();
  }
  g.restore();
}
// Animación por secciones. La carpa es una manga de viento cosida con
// las bufandas de los jugadores. El tejido ondula más al acercarse a la cola.
function carpa(g,x,y,s,t,escamas,brilloFinal) {
  g.save();g.translate(x,y);g.scale(s,s);
  const onda=u=>sin(t*2.5+u*.024)*(u+170)*.056;
  const ancho=u=>45+12*cos(u/65)-Math.max(0,u+8)*.21;
  const silueta=()=>{
    g.beginPath();
    for(let j=-14;j<=16;j++){const u=j*10;g.lineTo(u,onda(u)-ancho(u));}
    for(let j=16;j>=-14;j--){const u=j*10;g.lineTo(u,onda(u)+ancho(u));}
    g.closePath();
  };
  const aleta=(a,b,c,d,tono)=>{
    g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+36,b+(d-b)*.8,c,d);
    g.quadraticCurveTo(c-15,d-(d-b)*.7,a+21,b);forma(g,tono);
  };
  for(let k=0;k<3;k++){
    g.beginPath();g.moveTo(127,3*(k-1)+onda(127));
    g.bezierCurveTo(175,36*(k-1),199,40*sin(t*3+k),284+13*k,43*(k-1)+sin(t*4)*20);
    trazo(g,['#ff7575','#fff6d2','#79f4de'][k],6);
  }
  aleta(65,-12,120,-71+onda(120),'#df3857');
  const col=onda(164);
  for(const d of [-1,1]){
    linea(g,[132,col,128,col+d*21,221,onda(221)+d*56,199,onda(210)+d*22,188,onda(210)],'#e33857');
    linea(g,[149,col+d*12,213,onda(214)+d*45,176,onda(180)+d*14],'#ff9966');
  }
  silueta();forma(g,grad(g,-56,115,'#ff8764','#d63858','#8e214a'));trazo(g,'#ffe2ae',2.7);
  g.save();silueta();g.clip();
  // Cuatro columnas de tres escamas, una por cada entrega posible.
  for(let j=3;j>=0;j--)for(let f=0;f<3;f++){
    const index=j*3+f,dueno=escamas[index],u=-45+j*50;
    const v=onda(u)+(f-1)*ancho(u)*.67;
    const r=ancho(u)*.38;
    const nuevo=dueno!=null&&index===escamas.length-1;
    g.save();g.translate(u,v);
    g.beginPath();g.moveTo(-13,-r);g.quadraticCurveTo(46,-r-4,47,0);
    g.quadraticCurveTo(46,r+3,-13,r);g.closePath();
    forma(g,dueno==null?'#843656':colores[dueno]);trazo(g,dueno==null?'#eb7669':'#fff3b0',2.5);
    if(dueno!=null){
      oval(g,10,-r*.3,20,3,'#fff9c28c');
      brillo(g,24,0,r*.9,'#fff2b2');
      if(nuevo&&brilloFinal)luz(g,22,0,46,'#fff0b2ea');
    }else oval(g,17,-1,10,2,'#b85c67');
    g.restore();
  }
  linea(g,[-97,-60,-47,-62,-68,63,-93,62],'#ffeda3');
  g.restore();
  const Y=onda(-140);
  oval(g,-139,Y,14,ancho(-140)+2,'#ffe0a5');oval(g,-140,Y,9,ancho(-140)-4,'#561845');
  oval(g,-101,Y-7,22,22,'#60355c');oval(g,-101,Y-7,19,19,'#fff8df');
  oval(g,-105,Y-7,14,14,'#162449');oval(g,-109,Y-11,6,6,'#fff');
  oval(g,-94,Y+22,12,5,'#ff9b85');
  aleta(-69,Y+18,2,68+onda(-10),'#ff7b53');
  g.beginPath();g.moveTo(-139,Y+30);g.quadraticCurveTo(-114,Y+68,-65,Y+59+sin(t*2)*9);
  trazo(g,'#ffe6b6',3.3);g.restore();
}
// El trineo recorre exactamente la bifurcación dibujada sobre la nieve.
function ruta(alta,q) {
  if(q<.26)return [130+634*q,382-24*sin(q*PI/.52)];
  const f=(q-.26)/.74;
  return [130+634*q+(alta?54*suave(f):0),alta?358-98*suave(f):358+136*suave(f)-11*sin(2*PI*f)];
}
function hilo(g,alta,t,fase) {
  g.save();g.lineCap='round';g.lineJoin='round';
  g.beginPath();
  for(let j=0;j<=48;j++) {
    const q=fase*j/48,[x,y]=ruta(alta,q);
    g.lineTo(x,y);
  }
  trazo(g,'#6b69a04a',24);trazo(g,'#fffaff',20);trazo(g,'#ba2a61',13);trazo(g,'#f84355',10);
  g.setLineDash([4,11]);g.lineDashOffset=-t*25;trazo(g,'#ffba90',3);g.setLineDash([]);
  for(let j=0;j<5;j++) {
    const q=(j*.136+t*.11)%.68+.32;
    if(q>fase)continue;
    const [x,y]=ruta(alta,q);
    brillo(g,x,y,8+sin(t*3+j)*2,'#fff9c5');
  }
  g.restore();
}
function trineo(g,v,q,arriba) {
  const [x,y]=ruta(arriba,q),s=arriba?1.1-q*.50:1.1-q*.15;
  g.save();g.translate(x,y);
  const [a,b]=ruta(arriba,q+.01),inclinacion=Math.atan2(b-y,a-x);
  g.rotate(inclinacion*.8);g.scale(s,s);
  oval(g,0,4,71,10,'#4353a851');
  g.lineCap='round';g.lineJoin='round';
  for(const d of [-1,1])linea(g,[39*d,-5,36*d,-22],'#743346',7);
  g.beginPath();g.moveTo(-70,-3);g.lineTo(55,-3);g.quadraticCurveTo(81,-3,80,-24);
  trazo(g,'#703448',8);trazo(g,'#ffe293',3);
  linea(g,[-54,-23,44,-23,63,-35], '#822745',16);
  linea(g,[-54,-24,44,-24,63,-36], '#ef3651',11);
  linea(g,[-54,-29,44,-29,63,-41], '#ffd68a',3);
  for(let j=0;j<6;j++)oval(g,-45+j*16,-23,2.3,2.3,'#ffde8b');
  if(v.d.impulso[v.i]||v.resultado?.pasos===3) {
    for(let j=0;j<3;j++)brillo(g,-33+j*33,-23,7,'#fff5ab');
  }
  // La ficha se mantiene erguida aunque cambie la inclinación del trineo.
  g.translate(0,-70);g.rotate(-inclinacion*.8);
  v.retrato(0,0,44,v.i);
  g.restore();
}
function pintar(g,v) {
  const {i,r,t,op,d,fase}=v;
  const entrada=fase==='entrada',res=fase==='resolver',fin=res&&v.ultimo;
  const k=entrada?suave(v.u*1.18):1,av=res?suave(v.u*1.43):0;
  const entrega=res&&op===1,abrigo=entrega?suave((v.u-.36)*2.7):0;
  const salir=fin?suave((v.u-.22)*1.4):0;
  g.save();g.lineJoin='round';
  const f=base(g);
  if(f)g.drawImage(f,0,0,960,540);
  else{g.fillStyle='#acaed4';g.fillRect(0,0,960,540);}
  luz(g,700,24,24,'#ff9152b3');
  oval(g,700,24,3,3,sin(5*t)>.45?'#fffdf6':'#ff8361');
  // Tres jizō al pie de la vía. El hilo se desenrolla desde sus gorros.
  for(let j=0;j<3;j++) {
    const x=236+86*j,y=304+4*sin(j);
    jizo(g,x,y,.53+.04*j,t+j,['#ff455c','#3287f4','#ff9a2c'][j]);
    if(entrada){
      g.beginPath();g.moveTo(x,y-94);g.quadraticCurveTo(313,231,294,358);
      trazo(g,'#d92a4b',3);
    }
  }
  hilo(g,true,t,k);
  hilo(g,false,t,k);
  if(entrada&&k<1){
    for(const d of [true,false]){
      const [x,y]=ruta(d,k);
      luz(g,x,y,48,'#fff5b5e0');brillo(g,x,y,25,'#ffec9e');
    }
  }
  // Flecha de madera bajo la puerta. La misma flecha señala la opción rápida.
  g.save();g.translate(811,220);g.globalAlpha=1-(res&&op===0?suave((av-.68)/.2):0);
  linea(g,[-38,-10,12,-10,12,-23,42,0,12,23,12,10,-38,10],'#67273e');
  linea(g,[-34,-6,16,-6,16,-15,35,0,16,15,16,6,-34,6],'#ffde86');g.restore();
  // La puerta está al fondo. Su travesaño se vuelve luminoso al salir.
  if(res&&op===0&&av>.8){
    const h=suave((av-.8)*5);
    luz(g,817,215,83,'#fff5b3aa');
    for(let j=0;j<9;j++){
      const ang=j*2.4;
      brillo(g,817+(51+14*h)*cos(ang),211+41*sin(ang),h*(5+3*cos(t*6+j)),'#fff6cb');
    }
  }
  const c=colores[i]||colores[0];
  jizo(g,819,485,1.08,t,c,abrigo);
  if(entrega&&av>.3&&abrigo<1){
    const q=suave((av-.3)/.56);
    const [sx,sy]=ruta(false,av*.73);
    const x=sx+(819-sx)*q,y=sy-62+(472-sy)*q-76*sin(PI*q);
    lana(g,x,y,32,c);luz(g,x,y,38,'#fff4b888');
  }
  if(!entrada){
    const alto=op!==1,q=av*(alto?1:.745);
    if(av>0&&av<1){
      const [sx,sy]=ruta(alto,q);
      for(let j=0;j<18;j++){
        const p=(j*.101+v.u*3.5)%1;
        oval(g,sx-45-104*p,sy-4-26*sin(PI*p)+11*cos(3.5*j),2+(j%4),1.7+j%3,'#ffffffc5');
      }
    }
    trineo(g,v,q,alto);
  }
  if(entrega&&abrigo>0){
    for(let j=0;j<8;j++){
      const a=j*2.4,R=35+50*abrigo;
      brillo(g,820+cos(a)*R,391+sin(a)*R,4+sin(abrigo*PI)*8,'#fffbc1');
    }
  }
  // Primero se teje la pieza del jugador. En la última entrega todas las
  // escamas viajan juntas levantando la carpa sobre la torre iluminada.
  const escamas=entrega&&av<.63?d.escamas.slice(0,-1):d.escamas;
  const cx=303+306*salir+7*sin(t),cy=108-13*salir+8*sin(1.3*t);
  const escala=.73+salir*.28;
  if(salir>0){
    luz(g,664,89,181,'#ffde80b8');
    for(let j=0;j<21;j++){
      const a=j*2.38;
      brillo(g,cx+212*cos(a),cy+76*sin(a),3+7*salir,'#fff9b2');
    }
  }
  // La manga de viento está atada al extremo del hilo hasta la última
  // bifurcación. El nudo se deshace y deja que se eleve sobre la ciudad.
  if(salir<.99){
    const tx=cx-138*escala,ty=cy+2*sin(2*t);
    g.save();g.globalAlpha=1-salir;
    for(const dir of [-1,1]){
      g.beginPath();g.moveTo(tx,ty+dir*25);
      g.quadraticCurveTo(tx-23,ty+dir*16,tx-34,ty+4);
      trazo(g,'#ffe6b9',2.3);
    }
    g.beginPath();g.moveTo(tx-34,ty+4);
    g.bezierCurveTo(tx-72,ty+50,145,233,233,203);
    trazo(g,'#a52442',3.7);trazo(g,'#ff7680',1.3);
    for(const dir of [-1,1])oval(g,tx-34+dir*7,ty,8,4,'#fb3652',dir*-.5);
    oval(g,tx-34,ty+4,4.7,4.7,'#ffe083');
    g.restore();
  }
  carpa(g,cx,cy,escala,t,escamas,entrega&&abrigo>.3);
  if(entrega&&abrigo>.35&&abrigo<.98){
    const q=suave((abrigo-.35)/.6),x=819+(cx-819)*q,y=396+(cy-396)*q;
    luz(g,x,y,55,'#fffbc577');brillo(g,x,y,20,'#fffde5');
  }
  const n=v.S.st?.ahorro||v.S.st?.rescate||G.FZ_LOOK?.on===false?27:62;
  for(let j=0;j<n;j++){
    const x=(j*149+t*17+9*sin(t+j))%990-15,y=(j*131+t*(12+j%5*6))%568-14;
    oval(g,x,y,j%4+1,j%4+1,j%4===3?'#fffafa9b':'#f5ffffe8');
  }
  if(r>0)luz(g,690,138,65,'#ffd19460');
  g.restore();
}
function soltar(canvas){
  const f=fondos.get(canvas);
  if(!f)return;
  fondos.delete(canvas);f.width=f.height=1;
}
(G.FZ_SECRETOS_MAPAS ||= {}).zojoji={
  titulo:'El invierno de las mil bufandas',pista:'Regala tres gorritos a los jizō. Su lana se convertirá en una vía de trineo.',
  entrada:'¡Los tres gorros están unidos! Sigue el hilo en trineo o frena para abrigar a un jizō. Tus bufandas encienden la carpa de Tokio.',
  color:'#ffc4ce',duracion:3,activar,iniciar,plan,resolver,pintar,soltar
};
})();
