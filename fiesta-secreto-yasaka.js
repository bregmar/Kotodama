// Namba Yasaka · Teatro de sombras. Cada giro deja el escenario que verá
// el siguiente jugador. El eco del dado anterior nunca sustituye al actual.
(() => {
'use strict';
const G=K.games;
const titulo='El teatro dentro del león';
const pista='Escucha el segundo rugido. Tu sombra sabe el camino.';
const entrada='Antes de tirar, tu sombra repite tu último dado. Gira el teatro si prefieres el premio de la otra palanca.';
const activar=S=>new Set(S.mec?.secretos?.eventos||[]).size>=2;
const iniciar=()=>({giro:false});
function escena({prev,d}){
  const eco=Math.max(1,Math.floor(prev||1));
  const lado=eco%2?0:1;
  const pasos=eco<=2?3:2, fichas=eco>=5?3:2;
  return {eco,lado,pasos,fichas,giro:d.giro};
}
function plan(ctx){
  const e=escena(ctx),{S,p}=ctx;
  const lado=e.lado?'derecha':'izquierda';
  const opciones=[0,1].map(op=>{
    const avanza=e.lado===(+e.giro^op);
    return {nombre:op?'Girar el teatro':'Seguir la sombra',
      detalle:avanza?'+'+e.pasos+' pasos al dado':'+'+e.fichas+' fichas'};
  });
  const ahorrar=p.f<(G.FZ_PRECIO_SELLO?.(S,ctx.i)||20);
  return {titulo:'La palanca '+lado,
    texto:'Tu sombra repite el '+e.eco+'. Si giras el teatro, los premios cambian de sitio para todos.',
    opciones,auto:e.lado^+e.giro^+ahorrar,escena:e};
}
function resolver(ctx,op){
  if(op!==0&&op!==1)return;
  const {d}=ctx,e=escena(ctx);
  if(op)d.giro=!d.giro;
  return e.lado===+d.giro?
    {titulo:'El puente se despliega',texto:'Tu dado avanza '+e.pasos+' pasos más.',pasos:e.pasos}:
    {titulo:'El cofre de la luna',texto:'Ganas '+e.fichas+' fichas y tiras tu dado.',fichas:e.fichas};
}

// Solo hay moldes fijos. La flecha oscila cambiando su transformación,
// sin acumular coordenadas de animación en la caché.
const moldes=new Map();
function molde(p){
  if(!moldes.has(p))moldes.set(p,new Path2D(p));
  return moldes.get(p);
}
const {PI,sin,cos}=Math, tau=PI*2;
const oro='#ffe494',tinta='#122134',sombra='#241832',crema='#fff7d6';
const suavizar=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// Siluetas de papel recortado por especie. El brazo y los pies oscilan en
// sentidos opuestos, sin estirar el recorte ni desdibujar la zancada.
function marioneta(g,pj,x,y,k,dir,t,paso){
  g.save();g.translate(x,y);g.scale(dir*k,k);g.lineCap='round';
  g.fillStyle=tinta;g.strokeStyle=tinta;
  const oval=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill();};
  const ruta=d=>g.fill(molde(d));
  const asta=(x,y,X,Y,w)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.stroke();};
  const ave=['grulla','tengu','fenix'].includes(pj);
  const gato=['neko','kitsune','komaa','komaun','inoshishi'].includes(pj);
  const dragon=pj==='ryu'||pj==='hakuryu';
  const a=sin(t)*paso, b=cos(t)*paso;
  if(pj==='tanuki')oval(-23,-19,12,21,-.76);
  if(pj==='monje')asta(21,-4,24,-57,4);
  if(pj==='hakuryu')ruta('M-11 -4Q-44 -17 -43 -44L-33 -32L-34 -47L-19 -34Z');
  if(gato||dragon){
    g.save();g.translate(-10,-17);g.rotate(.17*sin(t*.51));
    ruta(pj==='neko'?'M3 0Q-29 5 -30 -16C-34 -33 -11 -36 -15 -24Q-21 -18 -22 -25C-30 -10 -18 -6 3 -8Z':
      'M0 0Q-30 4 -40 -32Q-35 -29 -34 -39Q-17 -17 -14 -28Q-5 -23 0 0Z');
    g.restore();
  }
  for(const s of [-1,1]){
    const px=s*(8+7*a),py=-4-Math.max(0,6*s*b);
    asta(s*6,-17,px,py,8);oval(px+1,py,7,4);
    asta(s*10,-29,s*19-a*6,-19+s*b*5,8);oval(s*19-a*6,-19+s*b*5,6,6);
  }
  oval(0,-23,pj==='zumian'?21:15,16);
  if(pj==='geisha'||pj==='samurai'||pj==='tengu')ruta('M-11 -31L-23 -9Q0 -4 22 -9L11 -34Z');
  g.translate(1,-48-2*Math.abs(a));g.rotate(.04*sin(t));
  oval(0,0,24,21);
  if(gato){
    for(const s of [-1,1]){
      g.save();g.scale(s,1);
      if(pj==='komaa'||pj==='komaun'){
        oval(21,-12,8,10);oval(14,-19,8,9);oval(22,-1,6,7);
      }else ruta(pj==='kitsune'?'M5 -13Q18 -36 28 -37L23 -4Z':'M7 -13L22 -29L24 -3Z');
      g.restore();
    }
    if(pj==='inoshishi'){oval(24,3,8,7);ruta('M20 9Q30 10 32 0Q35 15 20 15Z');}
  }else if(dragon){
    for(const s of [-1,1]){
      asta(10*s,-14,17*s,-32,6);asta(15*s,-24,23*s,-28,5);
      oval(24*s,-9,11,5,-.53*s);
    }
    oval(21,6,11,9);
  }else if(ave||pj==='kappa'){
    ruta('M19 -6Q30 -8 33 4L16 6Z');
    if(pj==='kappa'){asta(-3,-14,0,-29,4);oval(5,-28,10,5,-.41);}
    if(pj==='fenix')ruta('M-18 -8Q-42 -14 -35 -35Q-31 -20 -16 -26L-21 -41Q6 -37 12 -11Z');
    if(pj==='tengu'){oval(0,-22,7,5);asta(-20,-28,-20,-5,2);}
    if(pj==='grulla')oval(-3,-18,14,8);
  }else if(pj==='monje'){
    ruta('M-32 -9L-2 -32L34 -9Q3 -4 -32 -9Z');
    oval(23,-10,5,5);
  }else if(pj==='tanuki'){
    oval(-15,-17,9,10);oval(15,-17,9,10);oval(22,6,7,6);
  }else if(pj==='raijin'){
    g.beginPath();g.arc(-2,8,32,0,tau);g.lineWidth=4;g.stroke();
    for(let i=0;i<5;i++)oval(-2+32*cos(PI*i/4),8-32*sin(PI*i/4),7,7);
  }else if(pj==='kodama'){
    asta(0,-13,-3,-33,4);oval(-12,-33,13,6,.41);oval(6,-34,12,6,-.7);
  }else if(pj==='samurai'){
    ruta('M-28 5L-30 -7L-23 -11Q-10 -41 20 -17L31 -6L28 3Z M-15 -17L-20 -38L-3 -23L14 -41L12 -14Z');
    asta(-20,11,-31,33,4);
  }else if(pj==='geisha'||pj==='zumian'){
    oval(-5,-20,11,8);
    if(pj==='geisha'){asta(-16,-24,15,-16,3);oval(-17,-25,5,5);}
  }else if(pj==='buda'){
    for(let j=0;j<8;j++)oval(21*cos(PI*j/7),-19*sin(PI*j/7),6,6);
  }else{oval(-22,1,6,7);oval(21,1,6,7);}
  g.fillStyle='#ffe4a8';oval(3,-2,2.6,3.3);oval(17,-2,2.6,3.3);
  if(pj==='komaa')oval(15,8,5,4);
  if(pj==='komaun')oval(15,8,5,1);
  g.restore();
}
// Colores pigmentados y bordes dorados del teatro. Los símbolos de los
// premios se leen tanto por el dibujo como por la cantidad.
function pintar(g,v){
  const {t,u,fase,op}=v;
  const e=v.plan?.escena||escena(v),inicio=fase==='entrada',salida=fase==='resolver';
  const giro=salida&&op===1?suavizar(u*2.52):0;
  const abre=inicio?suavizar(u*1.62):1, paso=salida?suavizar((u-(op===1?.37:.09))*(op===1?2.45:1.48)):0;
  const pulsa=salida?suavizar((u-.65)*4):0;
  const lado=e.lado?1:-1;
  const grad=(y,h,...c)=>{
    const l=g.createLinearGradient(0,y,0,h);c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));return l;
  };
  function oval(x,y,a,b,c,r=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill();
  }
  function brilla(x,y,r,c){
    const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');
    oval(x,y,r,r,l);
  }
  function forma(p,c,b,w=2){
    const z=molde(p);
    if(c){g.fillStyle=c;g.fill(z);}
    if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(z);}
  }
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  function trazo(x,y,X,Y,c,w=2){
    g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  }
  function flor(x,y,r,c,ang){
    for(let i=0;i<5;i++){
      const a=ang+i*tau/5;
      oval(x+cos(a)*r*.6,y+sin(a)*r*.6,r*.57,r*.37,c,a);
    }
    oval(x,y,r*.24,r*.24,oro);
  }
  function letrero(x,y,n){
    g.font='900 37px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=7;g.strokeStyle=sombra;g.strokeText(n,x,y);g.fillStyle=crema;g.fillText(n,x,y);
  }
  g.save();g.lineJoin='round';g.lineCap='round';
  rect(0,0,960,540,grad(0,540,'#211830','#682349','#250f2d'));
  // Pliegues superpuestos del abanico de seda.
  for(let j=0;j<27;j++){
    const x=38*j;
    rect(x,0,26,540,'#ffab6018');rect(x,0,5,540,'#ffb45116');
  }
  const borde=grad(0,165,'#247f79','#054853','#1a2a36');
  const brillo=grad(0,151,'#b7ffbd','#38c191','#075660');
  const laton=grad(20,175,'#fff2a8','#e4a840','#ac5531');
  // El escenario se ve a través de la boca. Las nubes pasan delante de
  // la luna y las capas de montes se desplazan al cambiar de decorado.
  const boca=molde('M110 491L112 254Q116 144 276 137H684Q843 144 848 254L850 491Z');
  g.save();g.clip(boca);
  rect(110,134,741,350,grad(146,452,'#ac4561','#fcb171','#fff0b4','#eb7764'));
  for(let i=0;i<42;i++){
    const x=110+i*18;
    rect(x,140,1,279,'#bc6b552c');
  }
  const lunaX=480+sin(t*.26)*9+sin(PI*giro)*69;
  brilla(lunaX,289,208,'#fffdaa99');oval(lunaX,290,84,84,'#fffacf');
  for(let j=0;j<7;j++){
    const x=114+(j*173+t*(j%2?5:9))%807;
    const y=205+23*(j%4);
    trazo(x-73,y,x+42,y,'#ffe8b19c',7);trazo(x-25,y+7,x+72,y+7,'#ffe8b181',4);
  }
  for(let n=0;n<2;n++){
    g.beginPath();g.moveTo(11,419);
    for(let i=-2;i<29;i++){
      const x=68+i*34+sin(PI*giro)*(17+24*n);
      const y=314+n*46+27*cos(i*.69+n)+11*sin(i*1.61+n*.66);
      g.lineTo(x,y);
    }
    g.lineTo(960,419);g.closePath();g.fillStyle=['#d16c5c','#903e50'][n];g.fill();
  }
  for(let j=0;j<3;j++){
    g.save();g.translate(328+j*36+sin(t*.7+j)*5,240+j*9+sin(t+j)*7);
    g.scale(.69+j*.12,.69+j*.12);
    forma('M-18 -5Q-5 -4 0 3Q3 -6 19 -10Q8 -1 1 7Q-6 0 -18 -5Z','#6b3742');
    g.restore();
  }
  // Estanque de Osaka, edificios recortados y pagoda.
  rect(102,363,760,64,grad(363,426,'#ef8e63','#ffc977','#ad4b57'));
  for(let j=0;j<27;j++){
    const x=154+(j*121%646)+sin(t*.85+j)*8;
    trazo(x,368+(j*29%49),x+6+22*(j%3),368+(j*29%49),'#ffdf9977',3);
  }
  g.save();g.translate(656+sin(PI*giro)*28,366);
  trazo(0,-144,0,-64,'#643047',3);
  for(let j=0;j<4;j++){
    const y=-25*j,k=1-j*.108;
    g.save();g.translate(0,y);g.scale(k,.94);
    rect(-31,-23,62,24,'#713148');
    for(let h=-2;h<=2;h++)rect(h*10-3,-20,6,12,'#ffbe77');
    forma('M-56 -28Q-32 -25 0 -48Q27 -25 56 -28L40 -18H-40Z','#532c46');
    g.restore();
  }
  g.restore();
  for(const h of [-1,1]){
    g.save();g.translate(480,0);g.scale(h,1);
    for(let j=0;j<9;j++){
      const x=210+19*j, y=369-sin(j*.83)*14;
      trazo(x,367,x,y-42,'#5e2943',4);
      oval(x+4,y-43,23,8,'#723744');oval(x-5,y-53,17,9,'#502440');
    }
    // El telón de papel se recoge desde el centro sin dejar agujeros.
    const ancho=1-abre;
    g.translate(356,0);g.scale(1+ancho*1.52,1);g.translate(-356,0);
    forma('M110 122H410V445H323Q287 321 314 259Q237 240 110 122Z',grad(130,440,'#741831','#ef3e36','#671630'),oro,6);
    for(let j=0;j<5;j++)forma('M'+(157+j*40)+' 136Q301 258 354 242',null,j%2?'#891c2b':'#ff7050',8);
    trazo(312,252,376,247,'#fcd684',11);trazo(312,255,376,250,'#944329',3);
    g.restore();
  }
  g.restore();
  // Escenario de madera y cierre inferior del telón.
  rect(0,421,960,119,grad(421,540,'#ffd481','#be512e','#53162c'));
  for(let j=-12;j<=12;j++)trazo(480+j*39,421,480+j*55,490,'#6d3335',2);
  for(let j=0;j<3;j++)rect(0,437+j*21,960,2,'#803543');
  rect(0,487,960,53,'#522136');rect(0,487,960,7,oro);rect(0,496,960,5,'#aa5230');
  for(let j=0;j<24;j++)flor(16+40*j,520,10,'#965039',j);
  // Cabeza y melena del shishi. Cada mitad se dibuja sobre su eje local.
  g.save();g.translate(480,(1-abre)*86+sin(t*1.31)*1.5);
  forma('M-454 -14H454L422 85Q352 143 284 156Q238 201 133 182L0 156L-143 179Q-238 201 -283 156Q-356 135 -422 85Z',borde,'#572738',7);
  for(const h of [-1,1]){
    g.save();g.scale(h,1);
    forma('M344 192Q361 262 333 322Q309 399 344 474L444 488Q405 437 457 391Q501 350 456 270L473 101Z',borde,'#eab95c',6);
    for(let j=0;j<4;j++){
      g.save();g.translate(396+sin(j*4)*22,444-j*97);g.rotate(.28*sin(t*.72+j));
      forma('M-31 33Q-2 12 -33 -19Q-47 -71 10 -61Q51 -54 43 -16Q49 14 13 14Q-16 10 -8 -12Q-4 -22 9 -13',j%2?'#186466':'#177974','#efb750',7);
      forma('M-19 21Q2 9 -17 -20Q-26 -51 4 -48',null,'#58b794',6);
      g.restore();
    }
    forma('M174 109Q294 21 364 -8L440 -4Q391 66 428 153Q417 206 374 224Q381 173 294 160Z',brillo,'#194343',6);
    forma('M177 114Q272 117 313 66L293 112Q348 78 372 49Q366 116 332 130Q370 139 383 189Q356 169 268 163Z',borde,'#eabc6c',5);
    // Ojos de vidrio ámbar, pupila móvil, cejas arqueadas.
    g.save();g.translate(179,95);g.rotate(-.22);
    const parpado=1-suavizar(Math.abs(t%4.7-2.17)*6);
    g.scale(1,1-.94*parpado);
    oval(0,0,101,57,'#0b3941');oval(0,1,91,48,'#f8d778');
    oval(0,-1,82,40,'#5c282f');oval(0,-1,75,35,'#fff3c7');
    const x=-8+lado*8*h*(.5+.5*paso)+sin(t*.89)*3;
    oval(x,-1,37,37,'#ec8130');oval(x,-2,27,31,'#301e30');
    oval(x-10*h,-13,8,8,crema);oval(x+11*h,10,4,4,oro);
    g.restore();
    forma('M56 50Q119 -18 224 -4Q280 7 312 -8Q283 44 210 39Q113 44 64 90Z',brillo,'#183c32',6);
    forma('M62 57Q104 13 196 16Q242 18 265 11',null,'#fbe29a',6);
    forma('M101 149Q171 168 275 130Q325 118 353 167L330 204Q317 158 216 181Q98 211 38 162Z',grad(124,196,'#ff7150','#bc2837','#621636'),'#ffca6a',5);
    forma('M239 159Q260 179 251 224Q295 190 283 152Z',grad(148,208,'#c68055','#fffadf'), '#7f4041',3);
    forma('M67 164Q107 181 124 173L114 204Q78 204 67 164Z',crema,'#834339',4);
    g.restore();
  }
  // Morro de laca y medallón.
  forma('M-81 113Q-60 70 0 84Q62 71 81 113Q133 163 71 176Q34 189 0 173Q-43 193 -78 171Q-123 154 -81 113Z',brillo,'#174341',7);
  for(const h of [-1,1]){
    oval(51*h,141,25,15,'#10323c',-.24*h);
    oval(45*h,152,20,4,'#9af2ae',-.2*h);
  }
  oval(0,35,36,37,laton);oval(0,35,27,28,'#9e232e');flor(0,35,19,oro,t*.22);
  g.restore();
  // Faroles colgantes del proscenio.
  for(const h of [-1,1]){
    g.save();g.translate(480+h*411,136);g.rotate(h*.045*sin(t*1.92));
    trazo(0,-30,0,77,oro,4);
    brilla(0,118,87,'#ffc544aa');
    oval(0,116,38,62,'#821936');oval(0,116,34,60,grad(54,173,'#e93636','#ffce69','#d73633'));
    for(let j=-3;j<=3;j++)trazo(-31,116+13*j,31,116+13*j,'#a029345e',3);
    rect(-18,50,36,12,tinta);rect(-18,170,36,12,tinta);trazo(0,185,0,205,oro,6);
    flor(0,114,16,'#c02b2f',t*.61);
    g.restore();
  }
  // El escenario solo se ocupa al abrir el telón.
  if(inicio)g.globalAlpha=suavizar((abre-.65)/.35);
  // La palanca y el jugador permanecen fijos al intercambiar los premios.
  const yBase=447;
  for(let j=0;j<2;j++){
    const h=j?1:-1,x=480+h*208;
    const k=lado===h?pulsa:0;
    oval(x,yBase,85,11,'#4a1e35a8');
    rect(x-62,yBase-14,124,16,tinta);rect(x-61,yBase-20+k*8,122,10,oro);
    rect(x-54,yBase-25+k*8,108,12,lado===h?'#f24938':'#622e43');
    if(lado===h&&paso<.46){
      const y=390+5*sin(t*5);
      g.save();g.translate(x-21,y);
      forma('M0 0h42l-21 20Z',oro,tinta,4);g.restore();
    }
  }
  for(let j=0;j<2;j++){
    const h=(j^+e.giro)?1:-1,x=480+h*208*cos(giro*PI),y=319-70*h*sin(giro*PI);
    const elegido=(giro<.5?h:-h)===lado;
    // El cartel se aparta al llegar la sombra para dejar el premio a la vista.
    const alzar=elegido?suavizar(paso*2.5):0;
    g.save();g.translate(x-lado*77*alzar,y-62*alzar);
    g.scale(1-.09*alzar,1-.09*alzar);
    brilla(0,0,89,elegido?'#ffe456cc':'#fff0d4aa');
    oval(0,0,68,64,'#54203b');oval(0,-4,64,60,elegido?oro:'#bd8457');
    oval(0,-4,58,54,j?'#7b2947':'#07555a');oval(0,-6,53,49,j?'#ab3343':'#168678');
    if(j){
      for(let z=0;z<2;z++){
        const dx=8*z-6,dy=-18+5*z;
        oval(dx,dy,21,21,'#a45129');oval(dx,dy-2,20,19,'#ffdf57');
        oval(dx,dy-2,14,14,'#ed9a31');rect(dx-5,dy-7,10,10,'#a4552a');
      }
    }else{
      forma('M-30 -24H-14V-38L6 -17L-14 3V-10H-30Z M2 -35L23 -17L2 1L13 -17Z',crema);
    }
    letrero(0,24,'+'+(j?e.fichas:e.pasos));
    g.restore();
  }
  if(!inicio||abre>.75){
    g.save();g.globalAlpha*=1-suavizar(sin(giro*PI)*1.7);
    const x=480+lado*208*paso, y=439-9*paso-Math.abs(sin(PI*paso*5))*11;
    const pj=v.p?.c?.pj||v.S?.pl[v.i]?.c?.pj;
    oval(x,441-11*paso,44,7,'#40213980');
    marioneta(g,pj,x,y,1.01+.18*paso,lado,t*2+paso*PI*6,salida?sin(PI*paso):.12);
    // La huella y el número son una indicación de dirección, no una tirada.
    if(paso<.94){
      const largo=Math.min(e.eco,9);
      for(let j=0;j<largo;j++){
        const a=(j+1)/(largo+1),dx=480+lado*(38+122*a);
        if(a<paso)continue;
        const brilla=suavizar(1-Math.abs(a-(t*.8%1))/.22);
        oval(dx,446+4*(j%2),6+2*brilla,3.4+brilla,j%2?'#813544':'#55273b',lado*.27);
        if(brilla>.1)oval(dx,445+4*(j%2),5*brilla,2.6*brilla,oro,lado*.27);
      }
    }
    v.retrato?.(480,258,40);
    g.save();g.translate(480,314);
    oval(0,0,31,25,tinta);oval(0,-2,28,23,'#ad3743');
    letrero(0,-1,String(e.eco));
    g.restore();g.restore();
  }
  if(salida&&pulsa>0){
    g.globalAlpha=sin(pulsa*PI)*.96;
    for(let j=0;j<17;j++){
      const a=j*2.4,r=50+pulsa*141;
      flor(480+lado*208+cos(a)*r,380+sin(a)*r*.63,4+(j%5),j%2?oro:crema,a+t);
    }
  }
  g.restore();
}
(G.FZ_SECRETOS_MAPAS||={}).yasaka={titulo,pista,entrada,color:'#76e5c1',duracion:3,antes:true,
  activar,iniciar,plan,resolver,pintar};
})();
