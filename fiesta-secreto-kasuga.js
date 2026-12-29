// Kasuga Taisha · El río de las constelaciones
// El paso elevado da impulso en la misma tirada. La senda de abajo
// lleva al arroyo, donde se devuelve luz a los faroles de piedra.
(() => {
'use strict';
const G=K.games;
const activar=S=>Object.values(S.mec?.lit||{}).filter(w=>w!=null).length>=3;
const iniciar=S=>({faroles:S.pl.map(()=>0)});
const impulso=n=>n<=2?3:2;
function regalo({S,d,p,i}){
  if(S.round>=S.rounds)return {nombre:'3 fichas',fichas:3};
  if(d.faroles[i]||p.items.length>=3)return {nombre:'2 fichas',fichas:2};
  return {nombre:'un dado doble',objeto:'dado2'};
}
function plan(v) {
  const {S,d,i,p,n}=v,b=regalo(v),extra=impulso(n);
  const lleno=!d.faroles[i]&&p.items.length>=3&&S.round<S.rounds;
  return {
    titulo:'El río de las constelaciones',
    texto:'¿Atajo o regalo? Cada estrella de la luna marca una ronda hasta el amanecer.',
    opciones:[
      {nombre:'Cruzar las estrellas',detalle:'Avanza '+n+' + '+extra+' pasos por el puente.'},
      {nombre:'Encender un farol',detalle:(lleno?'Bolsa llena. ':'')+'Avanza '+n+' y gana '+b.nombre+'.'}
    ],
    auto:b.objeto||p.f<4&&extra===2?1:0
  };
}
function resolver(v,op) {
  if(op!==1) {
    const pasos=impulso(v.n);
    return {titulo:'¡Por encima de los cedros!',texto:'Las estrellas te llevan '+pasos+' pasos más.',pasos};
  }
  const b=regalo(v);
  v.d.faroles[v.i]++;
  return {titulo:'¡Una nueva luz!',texto:'Las luciérnagas te dan '+b.nombre+'.',
    ...(b.objeto?{objeto:b.objeto}:{fichas:b.fichas})};
}

// Las montañas, el fondo del río y los cedros son una sola acuarela.
// La clave es el propio lienzo de esta visita. Al retirarlo se libera la capa.
const fondos=new WeakMap(), PI=Math.PI, tau=2*PI;
const sin=Math.sin,cos=Math.cos;
function suave(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);}
function degradado(g,y,h,...col) {
  const a=g.createLinearGradient(0,y,0,y+h);
  col.forEach((c,i)=>a.addColorStop(i/(col.length-1),c));return a;
}
function mancha(g,x,y,r,c) {
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
  g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
}
function oval(g,x,y,w,h,c,a=0) {
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill();
}
function trazo(g,c,w) {
  g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function linea(g,pts,c,w) {
  g.beginPath();g.moveTo(pts[0],pts[1]);
  for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);
  if(w)trazo(g,c,w);else{g.fillStyle=c;g.fill();}
}
function estrella(g,x,y,r,c) {
  linea(g,[x,y-r,x+r*.2,y-r*.21,x+r*.79,y,x+r*.2,y+r*.21,x,y+r,x-r*.2,y+r*.21,x-r*.79,y,x-r*.2,y-r*.21],c);
}
function cedro(g,x,y,h,osc,luz) {
  g.save();g.translate(x,y);g.scale(h,h);
  g.fillStyle=osc;g.fillRect(-.025,-.77,.05,.85);
  for(let j=0;j<6;j++) {
    const w=.075+j*.025,b=-.74+.12*j;
    for(const d of [-1,1]) {
      const k=d*w*(d===1?1:.95);
      linea(g,[0,b-.26,k*.54,b-.074,k,b-.01,k*.82,b-.013,k*1.12,b+.052,k*.51,b+.009,k*.64,b+.062,0,b+.015],osc);
      linea(g,[0,b-.26,k*.64,b-.057,k,b-.01,k*.4,b-.045,k*.53,b-.015,0,b-.061],luz);
    }
  }
  g.restore();
}
function farol(g,x,y,s,enc,tono,t) {
  g.save();g.translate(x,y);g.scale(s,s);
  // Dōrō octogonal de piedra con remate de loto y musgo.
  const piedra=degradado(g,-115,120,'#7286a1','#394765','#262943');
  const engaste=(w,b,h)=>{
    linea(g,[-w,b,w,b,w*.76,b-h,-w*.76,b-h],piedra);
    linea(g,[-w,b,-w*.76,b-h,w*.76,b-h,w,b-h*.65,-w*.59,b-h*.61],'#8bb7b9');
    g.fillStyle='#182039';g.fillRect(-w,b,2*w,4);
  };
  engaste(35,-3,10);
  g.fillStyle='#263654';g.fillRect(-13,-47,26,35);
  g.fillStyle='#546c8a';g.fillRect(-7,-47,15,35);
  engaste(21,-38,7);engaste(34,-49,9);
  g.fillStyle='#1a2648';g.fillRect(-24,-106,48,50);
  if(enc)mancha(g,0,-76,122,tono+'9b');
  g.fillStyle=enc?degradado(g,-112,54,tono,'#fffbc1',tono):'#21325a';
  g.fillRect(-21,-103,42,44);
  if(enc)oval(g,0,-82,13,15,'#fffdd3');
  for(const m of [-1,1]){
    g.fillStyle='#31324d';g.fillRect(m*14-2,-103,4,44);
    g.fillStyle='#787c95';g.fillRect(m*14-2,-103,1,44);
  }
  g.fillStyle='#282339';g.fillRect(-24,-68,48,3);
  g.beginPath();g.moveTo(-47,-100);g.quadraticCurveTo(-23,-103,-12,-127);
  g.lineTo(12,-127);g.quadraticCurveTo(23,-103,47,-100);
  g.lineTo(45,-94);g.lineTo(-45,-94);g.closePath();g.fillStyle=piedra;g.fill();
  linea(g,[-47,-98,-24,-106,-10,-125,6,-125,18,-109,35,-103,-30,-100],'#546b85');
  for(let m=-3;m<=3;m++)oval(g,m*10,-105-Math.max(0,17-5*Math.abs(m)),10,5,m%2?'#378876':'#559d75');
  oval(g,0,-130,12,5,'#26314a');oval(g,0,-141,9,10,'#586d81');
  oval(g,-3,-146,4,3,'#b8ded9');oval(g,0,-151,3,5,'#8990a0');
  if(enc)mancha(g,0,-79,60+4*sin(4*t),tono+'95');
  g.restore();
}
function fondo(g) {
  let c=fondos.get(g.canvas);
  if(c)return c;
  c=document.createElement('canvas');
  const escala=g.canvas.width<900?.65:1;
  c.width=960*escala;c.height=540*escala;
  const b=c.getContext('2d');
  if(!b)return null;
  b.scale(escala,escala);
  b.fillStyle=degradado(b,0,400,'#110e3a','#33306e','#9473a8','#dfa099');b.fillRect(0,0,960,540);
  mancha(b,490,124,300,'#458acd7c');
  // Nebulosa entre los cipreses y la luna.
  for(let j=0;j<155;j++){
    const x=(j*491)%960,y=(j*139)%245;
    oval(b,x,y,j%4===0?1.4:.74,j%4===0?1.4:.74,j%3?'#bce8ffb0':'#ffedb3');
  }
  for(let j=0;j<6;j++){
    const x=260+j*95, y=65+38*sin(j*5.3);
    oval(b,x,y,92,5,'#9677c830');oval(b,x+40,y+9,60,2,'#f5bce426');
  }
  for(let k=0;k<3;k++){
    b.beginPath();b.moveTo(-10,540);
    for(let j=-1;j<51;j++){
      const x=j*20,y=174+39*k+27*sin(x*.008+k*7)+18*sin(x*.029+k)+7*cos(j*4);
      b.lineTo(x,y);
    }
    b.lineTo(980,540);b.fillStyle=['#5f589a','#434784','#363966'][k];b.fill();
  }
  for(let j=0;j<49;j++)cedro(b,j*20,304+sin(j*.4)*26,50+sin(j*47)*23,'#213760','#334d73');
  b.fillStyle=degradado(b,283,260,'#274561','#111c3c','#111532');b.fillRect(0,283,960,260);
  b.beginPath();b.moveTo(403,284);
  b.bezierCurveTo(569,304,208,331,378,401);
  b.bezierCurveTo(565,487,260,468,135,540);b.lineTo(841,540);
  b.bezierCurveTo(854,444,527,453,469,384);
  b.bezierCurveTo(417,328,737,311,513,284);b.closePath();
  b.fillStyle=degradado(b,284,256,'#ae93c3','#388ab2','#22768c','#143558');b.fill();
  for(let j=0;j<65;j++) {
    const y=284+(j*131)%254;
    oval(b,421+sin(j*4)*(48+.4*(y-284)),y,5+j%20,1,'#99f7ffd0');
  }
  for(let j=0;j<25;j++){
    const x=j*40;
    if(x<344||x>597)cedro(b,x,340+24*sin(j),94+39*sin(j*8),'#122648','#214867');
  }
  for(const dir of [-1,1])for(let j=0;j<4;j++){
    cedro(b,480+dir*(310+j*54),406+sin(j*17)*40,155+j*55,'#101731','#133450');
  }
  for(let j=0;j<82;j++){
    const d=j%2?1:-1,x=480+d*(202+(j*181)%289),y=358+(j*71)%180;
    oval(b,x,y,25,12,'#142349');
    oval(b,x,y-5,23,9,j%3?'#244460':'#1b5e6b');
    oval(b,x-4,y-10,14,2.7,'#3f7981');
  }
  for(const d of [-1,1])for(let j=0;j<6;j++)
    farol(b,477+d*(123+j*51),305+6*j*j,.2+.1*j,true,'#ffac55',j);
  fondos.set(g.canvas,c);return c;
}
// Las luciérnagas ascienden en la entrada y después forman un puente.
// Las dos curvas se usan para los arcos y para situar a la ficha.
const via=(alto,q)=>[173+607*q,alto?350-215*sin(q*PI*.74)-43*q:350+54*sin(q*PI)+63*q];
function sendero(g,t,alto,k,op) {
  const brilla=op===(alto?0:1);
  g.save();
  const c=alto?'#81fcfe':'#ffc174';
  g.lineCap='round';
  const n=30;
  for(const d of [-1,1]){
    g.beginPath();
    for(let j=0;j<=n;j++){
      const q=j*k/n,[x,y]=via(alto,q);
      g.lineTo(x,y+d*(24-10*q));
    }
    trazo(g,brilla?c+'55':c+'33',12);trazo(g,c,1.5);
  }
  for(let j=0;j<=n;j++) {
    const q=j/n;
    if(q>k)break;
    const [x,y]=via(alto,q),h=24-10*q;
    g.beginPath();g.moveTo(x,y-h);g.lineTo(x,y+h);trazo(g,alto?'#abefff4a':'#fff3c039',10);
    if(j%3===0) {
      const pulso=sin(3*t+j);
      mancha(g,x,y-h,31,c+'8b');estrella(g,x,y-h,8+pulso*2,c);
      oval(g,x,y+h,2.1,2.1,'#fff5bc');
    }
  }
  g.restore();
}
// Hotaru lleva la lámpara, agita las alas y pestañea.
function hotaru(g,x,y,t,s) {
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(.13*sin(3*t));
  mancha(g,0,21,81,'#c2fd8299');
  for(const d of [-1,1]){
    oval(g,d*25,5,25,7+3*cos(19*t),'#b7ffff9c',d*-.52);
    oval(g,d*28,4,13,2,'#efffffcc',d*-.52);
    g.beginPath();g.moveTo(d*4,-16);g.quadraticCurveTo(d*6,-35,d*17,-30);trazo(g,'#543671',2);
    oval(g,d*17,-30,3,3,'#c6fd75');
  }
  oval(g,0,13,14,18,'#212d5a');oval(g,0,21,16,13,'#c7ff63');
  oval(g,-3,17,9,6,'#ffffc4');
  oval(g,0,-6,22,19,'#131c40');oval(g,0,-6,20,17,'#556e9b');
  oval(g,0,-4,18,12,'#e3fbc5');
  for(const d of [-1,1]){
    const h=sin(t*2.55)>.986?1:6;
    oval(g,d*8,-5,3.6,h,'#19152f');
    if(h>1)oval(g,d*8-1.3,-7,1.6,1.6,'#fff');
    oval(g,d*13,1,3,1.9,'#ff9d96');
  }
  g.beginPath();g.arc(0,0,3,0,PI);trazo(g,'#632e35',1.6);
  g.restore();
}
function brilloAve(g,x,y,t,k) {
  g.beginPath();g.moveTo(x-8,y+4*sin(t*5));
  g.quadraticCurveTo(x-5,y-3,x,y+3);
  g.quadraticCurveTo(x+5,y-3,x+8,y+4*sin(t*5));
  g.globalAlpha=k;trazo(g,'#4c4160',1.5);g.globalAlpha=1;
}
function pintar(g,v) {
  const {fase,d,i,t,r,op}=v, entrada=fase==='entrada',res=fase==='resolver';
  const k=entrada?suave(v.u*1.29):1, avance=res?suave(v.u*1.28):0;
  g.save();g.lineJoin='round';
  const base=fondo(g);
  if(base)g.drawImage(base,0,0,960,540);
  else {g.fillStyle='#27234e';g.fillRect(0,0,960,540);}
  const rondas=(v.total||3)-r,fin=v.ultimo&&res?suave((v.u-.36)*1.55):0;
  // El sol sustituye a la luna al cruzar el último viajero.
  if(fin){
    g.save();g.globalAlpha=fin;
    g.fillStyle=degradado(g,0,356,'#f8818a78','#ffbd7290','#f8aaaa00');
    g.fillRect(0,0,960,356);
    g.restore();
  }
  g.save();g.translate(0,34*fin);
  mancha(g,223,95,152,'#ffe9af58');
  oval(g,223,95,57,57,'#fff9d1');oval(g,225,99,49,49,'#ffe4a2');
  oval(g,211,84,46,46,'#ffefb0');
  g.globalAlpha=1-fin;
  for(let j=0;j<3;j++){
    const x=223+(j-1)*28,y=96-Math.abs(j-1)*7;
    estrella(g,x,y,14,j<rondas?'#b96346':'#d5b16f');
    if(j<rondas)estrella(g,x,y,7,'#fffbe6');
  }
  g.restore();
  for(let j=0;j<16;j++){
    const a=t*.8+j*2.1;
    estrella(g,312+j*31,64+39*sin(j*14),3.3+2*sin(a),'#fffed9');
  }
  for(let j=0;j<13;j++){
    const y=330+j*17,x=445+cos(j)*54+9*sin(t+j);
    oval(g,x,y,9+4*sin(j+t),1.2,'#f8e9b180');
  }
  const n=v.S.st?.ahorro||v.S.st?.rescate||G.FZ_LOOK?.on===false?12:22;
  for(let j=0;j<n;j++){
    const q=j/(n-1),[x,y]=via(true,q);
    const a=(1-k)*sin(j*24)*145,py=y+(1-k)*(425-y+40*sin(j*3));
    const px=x+a+6*sin(t+j),fy=py+5*cos(j+t*2);
    mancha(g,px,fy,14,'#dffb63ae');
    oval(g,px,fy,2.6,2.6,'#fbffae');
  }
  // Tres pilares de estrella a media altura dan perspectiva al puente.
  if(k>.66){
    for(const q of [.24,.45,.67]){
      const [x,y]=via(true,q),h=18-10*q;
      const a=degradado(g,y,285-y,'#90edf937','#88b5fa00');
      g.fillStyle=a;g.fillRect(x-h,y,2*h,285-y);
      g.fillStyle=a;g.fillRect(x-h,y,3,285-y);g.fillRect(x+h,y,3,285-y);
    }
  }
  sendero(g,t,false,1,res?op:-1);
  if(k>0)sendero(g,t,true,k,res?op:-1);
  // Torii en la cima y farol de la senda baja.
  g.save();g.globalAlpha=k;g.translate(787,149);
  g.fillStyle='#cf3e41';
  for(const d of [-1,1]){
    g.fillRect(42*d-6,-83,12,104);g.fillStyle='#311838';g.fillRect(42*d-7,3,14,20);
    g.fillStyle='#ff6b45';g.fillRect(42*d-6,-83,4,87);g.fillStyle='#cf3e41';
  }
  g.fillRect(-64,-63,128,9);
  g.fillStyle='#fba54c';g.fillRect(-75,-83,150,13);
  linea(g,[-81,-92,-50,-86,50,-86,81,-92,76,-81,51,-77,-51,-77,-76,-81],'#180e35');
  g.fillStyle='#452351';g.fillRect(-10,-75,20,24);estrella(g,0,-63,10,'#ffebb1');
  mancha(g,0,-23,50,'#adfff584');
  for(const d of [-1,1]){
    g.beginPath();g.moveTo(0,-52);g.quadraticCurveTo(d*22,-39,d*40,-51);trazo(g,'#eeba57',2);
    for(let j=0;j<3;j++){
      const x=d*(12+j*10);
      linea(g,[x,-46,x-3,-41,x+1,-41,x-2,-36],'#f8f3d4',2);
    }
    oval(g,42*d,-58,3,3,'#ffd475');
  }
  g.restore();
  const paso=impulso(v.n||3);
  for(let j=0;j<paso;j++)estrella(g,785+(j-(paso-1)/2)*23,125,11,'#ffffc2');
  const nuevo=res&&op===1,encendido=nuevo&&avance>.73;
  farol(g,790,441,1.16,encendido,'#ffab52',t);
  if(!encendido){
    const x=790,y=348+4*sin(t*2);
    estrella(g,x,y,14,'#fff89d');mancha(g,x,y,27,'#ffc56596');
  }
  if(!entrada){
    // Dibujo del premio real. Con bolsa llena o al acabar la partida se
    // ven las fichas, sin prometer unos dados que ya no se podrían usar.
    const don=res&&nuevo?v.resultado:regalo(v),x=879,y=349+4*sin(2*t);
    if(!res||nuevo){
      mancha(g,x,y,58,'#f6c65779');
      if(don.objeto){
        for(const m of [1,-1]){
          g.save();g.translate(x+14*m,y-10*m);g.rotate(.2*m);
          g.beginPath();if(g.roundRect)g.roundRect(-18,-17,36,38,8);else g.rect(-18,-17,36,38);
          g.fillStyle='#5b3152';g.fill();trazo(g,'#ffeb96',2.5);
          g.beginPath();if(g.roundRect)g.roundRect(-17,-18,34,35,8);else g.rect(-17,-18,34,35);
          g.fillStyle='#fffce7';g.fill();
          if(m===1)oval(g,0,0,7,7,'#e52d52');
          else for(const a of [-1,1])oval(g,7*a,7*a,4.1,4.1,'#382854');
          g.restore();
        }
      }else{
        const count=don.fichas||2;
        for(let j=0;j<count;j++){
          const X=x+(j-(count-1)/2)*19,Y=y+6*cos(j*4);
          oval(g,X,Y,17,18,'#873a39');oval(g,X,Y-2,16,16,'#ffbc27');
          oval(g,X,Y-2,13,13,'#ffe189');oval(g,X,Y-2,11,11,'#ed9e26');
          g.fillStyle='#704442';g.fillRect(X-4,Y-6,8,8);
          estrella(g,X-6,Y-13,6,'#fffbee');
        }
      }
    }
  }
  if(nuevo&&avance>.36){
    const f=suave((avance-.36)/.52),[a,b]=via(false,.824*avance);
    for(let j=0;j<6;j++){
      const z=suave(f-j*.033),x=a+(790-a)*z,y=b-30+(378-b)*z-99*sin(z*PI);
      mancha(g,x,y,24,'#ffdc7ac0');estrella(g,x,y,12-j,'#fffbaf');
    }
  }
  // La ficha se desliza por el mismo centro de la curva dibujada.
  const q=.824*avance,[x,y]=via(op!==1,q),s=1-.32*avance;
  const py=y-48*s+3*sin(3*t)-12*sin(PI*avance);
  if(!entrada){
    oval(g,x,y+10,61*s,16*s,'#0d1c4385');
    oval(g,x,y+4,56*s,12*s,'#91fff6');oval(g,x,y+2,52*s,9*s,'#477dac');
    v.retrato(x,py,49*s,i);
  }
  const guia=op===0&&res?suave((avance-.4)*2):0;
  hotaru(g,entrada?483:Math.min(x+82,718),entrada?255-69*k:py-42+guia*86+8*sin(t*3),t,entrada?1.75:s);
  // Luz devuelta en cada visita. No se apagan los faroles protectores de la ruta.
  for(let j=0;j<(d.faroles[i]||0);j++){
    const px=851+j*34,py=273-9*sin(j+t);
    mancha(g,px,py,25,'#ffdf799e');estrella(g,px,py,12,'#fff7bf');
  }
  // Quien sale recorre el puente antes de que se disperse la constelación.
  if(fin){
    for(let j=0;j<9;j++){
      const a=680+j*27,b=79+15*sin(j*23)-fin*38;
      brilloAve(g,a,b,t+j,fin);
    }
  }
  g.restore();
}
function soltar(canvas){
  const f=fondos.get(canvas);
  if(!f)return;
  fondos.delete(canvas);f.width=f.height=1;
}
(G.FZ_SECRETOS_MAPAS ||= {}).kasuga={
  titulo:'El río de las constelaciones',pista:'Enciende tres linternas distintas para que las luciérnagas tejan un puente.',
  entrada:'¡Tres faroles! Cruza el puente de las luciérnagas para avanzar más o lleva una luz al río para ganar un regalo.',
  color:'#83ede9',duracion:3,activar,iniciar,plan,resolver,pintar,soltar
};
})();
