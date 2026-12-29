// Katsuō-ji · Una aldea dentro del daruma. Comparten el progreso de las
// calles. El dado de la izquierda solo se puede recoger una vez por persona.
(() => {
'use strict';
const G=K.games;
const titulo='Las siete caras del deseo';
const pista='Cuando caiga la torre, mira dentro del gran daruma.';
const entrada='Pinta un ojo para llevarte un premio o avanzar más. Al completar siete, la aldea se cierra.';
const activar=S=>!!S.mec?.secretos?.eventos?.length;
const iniciar=S=>({caras:0,regalos:S.pl.map(()=>false)});
function oferta({S,p,d,i,n,r,total=3}){
  const vacia=S.round>=S.rounds||d.regalos[i]||p.items.length>=3;
  const regalo=vacia?{fichas:2}:{objeto:'dado2'};
  // Un impulso corto si el camino más rápido ya roza el templo.
  const cerca=S.nodes&&S.shrineAt!=null?G.FZ_MAPA?.rutas?.(S,i,p.pos)?.[S.shrineAt]?.pasos:0;
  const pasos=cerca>n?Math.min(3,cerca-n):n<=2?3:2;
  // Si la torre cayó cerca de la final, se reparten todos los ojos entre
  // los turnos que caben. Cada premio sigue costando una decisión.
  const ajuste=total<3?Math.ceil(7/(total*S.pl.length)):1;
  const doble=(S.pl.length===2&&r===0)||(n>=5&&d.caras>=3);
  const ojos=Math.min(7-d.caras,Math.max(ajuste,doble?2:1));
  return {regalo,pasos,ojos,cerca,inicio:d.caras};
}
function plan(ctx){
  const {n}=ctx,m=oferta(ctx),{regalo,pasos,ojos,cerca,inicio}=m;
  const objeto=regalo.objeto;
  const tirada=n+(n===1?' paso':' pasos');
  return {
    titulo:'Aldea de los deseos · '+inicio+'/7',
    texto:(ojos>1?'Entra y pinta '+ojos+' ojos. ':'Entra y pinta un ojo. ')+
      (ojos+inicio===7?'¡La séptima cara abrirá la salida!':'Al pintar siete, la aldea se cierra.'),
    opciones:[
      {nombre:'Puerta del cofre',detalle:(objeto?'Dado doble para después':'+2 fichas')+' y '+tirada+'.'},
      {nombre:'Puerta del templo',detalle:'Avanza '+n+' + '+pasos+' pasos.'},
      {nombre:'Seguir en el tablero',detalle:tirada+' sin pintar.'}
    ],
    auto:cerca>n&&cerca<=n+pasos?1:objeto||cerca>0&&cerca<=n?0:1,
    aldea:m
  };
}
function resolver(ctx,op){
  const {d,i,n}=ctx;
  if(d.caras>=7)return;
  if(op!==0&&op!==1)return {titulo:'Por el camino de siempre',texto:'Avanzas con tu tirada de '+n+'.'};
  const {regalo,pasos,ojos}=oferta(ctx);
  d.caras+=ojos;
  if(op===0&&regalo.objeto)d.regalos[i]=true;
  const cerrar=d.caras===7;
  const titulo=cerrar?'¡Las siete caras se inclinan!':ojos>1?'¡'+ojos+' calles nuevas!':'¡Una calle nueva!';
  const texto=op===1?'Sumas '+(pasos===1?'un paso.':pasos+' pasos.'):regalo.objeto?'Guardas un dado doble en tu bolsa.':'Ganas 2 fichas.';
  return {titulo,texto:texto+(cerrar?' La aldea se despide de todos.':' Ya tienen '+d.caras+' de 7.'),
    ...(op===1?{pasos}:regalo),...(cerrar?{cerrar:true}:{})};
}

// Aquí todas las curvas son fijas y solo varían sus transformaciones.
const moldes=new Map();
const {PI,sin,cos}=Math,dosPI=2*PI;
const crema='#fff7d2',oro='#ffd779',negro='#210f26',jade='#095457';
function suave(x){return x<=0?0:x>=1?1:x*x*(3-2*x);}
function pintar(g,v){
  const {fase,t,u,op,d}=v,apertura=fase==='entrada',fin=fase==='resolver',entro=fin&&(op===0||op===1);
  const abre=apertura?suave((u-.09)*1.31):1;
  const llega=entro?suave(u*2.4):0;
  const m=v.plan?.aldea||oferta(v);
  const total=d.caras;
  const inicio=entro?m.inicio:total;
  const tinta=entro?suave((u-.23)*2.7):0;
  const reverencia=entro&&total===7?sin(suave((u-.58)*2.48)*PI):0;
  const juego=fin&&op===2?suave(u):0;
  const degradado=(a,b,...colores)=>{
    const l=g.createLinearGradient(0,a,0,b);
    colores.forEach((c,i)=>l.addColorStop(i/(colores.length-1),c));return l;
  };
  const oval=(x,y,w,h,c,a=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,dosPI);g.fill();
  };
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const halo=(x,y,w,c)=>{
    const l=g.createRadialGradient(x,y,0,x,y,w);
    l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');rect(x-w,y-w,w*2,w*2,l);
  };
  const ruta=(d,c,b,n=2)=>{
    if(!moldes.has(d))moldes.set(d,new Path2D(d));
    const f=moldes.get(d);
    if(c){g.fillStyle=c;g.fill(f);}
    if(b){g.strokeStyle=b;g.lineWidth=n;g.stroke(f);}
  };
  const trazo=(x,y,X,Y,c,w)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  };
  const estrella=(x,y,k,c)=>{
    g.save();g.translate(x,y);g.scale(k,k);
    ruta('M0 -11Q1 -1 7 0Q1 1 0 11Q-1 1 -7 0Q-1 -1 0 -11Z',c);
    g.restore();
  };
  function flor(x,y,k,a,c){
    g.save();g.translate(x,y);g.rotate(a);
    for(let j=0;j<5;j++){oval(0,-k,k*.67,k,c);g.rotate(dosPI/5);}
    oval(0,0,.48*k,.48*k,oro);g.restore();
  }
  function farol(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k);g.rotate(sin(t*1.6+x)*.075);
    trazo(0,5,0,49,'#763433',2);rect(-1,47,3,13,oro);
    halo(0,21,44,'#ff762497');
    rect(-8,2,16,40,negro);oval(0,22,14,18,'#bd2027');
    oval(0,22,12,17,'#ff773d');oval(-2,22,8,16,'#ffea85');
    for(let i=0;i<5;i++)trazo(-11,12+i*5,11,12+i*5,'#cd472b70',1);
    g.restore();
  }
  // Los tejados se ensanchan hacia la calle, con aleros ligeramente curvos.
  function tejado(x,y,w,k){
    g.save();g.translate(x,y);g.scale(w/100,k);
    ruta('M-102 0Q-60 3 -27 -29H27Q60 3 102 0Q76 16 0 14Q-76 16 -102 0Z',
      degradado(-25,12,'#778496','#284457','#261733'),negro,3);
    for(let i=-6;i<=6;i++){
      trazo(i*4,-25,i*13,6-Math.abs(i*.7),'#adc1cf66',1);
    }
    ruta('M-102 0Q0 19 102 0',null,oro,3);
    rect(-30,-31,60,4,negro);rect(-31,-32,62,2,oro);
    for(const s of [-1,1]){
      oval(98*s,-2,4,4,oro);rect(85*s-3,6,6,8,'#da7844');
      trazo(85*s,14,85*s,20,oro,2);
    }
    g.restore();
  }
  function templo(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k);
    rect(-116,-18,232,18,'#302039');rect(-110,-19,220,4,'#ff9f58');
    for(let i=0;i<3;i++){
      const Y=-19-i*43,w=90-i*17;
      rect(-w,Y-44,2*w,44,'#5b2134');
      rect(-w,Y-36,2*w,31,degradado(Y-35,Y,'#fb6a3a','#ffe487'));
      for(let j=-6;j<=6;j++)rect(j*w/6-1,Y-38,2,34,'#9f3b2c');
      for(let j=-2;j<=2;j++){
        rect(j*w/2-4,Y-39,8,39,'#c13227');rect(j*w/2-4,Y-7,8,3,oro);
      }
      rect(-w,Y-35,2*w,4,'#db5339');rect(-w,Y-20,2*w,2,'#a33330');
      rect(-w-3,Y-6,w*2+6,4,'#ce3626');rect(-w-5,Y-2,w*2+10,2,oro);
      tejado(0,Y-40,w+53,.69);
    }
    trazo(0,-164,0,-210,negro,5);
    for(let j=0;j<6;j++)oval(0,-171-5*j,10-j,1.8,oro);
    oval(0,-207,4,5,oro);
    rect(-21,-52,42,34,negro);rect(-15,-49,30,29,'#752337');
    flor(0,-37,5,.3,oro);
    for(const s of [-1,1])farol(107*s,-46,.67);
    g.restore();
  }
  function calle(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k);
    rect(-54,-58,108,61,'#351a31');
    rect(-49,-52,98,43,degradado(-50,-4,'#c94733','#ffd064'));
    for(let i=-5;i<=5;i++)rect(9*i,-47,2,42,'#6f2738');
    rect(-50,-28,100,2,'#6f2738');rect(-9,-46,18,45,'#4d1d38');
    tejado(0,-58,73,.85);
    farol(-44,-50,.6);farol(44,-50,.6);
    g.restore();
  }
  // La máscara inicial se parte por la costura central. Los dos extremos
  // quedan como marco del pueblo que se ve en su interior.
  function mascara(s){
    g.save();g.translate(480+s*433*abre,191);g.scale(s,1);
    ruta('M0 -260C264 -260 550 -210 540 99Q515 333 0 337Z',
      degradado(-220,300,'#ff8152','#c11923','#76112b','#b82d28'),negro,8);
    ruta('M0 -226C343 -210 489 -130 498 73Q502 253 0 296Z',null,oro,6);
    ruta('M0 -123C240 -212 414 -130 419 9C424 124 225 168 0 117Z',
      degradado(-134,147,'#fff2bf','#f0b36c'),negro,11);
    ruta('M25 -101Q123 -197 339 -122Q161 -141 41 -76Q109 -90 138 -83Q52 -57 25 -44Z',negro);
    oval(185,-26,100,72,negro);oval(185,-25,94,67,crema);oval(160,-19,46,53,negro);
    oval(143,-37,12,15,crema);
    ruta('M12 40Q26 4 98 31Q59 18 12 40ZM0 71C69 77 110 18 266 63Q334 79 352 29C365 89 318 104 235 91C166 75 136 109 43 96L11 84Z',negro);
    ruta('M0 118Q35 111 77 117L39 185L25 127L0 200Z',negro);
    for(let j=0;j<5;j++)flor(123+54*j,158+30*sin(j),18,j,oro);
    g.restore();
  }
  function premio(s){
    g.save();g.translate(480+s*276,306);
    const activo=entro&&op===(s===1?1:0);
    const z=1+.07*llega*activo;
    g.scale(z,z);
    if(activo)halo(0,-19,139,'#ffe578f7');
    oval(0,59,94,15,'#3c133690');
    rect(-74,-94,148,154,negro);
    rect(-68,-93,136,154,s===1?jade:'#85273f');rect(-64,-90,128,146,s===1?'#178578':'#ac2a36');
    ruta('M-57 42V-83H57V42Z',s===1?'#074758':'#65253f',oro,3);
    for(const h of [-1,1]){
      rect(72*h-9,-99,19,156,'#6c1e30');rect(72*h-6,-99,10,152,'#db3d28');
      rect(72*h-9,34,19,10,oro);rect(72*h-9,-71,19,10,oro);
    }
    tejado(0,-105,109,1.3);
    flor(0,-104,10,t*.1,oro);
    for(let j=0;j<3;j++){
      rect(-81-j*6,48+j*6,162+j*12,6,j%2?'#802233':'#f26136');
      rect(-81-j*6,47+j*6,162+j*12,2,oro);
    }
    if(s===1){
      ruta('M-39 -53H-18V-71L8 -45L-18 -19V-36H-39Z M4 -71L32 -45L4 -19L17 -45Z',crema);
    }else if(m.regalo.objeto){
      for(let j=0;j<2;j++){
        g.save();g.translate(-13+27*j,-39-13*j);g.rotate(j?.23:-.26);
        rect(-20,-18,40,40,'#d57443');rect(-19,-20,39,38,crema);
        if(j){oval(0,0,8,8,'#b71b30');}
        else{oval(7,7,4,4,negro);oval(-7,-7,4,4,negro);}
        g.restore();
      }
    }else{
      for(let j=0;j<2;j++){
        const x=j*21-10,y=-50+j*10;
        oval(x,y,21,21,'#c25836');oval(x,y-2,19,19,oro);oval(x,y-3,14,14,'#f9a633');
        rect(x-5,y-8,10,10,'#6f312b');
      }
    }
    g.textAlign='center';g.textBaseline='middle';g.font='900 36px system-ui,sans-serif';g.fillStyle=crema;
    g.fillText(s===1?'+'+m.pasos:m.regalo.objeto?'×2':'+2',0,10);
    g.restore();
  }
  function daruma(x,y,j){
    g.save();g.translate(x,y);
    const nuevo=j>=inicio&&j<total;
    const pinta=nuevo?suave(tinta*(total-inicio)-(j-inicio)):j<inicio?1:0;
    const salto=sin(PI*pinta);
    g.translate(0,-11*salto);g.scale(1+.05*reverencia,1-.22*reverencia);
    g.rotate(.13*salto);
    oval(0,0,49,9,'#1b102a');
    if(nuevo)halo(0,-48,83,'#ffed78c2');
    ruta('M-36 -1C-59 -4 -61 -91 0 -91C61 -91 59 -4 36 -1Q0 6 -36 -1Z',
      degradado(-87,0,...(pinta>0?['#ff9752','#ec2620','#8f1234']:['#b791b7','#704374','#351f44'])),negro,4);
    oval(0,-53,42,32,negro);oval(0,-54,40,29,'#ffdc92');
    for(const h of [-1,1]){
      g.save();g.scale(h,1);
      ruta('M3 -67Q13 -83 35 -70Q21 -73 7 -63L21 -65L7 -59Z',negro);
      oval(17,-55,13,12,negro);oval(17,-55,12,11,crema);
      const k=h===1?pinta:1;
      if(k>0){
        oval(16,-55,6*k,8*k,negro);oval(14,-58,2*k,2*k,crema);
      }
      ruta('M0 -36C6 -45 29 -37 35 -46Q30 -32 0 -36Z M3 -30L15 -31L7 -21Z',negro);
      trazo(27,-18,33,-10,oro,3);
      g.restore();
    }
    flor(0,-14,6,.3,oro);
    if(nuevo&&pinta>0){
      estrella(35,-84,1+salto,crema);estrella(-28,-96,.7+salto,oro);
    }
    g.restore();
  }
  g.save();g.lineCap='round';g.lineJoin='round';
  rect(0,0,960,540,degradado(0,295,'#131237','#4a4382','#bc5981','#ffb768'));
  halo(618,108,154,'#ffba72b0');oval(618,108,70,70,'#fff3b2');
  for(let j=0;j<53;j++)estrella((132+j*343)%937,12+j*53%161,.32+.21*sin(t*2+j),crema);
  for(let j=0;j<4;j++){
    const x=196+j*198+13*sin(t*.33+j),y=61+j*31;
    oval(x,y,97,4,'#ffd9ae80');oval(x+36,y-10,37,3,'#ffc6939c');
  }
  ruta('M0 185L211 210L347 132L386 166L434 154L537 204L640 127L705 171L745 161L960 220V315H0Z','#634172');
  ruta('M0 165Q185 104 316 199T527 220Q643 152 742 193Q903 96 960 166V336H0Z','#302653');
  for(let j=0;j<46;j++){
    const x=67+j*18,y=155+56*sin(j*.09)+29*sin(j*.38);
    if(Math.abs(x-480)<96)continue;
    trazo(x,y,x,297,'#261932',6);
    for(let k=0;k<4;k++)oval(x,y+9*k,9+3*k,11,'#18243d');
  }
  rect(0,276,960,263,degradado(276,528,'#f8a14f','#86243c','#431432'));
  // Destellos bajo las fachadas en el reflejo de la pasarela lacada.
  for(let j=0;j<70;j++){
    const x=37+(j*167%876)+sin(t*.8+j)*6,y=284+j*71%132;
    if(Math.abs(x-480)<45+(y-270)*1.19)continue;
    trazo(x,y,x+5+(j*17)%31,y,j%3?'#ffcf8588':'#5d163560',j%4+1);
  }
  templo(480,281,1.1);
  // Cada ojo abre una calle iluminada. Una pequeña procesión de fachadas
  // emerge desde los laterales en perspectiva, detrás del puente.
  for(let j=0;j<total;j++){
    const a=j<inicio?1:suave(tinta*(total-inicio)-(j-inicio));
    const s=j%2?1:-1;
    g.save();g.globalAlpha=a;
    calle(480+s*(138+19*Math.floor(j/2)),250+j*12+34*(1-a),.66+j*.09);g.restore();
  }
  ruta('M442 269H518L753 476H207Z',degradado(270,456,'#ed9057','#953542','#39182f'));
  for(let j=0;j<12;j++){
    const y=2*j+j*j*1.24,w=41+y*1.09;
    trazo(480-w,273+y,480+w,273+y,'#541b2e',1+j*.15);
  }
  for(const s of [-1,1]){
    trazo(480+s*49,272,480+s*250,436,'#59213b',11);
    trazo(480+s*49,261,480+s*250,401,'#e73c1e',10);
    trazo(480+s*49,256,480+s*250,396,oro,3);
    for(let j=0;j<5;j++){
      const a=j*j*.064,x=480+s*(49+202*a),y=273+164*a;
      rect(x-6,y-31-a*19,12,34+a*19,'#ad212a');rect(x-5,y-31-a*19,4,32+a*19,'#fc6132');
      oval(x,y-31-a*19,7,7,oro);halo(x,y-31-a*19,22,'#ff9a2fa6');
    }
    premio(s);
  }
  for(let j=0;j<33;j++){
    const x=66+(j*197+t*22)%814,y=(j*67+t*27)%405;
    if(y>170&&Math.abs(Math.abs(x-480)-276)<66)continue;
    oval(x,y,3+j%3,2+j%2,j%2?'#ffc4c7':'#fe727f',t+j);
  }
  // El retrato se aproxima al portal sin ocultar su símbolo ni su importe.
  const z=1-llega*.28-juego*.36;
  const x=480+llega*(op===1?154:-154),y=342+llega*4-66*juego+11*reverencia;
  oval(x,y+z*48,64*z,11*z,'#3b0e3460');
  v.retrato?.(x,y+2*sin(t*2),53*z);
  rect(0,416,960,124,degradado(416,540,'#6d132b','#280d27'));
  rect(0,416,960,6,oro);
  rect(0,528,960,5,oro);
  for(let j=0;j<7;j++)daruma(480+(j-3)*117,518,j);
  // Un solo pincel recorre los ojos concedidos por esta visita, con un
  // gesto breve de muñeca. No se conserva material entre turnos.
  if(entro&&tinta>0&&tinta<1){
    const cursor=tinta*(total-inicio);
    const j=inicio+Math.floor(cursor),p=cursor%1,apoyo=sin(PI*p);
    const alzar=1-suave(Math.min(p,1-p)*4);
    g.save();g.translate(480+(j-3)*117+16+5*apoyo,463-11*apoyo-37*alzar);
    g.rotate(.53+.28*sin(PI*p*2));g.globalAlpha=1-alzar;
    trazo(0,-21,0,-99,negro,12);trazo(-2,-25,-2,-100,'#bc4f27',6);
    rect(-7,-33,14,14,oro);rect(-6,-25,12,4,'#a15438');
    ruta('M-6 -20Q-9 -8 0 1Q9 -6 6 -20Z',crema,negro,1.5);
    ruta('M-6 -11Q-5 -4 0 1Q6 -4 6 -14L2 -9L0 -13L-3 -9Z',negro);
    g.restore();
  }
  mascara(-1);mascara(1);
  g.restore();
}
(G.FZ_SECRETOS_MAPAS||={}).katsuoji={titulo,pista,entrada,color:'#ffbf77',duracion:3,
  activar,iniciar,plan,resolver,pintar};
})();
