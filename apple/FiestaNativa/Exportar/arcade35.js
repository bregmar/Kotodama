// Grabados de Shibuya. La decoración usa exclusivamente el lienzo de fondo.
// Cada prueba comparte la paleta del salón y conserva su propio motivo.
(function(R){
'use strict';
const {W,H,oro,blanco,aqua,tinta,coral,circulo}=R;
const anterior=R.paisaje;
R.paisaje=(g,A)=>{
  if(!['parejas','coronas','cesta','torre','arco','setas','faros','campanas','fuegos','espejos','bancos','eco','sendas','cometas','velas','bici','merienda'].includes(A.id))anterior(g,A);
  const {id,n}=A,{r,linea,disco,aro}=g;
  if(A.veta||id==='cometa'||id==='astros')return;
  let semilla=173;
  const azar=n=>{semilla=semilla*48271%2147483647;return Math.floor(n*semilla/2147483647);};
  function sakura(x,y,violeta=false){
    const c=violeta?['#251d51','#5d3b88','#8662aa','#dba7dc']:['#451f46','#a53762','#ef697c','#ffc7a0'];
    for(let i=0;i<7;i++){
      const u=x+azar(22)-11,v=y+azar(12)-6,d=4+azar(8);
      r(u-d,v,d*2,5,c[0]);r(u-d,v-3,d*2,6,c[1]);r(u-d+1,v-5,d*2-3,4,c[2]);
      for(let j=0;j<4;j++)r(u+azar(d*2)-d,v-6+azar(5),1+azar(4),2,c[3]);
    }
  }
  function cintas(y,d,color){
    for(let i=0;i<32;i++){
      const x=azar(W),v=y+azar(d);
      r(x,v,2+azar(11),1,color);r(x-2,v+1,3,1,color);
    }
  }
  function hoja(x,y,col){
    r(x-2,y,5,1,col);r(x-1,y-1,3,3,col);r(x-2,y-2,1,2,col);r(x+2,y-2,1,2,col);r(x,y-3,1,3,col);
  }
  function bruma(y,h,col){
    const f=g.c.createLinearGradient(0,y,0,y+h);
    f.addColorStop(0,col+'00');f.addColorStop(1,col+'ac');r(0,y,W,h,f);
  }
  function pez(x,y,sg,c){
    for(let i=-7;i<=7;i++){
      const d=Math.floor(Math.sqrt(50-i*i)*.55);
      r(x+sg*i,y-d,1,2*d+1,i===3||i===-1||i===-2?c:'#f4dfc190');
    }
    r(x-10*sg,y-2,4*sg,4,c);r(x-11*sg,y-4,2*sg,8,c);r(x+4*sg,y-1,1,1,tinta);
  }
  function puesto(x,y,d,c){
    r(x-d,y,d*2,13,'#312044');r(x-d+2,y+4,d*2-4,6,'#7e364c');
    for(let j=-d+3;j<d-3;j+=5)r(x+j,y+5,3,4,'#ee9065');
    for(let j=-d;j<d;j+=4){
      r(x+j,y-3,4,6,j%8?c:'#f4bb89');r(x+j,y-1,4,2,'#5e204533');
    }
    r(x-d-2,y-4,d*2+4,2,tinta);r(x-d,y-5,d*2,1,oro);
  }
  function pinar(x,y,h){
    r(x,y-h,2,h,'#312643');
    for(let i=0;i<4;i++){
      const d=i*2+4,v=y-h+4*i;
      r(x-d,v,d*2,5,'#143448');r(x-d+1,v-1,d*2-2,2,'#317069');r(x-d+2,v-2,d*2-5,1,'#7ab183');
    }
  }
  function farol(x,y,c){
    r(x-4,y-5,9,11,'#421739');r(x-3,y-4,7,9,c);r(x-1,y-4,2,8,'#ffcf71');
    r(x-2,y-6,5,2,tinta);r(x-2,y+4,5,2,tinta);r(x,y+6,1,2,oro);
  }
// Paisajes con un horizonte propio. Estas funciones sólo se ejecutan al
// preparar la partida, antes de crear la tira de desplazamiento del salón.
function cielo(y,h,...colores){
  const cielo=g.c.createLinearGradient(0,y,0,y+h);
  colores.forEach((a,i)=>cielo.addColorStop(i/(colores.length-1),a));
  r(0,y,W,h,cielo);
}
function cerros(b,h,tono,filo,fase=0){
  for(let x=0;x<W;x+=2){
    const t=Math.round(h*(.55+.21*Math.sin(fase+x*.038)+.16*Math.cos(fase+x*.082)+.063*Math.sin(x*.153)));
    r(x,b-t,2,t+1,tono);r(x,b-t,2,2,filo);
  }
}
function nube(x,y,d,tono,filo){
  const a=Math.round(d/3);
  r(x-d,y,2*d,3,tono);
  for(let i=0;i<5;i++){
    const u=x+(i-2)*a,v=y-(3-Math.abs(i))*a/3;
    r(u-a,v,a*2,y-v+2,tono);r(u-a,v,a*2,1,filo);
  }
  r(x-d-6,y+4,d,1,filo);r(x+d-8,y+1,d,2,tono);
}
function techo(x,y,d,base,filo){
  for(let i=0;i<6;i++){
    const a=d-Math.round(i*d*.108);
    r(x-a,y-i,2*a+1,1,i%2?base:filo);
  }
  r(x-d-2,y-3,3,4,filo);r(x+d,y-3,3,4,filo);r(x-d+1,y+1,2*d,2,'#281c39');
}
function castillo(x,y,n,base,filo,papel){
  r(x-24,y-10,49,11,base);
  for(let i=0;i<n;i++){
    const z=y-10-i*13,d=21-i*4;
    r(x-d,z-10,2*d,11,papel);r(x-d,z-10,2*d,3,base);
    r(x,z-8,d,8,'#32194d40');
    for(let j=-d+3;j<d-1;j+=5)r(x+j,z-6,2,4,base);
    techo(x,z-10,d+5,base,filo);
  }
  r(x-1,y-22-n*13,2,9,filo);
}
function barca(x,y,s,c){
  r(x-12,y,25,3,'#282040');r(x-8,y+3,17,2,'#282040');r(x-1,y-21,1,21,tinta);
  for(let j=0;j<7;j++){
    r(x+s,y-18+j*2,s*(4+j),2,j%2?c:'#f5cf9a');
    r(x-s*2,y-15+j*2,-s*(2+j),2,c);
  }
  r(x-8,y+7,16,1,'#faa57877');r(x-5,y+10,8,1,'#f8c49266');
}
function nenufar(x,y,d){
  disco(x,y,d,'#123f51');disco(x-1,y-1,d-1,'#198772');r(x-d+3,y-d+1,d,2,'#4cb589');
  for(let j=0;j<d;j++)r(x+j,y-j,1,j+1,'#11445f');
  for(const s of [-1,1]){
    r(x+s*2,y-5,s*4,4,'#f685a5');r(x+s*3,y-7,s*2,4,'#ffbed7');
  }
  r(x-1,y-8,3,7,'#ffe5c8');r(x-2,y-3,5,2,'#ffbc47');
}
function glicina(x,y,d){
  for(let j=0;j<d;j++){
    const u=x+3*j;
    r(u,y,2,9,'#0a4852');
    const a=3+azar(10);
    for(let k=0;k<a;k++)r(u+(k%2),y+2+3*k,3,3,k<3?'#664697':k<a-2?'#9c65bb':'#e598dd');
  }
}
function rama(x,y,s){
  const tronco='#38263c';
  linea(x,y,x+16*s,y-39,tronco,6);linea(x+13*s,y-33,x+50*s,y-55,tronco,4);
  linea(x+29*s,y-42,x+21*s,y-62,tronco,3);
  for(const [a,b] of [[49,56],[26,63],[12,46],[6,61]])sakura(x+s*a,y-b);
}
function vigas(x,y,n){
  for(let i=0;i<n;i++){
    const z=y+i*12;
    r(x-3,z,8,11,'#822b39');r(x-2,z,3,10,'#e2503c');r(x+3,z,2,10,'#4b1c36');
    r(x-5,z,11,2,'#351b39');r(x-4,z+2,10,1,'#e49a52');
  }
}
function ciudadLejana(y,d,c,l){
  for(let x=0;x<W;x+=10){
    const h=6+azar(d);
    r(x,y-h,9,h,c);r(x+2,y-h-3,5,4,c);
    for(let i=4;i<h;i+=5)if(azar(3))r(x+2,y-h+i,4,1,l);
  }
}
function ramaNevada(x,y,s){
  linea(x,y,x+s*21,y-15,'#462f53',3);linea(x+s*20,y-15,x+s*37,y-16,'#462f53',3);
  r(x+17*s,y-18,21*s,3,'#bfd6eb');r(x+22*s,y-19,11*s,1,'#fffbf1');
}
function pasarela(y,col,canto){
  for(let i=0;i<20;i++){
    r(i*16,y,15,16,col);r(i*16,y,15,2,canto);r(i*16+3,y+4,8,1,'#52223770');
  }
}
function ambientar(){
  switch(id){
    case 'palas': // Puerto de neón, transbordador y grúas.
      for(const x of [38,272]){
        r(x,55,5,55,'#151436');r(x-27,54,49,4,'#181438');
        linea(x-22,54,x,42,'#46bad2');linea(x,42,x+18,54,'#46bad2');
        r(x-19,57,1,16,'#2c2153');r(x-22,72,7,5,'#e36682');
      }
      r(34,128,60,6,'#1b1641');r(43,123,43,6,'#472966');r(55,119,14,4,'#f09196');
      for(let i=0;i<8;i++)r(45+i*5,125,3,1,'#69f4fd');
      cintas(128,29,'#a761d077');break;
    case 'parejas': // Dos costas que se encuentran en la puerta de las mareas.
      cielo(0,188,'#663166','#df7d80','#ffc78b','#769bb0','#304868');
      disco(162,72,33,'#ffe8b9');cerros(100,42,'#83456b','#d27674');
      for(const [x,s] of [[3,1],[315,-1]]){
        rama(x,99,s);barca(x+s*58,131,s,'#cc6656');
        r(x,97,s*61,7,'#613964');
      }
      for(const x of [119,201]){vigas(x,56,5);r(x-4,104,8,10,'#251f49');r(x-4,116,8,16,'#ba587752');}
      r(107,68,106,4,'#e05c40');r(102,50,117,8,'#9d323d');r(99,48,122,4,tinta);
      r(155,55,11,11,'#66334e');r(158,57,4,6,'#ffb359');
      cintas(106,75,'#ffe5b391');break;
    case 'cuatro':
      for(const x of [28,292]){
        for(let j=0;j<4;j++)nenufar(x+j%2*10,34+j*45,13-j);
        glicina(x-23,0,14);
      }break;
    case 'coronas':
      cielo(0,H,'#124239','#658947','#245349');
      for(let i=0;i<39;i++){
        const a=azar(W),b=azar(H);
        r(a,b,16,2,'#a0ba5640');r(a,b+3,8,1,'#32532c60');
      }
      for(let i=0;i<5;i++){
        const x=80+i*46;
        for(let j=0;j<7;j++)r(x-j*2,16+j*6,22,7,'#daca5b24');
      }
      for(const x of [9,54,264,310]){pinar(x,54,45);pinar(x+8,35,37);}
      for(const x of [7,311])for(const y of [66,130]){
        r(x-4,y,9,26,'#545656');techo(x,y,11,'#392742','#7a9649');
        r(x-3,y+3,7,7,'#ffb751');r(x-6,y+10,13,3,'#82937d');
      }
      for(let i=0;i<11;i++)sakura(i*34,180);
      for(const x of [14,301])ciervo(x,98);
      break;
    case 'bomba':
      for(const x of [22,298]){
        disco(x,94,23,'#401834');disco(x,94,20,'#a83643');aro(x,94,17,'#fa9965',2);
        for(let j=0;j<3;j++){
          const a=j*circulo/3;
          disco(x+6*Math.cos(a),94+6*Math.sin(a),5,'#e08457');
        }
      }
      for(let j=0;j<7;j++)r(44+j*39,26,2,136,'#1c17302e');
      break;
    case 'paquetes':
      for(let j=0;j<4;j++){
        const x=j*87+30;
        pinar(x,24,27);pinar(x-8,23,21);
      }
      for(const x of [18,302]){r(x,68,4,53,'#66333e');for(let j=0;j<6;j++)r(x-7,73+j*8,18,3,'#935340');}
      for(const x of [111,206])for(const y of [44,148]){r(x,y,3,14,'#643634');r(x-6,y,15,6,'#b06447');r(x-4,y+2,10,1,'#fcab76');}
      break;
    case 'foco':
      disco(63,42,27,'#afc5ff36');disco(63,42,22,'#c5cbffab');disco(73,34,21,'#243267');
      nube(55,61,34,'#353b82','#8e89c6');nube(285,33,24,'#303473','#937cc9');
      for(let i=0;i<8;i++)r(37+i*6,158+azar(23),14,1,'#8d9cdc99');
      break;
    case 'estanques':
      for(const [x,y] of [[26,26],[182,14],[278,171],[291,155],[146,171],[15,122]])nenufar(x,y,11);
      for(let j=0;j<12;j++){const x=azar(W);linea(x,1,x-14,35,'#abeed712',5);}
      break;
    case 'futbol':
      for(const y of [12,175]){
        r(17,y,286,1,'#d0fcbe68');
        for(let i=0;i<9;i++)r(i*38+3,y+(y===12?2:-4),26,3,i%2?'#f6c64f70':'#fc675780');
      }
      for(const x of [25,295])for(const y of [40,148])hoja(x,y,'#b0ef9e55');
      break;
    case 'cesta':
      cielo(0,H,'#2f79a8','#fce1a0','#217387');
      nube(33,55,28,'#ffc9ab','#fff5dc');nube(237,28,45,'#f8d7bb','#fff3bf');
      cerros(98,42,'#487586','#779599',2);
      for(let j=0;j<5;j++){
        const x=18+j*77;
        r(x-19,85,39,21,'#325967');r(x-16,86,7,10,'#ffc980');
        r(x+5,87,10,7,'#ec8563');techo(x,84,22,'#343255','#5a3a62');
        for(const k of [-12,12])r(x+k,103,3,11,'#482a48');
      }
      barca(113,122,1,'#e56250');barca(251,118,-1,'#ef9674');cintas(104,62,'#f6feb377');
      pasarela(170,'#773641','#dda86e');break;
    case 'torre':
      cielo(0,H,'#5ac3b2','#fee39a','#2b4961');nube(75,49,42,'#fff2bf','#fffae2');
      cerros(121,74,'#318785','#4ba28a');cerros(156,74,'#1a6261','#307368',2);
      for(let j=0;j<=n;j++)castillo(j*W/n,175,4,'#242748','#694767','#e7c29d');
      break;
    case 'arco':
      cielo(0,H,'#203a75','#869ecd','#c5dcef');
      cerros(99,67,'#485584','#b9d9f6');cerros(159,105,'#384269','#788dbb',1);
      for(let i=0;i<23;i++){const x=i*15; pinar(x,170,18+azar(26));r(x-6,129+azar(16),13,3,'#c0e7f2');}
      for(let i=0;i<=n;i++)ramaNevada(i*W/n,127,i%2?-1:1);
      r(0,165,W,23,'#cff2ff');r(0,170,W,18,'#a5bedc');break;
    case 'setas':
      cielo(0,H,'#052840','#175154','#59752c');
      for(let j=0;j<15;j++){
        const x=azar(W);
        r(x,0,4,184,'#183846');r(x,0,1,184,'#2f6b54');
        for(let k=0;k<6;k++)r(x-1,26*k+azar(3),6,2,'#4a805d');
      }
      for(let j=0;j<12;j++){
        const x=j*29,y=126+azar(36);r(x-3,y,6,182-y,'#c58569');disco(x,y,10,'#a22d4f');r(x-8,y,17,6,'#70274c');r(x-4,y-6,3,2,'#feb075');
      }
      for(let i=0;i<50;i++)r(azar(W),azar(176),2,1,'#b9f7aa77');
      r(0,171,W,17,'#306536');break;
    case 'faros':
      cielo(0,H,'#091241','#343281','#d45380','#24264e');
      ciudadLejana(138,36,'#2b2151','#ff9f7a');
      for(let k=0;k<=n;k++){const x=k*W/n;vigas(x,15,10);r(x-8,131,17,6,'#471b41');farol(x,139,'#ff962f');}
      cintas(148,34,'#ed7e9b9f');break;
    case 'campanas':
      cielo(0,H,'#411844','#bb393a','#fb9e49');
      for(let j=0;j<=n;j++){
        const x=j*W/n;castillo(x,153,3,'#3e1c39','#914033','#da8050');
        for(let k=0;k<15;k++)hoja(x+azar(38)-19,22+azar(85),'#fdaf5677');
      }
      pasarela(174,'#65253d','#ffb665');break;
    case 'fuegos':
      cielo(0,H,'#0d1031','#282064','#6b3677');
      ciudadLejana(156,38,'#161434','#ff9769');cintas(159,29,'#f379879c');
      for(let i=0;i<=n;i++){cohete(i*W/n,56,31,i%2?'#ffa446':'#7dcdff');cohete(i*W/n+10,125,19,'#ff6585');}
      break;
    case 'espejos':
      cielo(0,H,'#223355','#513570','#df6999');
      for(let i=0;i<n;i++){
        const x=(i+.5)*W/n;
        for(const d of [62,43,38])aro(x,72,d,'#f9b1c755',2);
        for(const s of [-1,1]){vigas(x+67*s,15,12);glicina(x+68*s-12,0,9);}
        r(x-60,9,120,2,oro);r(x-56,12,112,1,coral);
      }
      for(let j=0;j<8;j++)sakura(j*47,182,true);break;
    case 'bancos':
      cielo(0,H,'#161c40','#745a89','#f2ad54');
      for(let j=0;j<6;j++)nube(j*62,28+azar(23),35,'#403059','#795483');
      cerros(136,34,'#774567','#cc8e63');
      for(let x=0;x<W;x+=3){
        const y=128+azar(49);
        linea(x,y,x+3,188,'#985232');r(x-1,y,3,7,'#f8c34a');r(x-2,y+3,5,2,'#ffc767');
      }break;
    case 'eco':
      cielo(0,H,'#0f2454','#15698a','#8fadd4','#283059');
      disco(160,79,39,'#ecf4bb');disco(160,79,32,'#ffdd9d');
      nube(177,95,53,'#5284a2','#a5ebb9');nube(30,101,37,'#52769a','#d1ded1');
      cerros(152,41,'#373365','#686293');cerros(187,52,'#202348','#9696cb',1);
      for(let j=0;j<84;j++)r(azar(W),azar(99),1,1,'#c4f8ff92');
      break;
    case 'sendas':
      cielo(0,H,'#212448','#714266','#ecab63');
      cerros(137,61,'#412d53','#9e4766',1);
      for(let i=0;i<=n;i++){const x=i*W/n;vigas(x,28,8);glicina(x-14,0,10);}
      for(let j=0;j<9;j++){
        const d=16+j*2,y=114+8*j;
        for(let i=0;i<n;i++){const x=(i+.5)*W/n;r(x-d,y,2*d,8,'#62405a');r(x-d,y,2*d,2,'#e4947a');}
      }break;
  }
}
function ruta(y,h){
  const b=y+h;
  switch(id){
    case 'tejas':
      for(let i=0;i<4;i++)techo(i*81+42,b-10,34,'#28254d','#504d7c');
      break;
    case 'tunel':
      for(const x of [35,144,275]){
        r(x,y,4,h,'#35162e');linea(x,y+13,x+15,y,'#37182d',4);
        for(let j=0;j<h;j+=11)r(x,y+j,4,2,'#784235');
      }
      break;
    case 'cometas':
      cielo(y,h,'#299dc1','#85d8d4','#ffdfa2');cerros(b,19,'#267d75','#60a575');
      nube(159,y+16,32,'#c7e9e2','#fff9d1');nube(65,y+11,19,'#bee8e4','#faffdc');break;
    case 'perlas':
      for(let i=0;i<7;i++){const x=35+i*43;linea(x,y,x-17,b-10,'#61b5c32c',6);}
      break;
    case 'estacion':
      cerros(b,25,'#475993','#c0daf5');break;
    case 'velas':
      cielo(y,h,'#ba4274','#ff8a5b','#ffdb75');disco(205,b-16,16,'#fff4af');
      cerros(b-9,12,'#733464','#a44f68',3);r(0,b-10,W,10,'#534888');
      for(let k=0;k<5;k++)r(184+azar(13),b-10+k*2,18+azar(7),1,'#ffc967');break;
    case 'bici':
      cielo(y,h,'#151039','#702366','#1c1555');
      for(let x=0;x<W;x+=16){r(x,y,1,h,'#a96bdf');r(x,y+1,10,2,'#269ddc');}
      break;
    case 'merienda':
      cielo(y,h,'#3d1742','#b4464a','#5b223b');
      for(let i=0;i<12;i++){const x=i*28; r(x,y,3,h,'#361735');r(x+4,y+2,20,7,'#9e2e3d');}
      break;
  }
}

  // Calles. La misma vista para cada participante, sin pistas de la siguiente
  // barrera ni reflejos brillantes en la altura del carril principal.
  if(A.p[0].suelo!=null){
    const h=H/n;
    for(let k=0;k<n;k++){
      const y=k*h,b=y+h-8;
      g.c.save();g.c.beginPath();g.c.rect(0,y,W,h);g.c.clip();
      semilla=77;
      ruta(y,h);
      switch(id){
        case 'tejas':
          bruma(y,h-12,'#e95e61');
          for(let i=0;i<4;i++){
            const x=i*92+9;
            r(x,b-22,3,21,'#401841');linea(x,b-21,x+12,b-26,'#401841',2);
            sakura(x+6,b-20);r(x+16,b-17,1,7,tinta);farol(x+16,b-11,'#ed4447');
          }
          cintas(y+3,h*.4,'#ffde9d73');break;
        case 'tunel':
          for(let i=0;i<14;i++){
            const x=i*25,d=6+azar(11);
            for(let j=0;j<d;j++){
              const a=Math.floor((d-j)*.4);
              r(x-a,y+j,2*a+1,1,'#451938');r(x-a,y+j,a+1,1,j<5?'#743033':'#b85830');
              if(j>d-5)r(x-a,y+j,1,1,'#f9ab51');
            }
          }
          for(let i=0;i<34;i++)r(azar(320),y+azar(h),1,1,'#ffa63198');break;
        case 'cometas':
          bruma(y,h*.86,'#639ab4');
          for(const x of [25,139,240]){
            const a=y+7+azar(9);
            r(x-16,a,38,1,'#ffce9d9e');r(x-7,a-2,17,2,'#ffe1ba8c');
            r(x+6,a+3,21,1,'#ffc48aa9');r(x+7,b-27,1,27,'#532451');
            for(let j=0;j<3;j++)pez(x-3,b-25+j*7,1,['#cf4657','#2565aa','#19a28d'][j]);
          }break;
        case 'perlas':
          bruma(y+3,h-3,'#191a54');
          for(let x=5;x<W;x+=18){
            const v=4+azar(9),c=azar(2)?'#b94570':'#395891';
            r(x,b+7-v,3,v,c);r(x-5,b+1,9,2,c);r(x-5,b-3,2,5,c);r(x+4,b-1,2,4,c);
            r(x,b+7-v,2,1,'#ff9a9d');
          }
          for(let i=0;i<28;i++)r(azar(W),y+2+azar(5),4+azar(12),1,'#a5feff84');break;
        case 'estacion':
          for(let i=0;i<8;i++){
            const x=i*41,a=b-10-azar(7);
            r(x,a,21,b-a,'#344476');r(x+3,a+3,3,4,'#ffb265');r(x+8,a+3,3,4,'#ffe191');
            r(x-2,a-2,25,3,'#abcde4');r(x+4,a-6,13,4,'#d0dfec');
            r(x+13,a-9,3,5,'#61567a');r(x+14,a-12,5,2,'#a3cdeabb');
          }break;
        case 'velas':
          for(const x of [66,217]){
            r(x,b-27,7,24,'#dd7557');r(x,b-18,7,6,'#fff1cd');r(x-1,b-29,9,4,'#432242');
            r(x+1,b-28,5,2,'#fff592');r(x-5,b-5,18,3,'#462f53');
            for(let j=0;j<4;j++)r(x+azar(4),b-1+j*2,4,1,'#fdb776');
          }
          cintas(b-4,9,'#ffd39b77');break;
        case 'bici':
          for(let i=0;i<13;i++){
            const x=i*25;
            r(x,y,18,4,'#201940');r(x+2,y+1,10,1,i%2?'#65f8fc':'#ff59a6');
            r(x+4,b+4,17,2,i%2?'#7c429e':'#2681a8');
          }break;
        case 'merienda':
          for(let i=0;i<6;i++){
            const x=i*56;puesto(x,b-12,20,'#c03f4b');
            r(x+21,y,1,12,tinta);farol(x+21,y+13,'#df3949');
          }break;
      }
      g.c.restore();
    }
    return;
  }
  switch(id){
    case 'palas':
      for(let i=0;i<6;i++){
        const x=i*53+7,h=13+azar(45);
        r(x,110-h,16,h,'#202553');r(x-1,110-h,18,1,'#65b6f2');r(x+7,96-h,1,14,'#af75c2');
        for(let j=0;j<h-5;j+=5)r(x+2,114-h+j,11,1,j%2?'#b845ae':'#456ed3');
      }
      cintas(112,68,'#72c6ff85');break;
    case 'parejas':break;
    case 'cuatro':
      for(const x of [30,290]){
        for(let j=0;j<6;j++)pez(x+azar(18)-9,j*32+17,j%2?1:-1,j%2?'#d74344':'#eda353');
      }
      for(let i=0;i<22;i++)cintasOla(azar(W),azar(H));
      break;
    case 'murales':
      for(let j=0;j<9;j++)for(let i=0;i<16;i++){
        const x=i*20,y=j*20+4;
        r(x+1,y,18,18,(i+j)%2?'#283d706a':'#1b273c5a');r(x+1,y,18,1,'#bde6ff4f');
      }break;
    case 'bomba':
      for(let j=0;j<8;j++){
        const x=16+j*42;
        for(const y of [11,177]){disco(x,y,11,'#ffb44c22');farol(x,y,j%2?'#ef333c':'#f5a238');}
      }
      for(const x of [23,297])for(const y of [53,133]){
        aro(x,y,13,'#ffaf634f',2);aro(x,y,9,'#ffaf634f');hoja(x,y,'#ffaf634f');
      }break;
    case 'paquetes':
      for(let i=0;i<9;i++)sakura(14+i*37,i%2?183:4);
      for(let i=0;i<60;i++)hoja(azar(W),azar(H),'#ec8e9948');break;
    case 'foco':
      for(const x of [5,316])for(let i=0;i<6;i++)sakura(x,34*i,true);
      cintas(141,43,'#76cfe951');
      for(let i=0;i<34;i++)r(azar(W),azar(84),1,1,'#f6c9a090');break;
    case 'estanques':
      for(let i=0;i<19;i++)cintasOla(azar(W),azar(H));
      for(let i=0;i<13;i++){
        const x=i*27,y=azar(2)?6:179;
        disco(x,y,7,'#124752');disco(x,y-1,6,'#228365');r(x-4,y-5,6,1,'#78c873');
        if(i%2)hoja(x,y-2,'#fa91a4');
      }break;
    case 'futbol':
      for(let i=0;i<44;i++){
        const x=i*8;
        for(const y of [1,180]){
          const c=['#2b7275','#ffc68d','#ab4c53','#327a9b'][azar(4)];
          r(x,y,6,7,'#192c48');r(x+1,y+1,4,4,'#cc9680');r(x,y+4,6,3,c);r(x,y,6,2,c);
        }
      }
      for(const y of [8,178])r(2,y,316,1,'#adf1cb93');
      for(let i=0;i<60;i++)r(azar(W),10+azar(168),3,1,'#bef59726');
      break;
    case 'pulso':break; // Este escenario vive en las franjas de percusión.
    default:break;
  }
  ambientar();
  function cohete(x,y,d,c){
    for(let i=0;i<16;i++){
      const a=circulo*i/16,u=Math.cos(a),v=Math.sin(a);
      linea(x+u*d*.42,y+v*d*.42,x+u*d*.84,y+v*d*.84,c);
      r(x+u*d,y+v*d,2,2,c);
    }
  }
  function cintasOla(x,y){
    for(let i=-7;i<=7;i++)r(x+i,y+Math.round(.06*i*i),1,1,'#75e4f247');
  }
  function ciervo(x,y){
    r(x-6,y-5,13,13,'#a46049');r(x-8,y-3,17,6,'#ac6944');r(x-5,y+2,11,7,'#f7c998');
    r(x-2,y+3,5,3,'#391f36');
    for(const s of [-1,1]){
      r(x+s*4-1,y-1,2,3,tinta);linea(x+4*s,y-4,x+10*s,y-9,'#ac6944',3);
      linea(x+s*3,y-5,x+s*6,y-16,'#eeb077',2);linea(x+s*5,y-9,x+s*10,y-12,'#eeb077');
    }
  }
};
})(K.games.FZ_ARCADE);
