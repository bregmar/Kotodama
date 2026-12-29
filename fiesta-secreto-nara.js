// Nara · Una ruta de semillas entre el musgo y el agua.
// La plaza y el ciervo blanco registran cada galleta entregada en sx.shrine.
(() => {
'use strict';
const G=K.games;
const activar=S=>S.pl.reduce((n,p)=>n+(p.sx?.shrine||0),0)>=3;
const iniciar=S=>({viajeros:S.pl.map(()=>({pos:0,gotas:0}))});
const limite=({total=3})=>4*total-1;
const plural=(n,palabra)=>n+' '+palabra+(n===1?'':'s');

// Dos tiradas máximas sólo llevan hasta la semilla 10. Con tres mínimas
// siempre se llega por la hoja. Las gotas viajan con su dueño, sin peaje.
function camino(c,op){
  const {p,i,d,n,r,S,total=3}=c, viajero=d.viajeros[i], grande=n>=4;
  const avance=(op?2:4)+(grande?1:0), carga=op?(grande?2:3):0;
  const pos=Math.min(limite(c),viajero.pos+avance), gotas=viajero.gotas+carga;
  const llega=pos===limite(c), fin=r+1>=total;
  const recibeDado=llega&&!gotas&&p.items.length<3&&S.round<S.rounds;
  const fichas=!llega?gotas:!gotas?8:Math.min(11,5+2*gotas);
  const premio=recibeDado?'Dado doble':'+'+plural(fichas,'ficha');
  const tramo=plural(pos-viajero.pos,'paso')+(carga?' y '+plural(carga,'gota'):'');
  return {pos,gotas,llega,fin,fichas,premio,recibeDado,tramo};
}
function plan(c){
  const v=c.d.viajeros[c.i], a=camino(c,0), b=camino(c,1);
  const opcion=(nombre,x)=>({nombre,detalle:x.tramo+(x.fin?' · '+x.premio:'')});
  const cabe=c.p.items.length<3&&c.S.rounds-c.S.round>(c.total||3)-c.r-1;
  const texto=a.fin?'Elige tu último salto. Vuelves a tu casilla con el premio que ves.':
    'Llega a la flor para ganar '+(cabe?'un dado doble':'8 fichas')+' o hasta 11 fichas con rocío. Si te quedas corto, una ficha por gota.';
  // La CPU sólo conoce la tirada a la vista y su propia mochila.
  const agua=a.fin?(a.recibeDado&&c.p.f>=6?false:b.fichas>a.fichas):
    v.gotas===0&&c.n>=4&&b.pos+4*((c.total||3)-1-c.r)>=limite(c)&&
    (c.p.f<6||c.p.items.length>=3||c.i%2===1);
  const faltan=limite(c)-v.pos;
  return {titulo:(faltan===1?'Falta ':'Faltan ')+plural(faltan,'paso').replace(' ','\u00a0')+' · '+plural(v.gotas,'gota').replace(' ','\u00a0'),
    texto,opciones:[opcion('Escarabajo',a),opcion('Estanque',b)],auto:agua?1:0};
}
function resolver(c,op){
  const v=c.d.viajeros[c.i], x=camino(c,op);
  if(v.ronda===c.r)return {titulo:'Viaje completo',texto:'Ya diste este salto.'};
  v.desde=v.pos;v.carga=v.gotas;v.pos=x.pos;v.gotas=x.gotas;v.ronda=c.r;
  if(!x.fin)return {titulo:op?'¡Rocío a bordo!':'¡Qué salto!',
    texto:plural(v.gotas,'gota')+(limite(c)-v.pos===1?' · Te falta ':' · Te faltan ')+plural(limite(c)-v.pos,'paso')+' para la campanilla.'};
  const titulo=x.llega?'¡Suena la campanilla!':'El trébol te lleva a casa';
  const texto=x.premio+' · '+(x.recibeDado?'Úsalo en tu próximo turno.':x.llega?
    (x.gotas?'La flor premia tu rocío.':'El regalo de tu hoja.'):'Una ficha por cada gota.');
  return x.recibeDado?{titulo,texto,objeto:'dado2'}:{titulo,texto,fichas:x.fichas};
}

// Ilustración en capas sin imágenes externas, temporizadores ni contexto WebGL.
const {sin,cos,PI}=Math, TAU=2*PI;
const decorados=new WeakMap();
const suave=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k);};
function pintar(g,c){
  const {t,u,fase,op,r,d,i}=c;
  const simple=c.S.st?.ahorro||c.S.st?.rescate||G.FZ_LOOK?.on===false;
  const intro=fase==='entrada', va=fase==='resolver', agua=va&&op===1;
  const llega=va?suave((u-.09)/.69):0, salto=sin(PI*llega);
  const v=d.viajeros[i], meta=limite(c);
  const x0=92,x1=804, punto=k=>x0+(x1-x0)*k/meta;
  const suelo=x=>338+29*sin(x*.0077-.68)-12*sin(x*.013);
  const pos=va?v.desde+(v.pos-v.desde)*llega:v.pos;
  const px=punto(pos), py=suelo(px);
  const tr=(x,y,a=0,s=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);};
  const fin=()=>g.restore();
  function mat(h,colores){
    colores.forEach((color,j)=>h.addColorStop(j/(colores.length-1),color));
    return h;
  }
  const tono=(y,z,...colores)=>mat(g.createLinearGradient(0,y,0,z),colores);
  const luz=(x,y,r,...colores)=>mat(g.createRadialGradient(x,y,0,x,y,r),colores);
  function pintarForma(relleno,linea,w){
    if(relleno){g.fillStyle=relleno;g.fill();}
    if(linea){g.strokeStyle=linea;g.lineWidth=w;g.stroke();}
  }
  function el(x,y,w,h,color,a=0,linea,b=1){
    g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);pintarForma(color,linea,b);
  }
  // Pares de coordenadas para líneas y grupos de cuatro para arcos.
  function curva(x,y,puntos,color,linea,w=1){
    g.beginPath();g.moveTo(x,y);
    for(let j=0;j<puntos.length;j+=4)
      g.quadraticCurveTo(puntos[j],puntos[j+1],puntos[j+2],puntos[j+3]);
    pintarForma(color,linea,w);
  }
  function brillo(x,y,tam){
    el(x,y,tam*.16,tam,'#fffee8');
    el(x,y,tam*.78,tam*.12,'#fffdd9');
  }
  function gota(x,y,s){
    tr(x,y,0,s);
    el(1,5,15,16,'#0a668677');
    curva(0,-22,[-27,4,-8,15,0,20,8,15,27,4,0,-22],
      tono(-22,17,'#b8fff6','#0f98da','#64fbfb'),'#effff9',1.7);
    el(-5,-2,3.6,5,'#fff',.48);el(4,10,5,2,'#baffff',-.46);
    fin();
  }
  function hoja(x,y,a,s,col='#579c35',luz='#d3ec61'){
    tr(x,y,a,s);
    curva(0,0,[24,-51,90,-19,59,27,0,0],tono(-30,9,luz,col,'#155648'));
    curva(0,0,[47,-7,88,-19],null,luz,2);
    for(let k=1;k<=4;k++){
      const x=14*k;curva(x,-x*.18,[x+7,-16,x+13,-17-k],null,'#ffffac85',1);
    }
    fin();
  }
  function iris(x,y){
    const cerrar=1-.94*Math.pow(Math.max(0,cos(t*2.18+.5)),120);
    tr(x,y,-.14);g.scale(1,cerrar);
    el(0,2,20,25,'#fffcec');el(0,1,19,23,tono(-20,25,'#261833','#442136','#b46035'));
    el(1,-2,15,17,'#231932');el(-5,-10,7,6,'white');el(6,-3,3,3,'#fff');
    el(6,14,6,2,'#ffc979',-.37);fin();
  }
  function ciervo(x,y,s){
    // El pecho y las patas continúan por detrás de la loma.
    tr(x,y,0,s);
    el(25,174,118,116,tono(64,262,'#9f6749','#dfb783','#ffe4a4'));
    curva(-59,25,[-46,141,-83,195,-65,245,-87,298,0,325,71,286,59,203,95,171,53,102,64,19],
      tono(52,229,'#ad7257','#eabe87','#ffe7af'));
    curva(-38,62,[-39,139,-51,148,-46,144,-40,143,-44,159,-53,174,-40,170,-39,168,-46,187,-13,211,35,199,36,166,39,169,45,173,38,145,37,135,42,142,49,144,31,81,37,66],
      tono(61,193,'#ba855f','#f6cd99','#fff7c6'));
    for(let k=0;k<6;k++)el(88+18*cos(k*2.4),124+k*12,5.5,4,'#fff8d3',-.59);
    for(const lado of [-1,1]){
      tr(lado*95,183+.8*sin(3*t+lado),.12*lado);
      el(0,35,24,53,tono(-15,88,'#ffe8ad','#eab984'));
      el(-4,76,25,21,tono(61,97,'#9e7458','#5f3438'));
      curva(-5,64,[-8,88,-1,95],null,'#3f2a2e',2.5);
      fin();
    }
    g.rotate(.09+.05*sin(t));
    for(const lado of [-1,1]){
      tr(0,0);g.scale(lado,1);
      curva(62,-42,[80,-78,79,-111,121,-80,144,-90,148,-52,65,-20],
        tono(-108,-23,'#d28747','#9b563e'));
      curva(61,-50,[75,-85,112,-119],null,'#b67842',12);
      curva(79,-84,[79,-104,70,-117],null,'#b67842',10);
      curva(61,-50,[87,-99,108,-119],null,'#ffce79',3);
      tr(66,-42,.08*sin(t*3+lado));
      curva(0,0,[23,-71,116,-43,98,16,8,26],tono(-45,18,'#fffcd9','#ffe3bf','#b07861'));
      curva(10,1,[51,-40,100,-37,67,12,19,13],tono(-39,11,'#ffbd91','#cf715e'));
      curva(21,9,[49,-7,73,-6],null,'#ffd69d',4);fin();
      fin();
    }
    el(0,0,108,94,luz(-25,-44,144,'#fffdee','#fff4cd','#e2b485','#a56454'));
    for(const lado of [-1,1]){
      tr(0,0);g.scale(lado,1);
      curva(15,-63,[42,-99,93,-48,101,-16,96,19,71,-46,15,-63],'#f4cb8c');
      for(let k=0;k<3;k++)el(49+15*k,-57+k*9,5,6,'#fffbee');
      curva(35,-31,[49,-42,64,-29],null,'#995938',5);
      el(78,28,21,12,luz(78,28,23,'#fa9278','#ff9b6e00'));
      iris(54,2);fin();
    }
    for(let a=-2;a<=2;a++){
      curva(a*7,-51,[a*7+2,-34,a*5,-14],null,'#fffde68a',2.3);
    }
    el(0,55,65,44,luz(-11,31,70,'#fffbe8','#fce3cb','#dba48b'));
    curva(-25,69,[-5,79,0,66,9,79,23,68],null,'#985247',3);
    curva(0,64,[0,68,0,69],null,'#8f4e42',3);
    tr(0,45,0,1+.02*sin(t*5));
    curva(0,-21,[-40,-21,-29,1,-22,20,0,20,22,20,29,1,40,-21,0,-21],
      tono(-21,19,'#774252','#382136','#281938'));
    el(-9,-14,11,3,'#f1b7a5',-.15);
    for(const a of [-1,1])el(a*16,5,6,4,'#160f23',a*.6);
    for(let k=0;k<18;k++)el(12*sin(27*k),-9+13*Math.abs(sin(k)),.91,.86,'#db9e9833');
    fin();fin();
  }
  function trebol(x,y,s){
    tr(x,y,.048*sin(t*1.6),s);
    curva(1,-4,[-6,32,-32,84],null,'#39703d',9);
    curva(-1,-4,[-5,31,-36,82],null,'#bdde52',3);
    for(let k=0;k<3;k++){
      tr(0,0,(k-1)*TAU/3);
      const prende=k+1<=3-((c.total||3)-r)+(va&&u>.76?1:0);
      curva(0,0,[-63,-48,-25,-66,-10,-72,0,-57,11,-73,25,-66,63,-48,0,0],
        prende?tono(-67,1,'#fffed3','#ffdd48','#ee7e1f'):tono(-68,0,'#d9fc83','#73b13d','#33874b'),
        '#fff9a6',2);
      curva(-27,-39,[-14,-32,0,-23,18,-37,27,-39],null,'#fff9c68f',7);
      curva(0,0,[0,-29,0,-54],null,'#fffdb4',2);fin();
    }
    el(0,0,10,10,'#ffe685');fin();
  }
  // Campanilla en tres planos con pistilo que oscila al llegar.
  function flor(x,y){
    const toca=va&&v.pos===meta&&u>.65;
    tr(x,y,.03*sin(t*1.9));
    curva(86,200,[138,73,58,-12,0,-64,0,8],null,'#447d43',13);
    curva(82,197,[133,73,57,-8,6,-56,-2,7],null,'#d9eb61',4);
    hoja(97,116,-1,1.27);hoja(100,96,-2.37,1.23);
    const pulso=toca?sin(PI*suave((u-.65)/.35)):0;
    tr(0,3,.06*sin(t*2)+.28*pulso*sin(u*29));
    // Une la corola al interior de la campana incluso al oscilar.
    curva(0,-4,[-38,1,-56,58,-49,72,0,74,49,72,56,58,38,1,0,-4],
      tono(8,72,'#ff9391','#ca60a0','#8d4289'),'#ffb4b1',1.9);
    el(0,60,51,12,'#673265');
    tr(0,23,.13*sin(t*2)-.46*pulso*sin(u*26));
    el(0,34,4,35,'#ffce54');el(0,61,13,13,luz(-3,55,18,'#fffde9','#ffcc47','#f0872c'));fin();
    for(const k of [-2,2,-1,1,0]){
      tr(k*6,0,k*-.29,1-.08*Math.abs(k));
      curva(0,-5,[-22,11,-21,48,-23,64,-27,69,-3,62,0,75,28,68,26,60,21,6,0,-5],
        tono(-4,73,'#ffe29a','#f96a8e','#bf55b4','#ffd8e5'),'#ffbaaa',1.6);
      curva(-5,1,[-18,41,-18,57],null,'#ffe0a8aa',4);fin();
    }
    el(0,-1,13,9,'#afdf48');
    if(toca)for(let j=0;j<8;j++)brillo(82*cos(j*2.4),42+60*sin(j*2.4),pulso*(7+4*sin(t*6+j)));
    fin();fin();
  }
  // Una mariquita azul con tres pares de patas, élitros iridiscentes y
  // una hoja de arce como montura. La hoja se separa para cruzar el agua.
  function barca(x,y,s,w){
    tr(x,y,w,s);
    el(0,3,78,15,'#27492b');
    curva(-93,-7,[-21,-41,88,-13,27,32,-73,7,-86,3,-93,-7],
      tono(-17,13,'#e7f961','#8bd539','#438d31'),'#28633b',3);
    curva(-88,-5,[-1,5,86,-13],null,'#faffe4',3);
    for(let k=0;k<5;k++){
      const xx=k*22-64;
      curva(xx,-2,[xx+4,-10,xx+19,-15],null,'#eff889',2);
    }
    curva(69,-12,[81,-22,96,-29],null,'#5b9f26',5);fin();
  }
  function escarabajo(x,y,s){
    tr(x,y,sin(t*8)*.017,s);
    for(let j=0;j<3;j++)for(const lado of [1,-1]){
      const a=-48+j*33,b=lado*.6*sin(t*11+j*2);
      tr(a,18,b);
      curva(0,0,[-18,7,-16,21,-16,24,-27,21],null,'#251d39',6);fin();
    }
    el(0,5,66,30,'#281e3e');
    el(-14,-3,58,32,luz(-38,-23,72,'#89ffee','#1c939f','#22529e','#342965'));
    curva(-67,2,[-31,17,25,13],null,'#1e2653',4);
    for(let k=0;k<3;k++){
      el(-52+26*k,-5+sin(k)*4,6,5,'#172551');el(-52+26*k,-8+sin(k)*4,4,1,'#9ad7e5');
    }
    curva(-49,-20,[-18,-37,14,-24],null,'#c4fafa',4);
    tr(46,-4,.06*sin(4*t));
    for(const a of [0,1]){
      curva(4,-8,[12+a*12,-50,23+a*30,-43+sin(6*t)*5],null,'#202240',4);
      el(22+a*30,-43+sin(6*t)*5,5,5,'#ff9d45');
    }
    el(0,0,31,28,luz(-8,-13,36,'#55c1db','#254584','#191934'));
    el(7,-3,12,15,'#edfffb');el(11,-3,9,12,'#1f1330');el(8,-9,4,4,'white');
    el(-6,11,8,4,'#e78883');curva(18,9,[22,16,27,10],null,'#8adce6',2);
    fin();

    fin();
  }
  function pasto(a,b,s,tono,salto){
    tr(a,b,salto,s);
    curva(0,0,[-35,-40,-56,-110,-19,-75,0,0],tono);
    curva(0,0,[-14,-70,11,-127,15,-58,0,0],tono);
    curva(0,0,[1,-62,48,-89,29,-54,0,0],tono);
    fin();
  }
  function hongo(x,y,w){
    tr(x,y,0,w);
    el(0,0,29,6,'#22453080');
    curva(-12,0,[1,-26,-16,-40,6,-58,14,-37,9,-18,16,0],tono(-38,3,'#8f5060','#fff0bd'));
    el(0,-33,41,10,'#fbe5ab');
    curva(-44,-34,[-16,-107,34,-59,46,-38,44,-31,1,-26,-44,-34],
      tono(-65,-28,'#ffe472','#ff7834','#a53544'));
    el(-15,-50,8,5,'#fffdeb',-.56);el(4,-58,6,3,'#fff8da');el(20,-42,6,5,'#fffcd4');fin();
  }
  function centella(x,y,r){
    el(x,y,r,r,luz(x,y,r,'#fffed6b0','#fffac000'));
  }
  // Una lámina (2,2 MiB, 0,86 MiB en ahorro) compartida por el grupo.
  // En la última elección, pasa a vivir sólo mientras exista el lienzo.
  // Si no hay contexto auxiliar se dibuja directamente.
  function paisaje(){
    const destino=g, clave=c.ultimo&&g.canvas?g.canvas:c.d;
    let almacen=decorados.get(clave);
    if(clave!==c.d&&!almacen&&decorados.has(c.d)){
      almacen=decorados.get(c.d);
      decorados.set(clave,almacen);
      decorados.delete(c.d);
    }
    if(!almacen&&clave&&typeof document!=='undefined'&&typeof destino.drawImage==='function'){
      const lamina=document.createElement('canvas');
      const calidad=simple?.625:1;
      lamina.width=1024*calidad;lamina.height=560*calidad;
      const local=lamina.getContext('2d');
      if(local){
        g=local;g.scale(calidad,calidad);g.translate(32,10);g.lineJoin=g.lineCap='round';
        fondo();g=destino;almacen=lamina;
        decorados.set(clave,almacen);
      }
    }
    if(almacen)g.drawImage(almacen,-32,-10,1024,560);
    else fondo();
  }
  g.save();g.lineCap='round';g.lineJoin='round';
  // Cámara de la caída inicial. La gota conserva su silueta en el zoom.
  const baja=intro?suave(u/.48):1, abre=intro?suave((u-.32)/.54):1;
  const golpe=intro?sin(PI*suave((u-.4)/.22)):0;
  const lateral=va?24*sin(llega*TAU):0;
  const z=1+.94*(1-abre)+golpe*.08+(va?.07*salto:0);
  g.translate(480-lateral,270+golpe*6);g.scale(z,z);
  g.translate(-322-158*abre,-196-74*abre+65*(1-baja));
  function fondo(){
    g.fillStyle=tono(0,372,'#68b3b5','#fffac3','#83bb5a','#2b7762');g.fillRect(-50,-80,1060,690);
    el(470,125,530,366,luz(480,132,440,'#ffffdb','#fffbdb00'));
    // Faroles de piedra y troncos detrás de la puerta de hierba.
    for(let k=0;k<11;k++){
      const x=100*k-30;
      g.globalAlpha=.11+.11*(1+cos(k));
      curva(x,316,[x-20,207,x+32*sin(k*4),-60],null,'#286457',14+13*(1+sin(k*5)));
      el(x,39+32*sin(k),108,63,'#2d8059');
      el(x+16,222,90,57,'#bcda72');
    }
    g.globalAlpha=1;
    for(let k=0;k<2;k++){
      tr(200+520*k,248,0,1.2-k*.25);
      g.fillStyle='#609475';g.fillRect(-10,-54,20,65);g.fillRect(-21,-41,42,9);
      g.fillRect(-15,-75,30,30);g.fillStyle='#ffef99';g.fillRect(-10,-69,20,21);
      g.fillStyle='#609475';g.fillRect(-2,-71,4,32);
      curva(-34,-72,[-9,-82,0,-92,9,-82,34,-72],'#498474');
      el(0,-92,5,8,'#579363');
      centella(0,-56,41);fin();
    }
    for(let k=0;k<36;k++){
      const x=34*k-72,y=279+14*sin(6*k)+10*cos(k);
      pasto(x,y,.36+.32*(1+sin(k*5)),['#4f9d5e','#9fc84d','#76b447'][k%3],.12*sin(k));
    }
    // Musgo, riberas y contraluz.
    curva(-60,199,[79,226,156,238,402,258,634,229,908,225,1010,171,
      1010,379,1010,562,454,598,-60,553],tono(194,418,'#bad446','#3e9a57','#165f50'));
    for(let k=0;k<23;k++){
      const x=77*k%980, y=241+21*sin(3*k);
      el(x,y,18,5,k%2?'#fcfcab5e':'#1a734436');
    }
    for(const l of [1,-1]){
      tr(l===1?0:960,0);g.scale(l,1);
      curva(-25,318,[64,-14,381,-16,86,29,13,304],
        tono(33,288,'#d2e650','#4fa342','#155347'));
      curva(-23,367,[59,42,233,18,15,166,-13,397],
        tono(17,312,'#caef60','#529b40','#19503d'));
      curva(10,242,[83,41,264,10],null,'#eeff9a7d',4);
      for(let j=0;j<5;j++){
        hoja(34+42*j,76-26*j,.86-.19*j+.056*sin(j),1.74-.07*j);
        hoja(18+27*j,108-26*j,2.97+.12*j+.073*sin(j),1.2);
      }
      fin();
    }
    hongo(38,294,1.64);hongo(88,291,.81);hongo(925,286,.94);
    for(let k=0;k<15;k++){
      const x=(60*k+32)%990,y=252+16*sin(k);
      el(x,y+1,13,3,'#1450425e');
      pasto(x,y,.21+.09*sin(k*8),'#6aa33a',.32*sin(k));
      hoja(x,y,(k%2?-2.7:-.75),.35+.14*sin(k*8));
    }
    // Primer plano del agua. Los reflejos y el oleaje se animan sin filtros.
    g.fillStyle=tono(344,553,'#0f4c53','#147a84','#16b5bb','#9cf1c9');g.fillRect(-32,335,1028,235);
    // Camino de raíz a media altura entre el escarabajo y el estanque.
    function raiz(dy,w,color){
      g.beginPath();
      for(let x=-60;x<=1020;x+=9)g.lineTo(x,suelo(x)+dy);
      g.strokeStyle=color;g.lineWidth=w;g.stroke();
    }
    raiz(28,82,'#153b38a8');raiz(14,77,'#552e37');raiz(12,69,'#8d4931');
    raiz(23,4,'#c87537');raiz(30,3,'#623133');raiz(39,3,'#613439');
    raiz(-6,64,'#5c7131');raiz(-11,57,'#8eb433');raiz(-12,41,'#c3d951');
    for(let k=0;k<55;k++){
      const x=91*k%980;
      el(x,suelo(x)-27+4*sin(k),4,3,'#e8fa79',k);
      el(x-5,suelo(x)+11,6,5,'#5a892b',k);
      if(k%3===0)el(x-4,suelo(x)+15,4,5,'#7f9d2a');
    }
  }
  paisaje();
  // El ciervo se asoma detrás de las briznas y hace la reverencia.
  const venado=intro?1-abre:0;
  g.save();
  // El cuello queda oculto detrás del mismo talud en todo el acercamiento.
  g.beginPath();g.rect(110,-68,850,321);g.clip();
  ciervo(534-20*venado+6*sin(.88*t)+lateral*.32,102+10*sin(1.9*t)+10*venado,
    .78+.68*venado);
  g.restore();
  // La loma tapa las patas del ciervo y fija la distancia de la pradera.
  curva(322,259,[446,231,514,241,594,225,662,238,768,256,742,265,
    595,257,506,279,466,286,322,259],tono(226,281,'#cae956','#75b846','#47a454'));
  for(let j=0;j<13;j++){
    const x=370+j*27,y=254+4*cos(j);
    const a=sin(t*1.6+j)*.1;
    pasto(x,y,.26+.11*sin(j*2.3),j%2?'#a6d346':'#79bd44',a);
    if(j%3!==0){
      const h=y-6+8*cos(j*2),b=x+a*15;
      for(let k=0;k<5;k++)el(b+5*cos(k*TAU/5),h+5*sin(k*TAU/5),3,4,j%2?'#ff94a5':'#fff9e3',k*TAU/5);
      el(b,h,3,3,'#ffcb32');
    }
  }
  tr(292,180,.085*sin(t*1.22));trebol(0,0,1.05+golpe*.12);fin();
  flor(827,113);
  if(!simple){
  // Rayos de sol entre las hojas.
  for(let k=0;k<5;k++){
    const x=180+189*k+24*sin(k+t*.43);
    curva(x,-50,[x+20,-50,x+55,-50,x-27,117,x-76,262,
      x-131,246,x-185,257],tono(-45,273,'#fffccd68','#fbffcd00'));
  }
  for(let k=0;k<11;k++)centella(85*k%986,35+(79*k%220)+12*sin(t+k),4+10*(1+sin(k*9)));
  for(let k=0;k<24;k++){
    const x=(k*135%990)+14*sin(.86*t+k),y=357+k*47%190;
    el(x,y,9+23*(1+sin(2.2*k)),1.1+sin(.77*t+k),k%3?'#d4feea44':'#1959613b');
  }
  }
  for(let k=0;k<=meta;k++){
    const x=punto(k), y=suelo(x), lleno=k<=pos;
    const fin=k===meta;
    if(fin)centella(x,y,51);
    el(x,y+6,fin?26:19,13,'#49612e');
    el(x,y,fin?25:18,14,lleno?'#ffbc27':'#fff1be',0,lleno?'#fff6b3':'#c5873b',3);
    el(x-3,y-5,7,2,'#fff9c8',-.16);
    if(fin)for(let a=0;a<5;a++)el(x+8*cos(a*TAU/5),y+7*sin(a*TAU/5),6,5,'#ff7374');
    if(fin)el(x,y,5,5,'#ffdc53');
  }
  for(let k=0;k<4;k++){
    const x=160+k*213+sin(t+k)*7,y=463+16*sin(k*5+t*.89);
    el(x,y+5,43,10,'#18585c77');el(x,y,43,10,'#7ac74c');
    el(x-6,y-3,34,6,'#aaeb58');
    if(k!==2)gota(x,y-16,.85+.06*cos(t*2+k));
  }
  const brote=intro?suave((u-.56)/.36):1;
  // Los retratos de los demás se apilan en la semilla que pisan. El de
  // quien elige viaja con su hoja, 80 px más arriba que los marcadores.
  if(brote>0){
    // Cuando la barca pasa bajo la raíz, las fichas vecinas se apartan
    // con suavidad y dejan despejado el trayecto del retrato grande.
    const grupo={};
    d.viajeros.forEach((otro,j)=>{
      if(i!==j)(grupo[otro.pos]||=[]).push(j);
    });
    for(const [k,js] of Object.entries(grupo)){
      const x=punto(+k), espacio=agua?suave((138-Math.abs(x-px))/82)*suave(2*salto):0;
      const y=suelo(x)+37-104*espacio;
      js.forEach((j,a)=>{
        c.retrato(x+31*(a-(js.length-1)/2),y+19*(a%2),18*brote,j);
      });
    }
    const casco=px+8*salto;
    const desliza=agua?suave(salto*2.3):0;
    const altura=py+3*sin(2.94*t)-22+(agua?117:-43)*salto;
    const inclina=sin(llega*TAU)*(agua?.16:-.11);
    el(px,py,30-12*salto,8,'#43213152');
    if(desliza<1)escarabajo(casco,altura-20,brote*(1-desliza));
    const y=altura-51+39*desliza;
    if(agua&&desliza>.5){
      for(let j=0;j<8;j++){
        const a=sin(t*6+j*2);
        el(casco+70*a,y+9+17*cos(j*7),2+4*salto,2,'#e6fffc');
      }
    }
    const centro=casco-10*(1-desliza),alturaCabeza=y-39;
    barca(centro,y,.87*brote,inclina-.05);
    c.retrato(centro,alturaCabeza,41*brote,i);
    const carga=va&&llega<.5?v.carga:v.gotas;
    for(let k=0;k<carga;k++){
      const a=(k-(carga-1)/2)*.41;
      const entrega=va&&v.pos===meta?suave((u-.63-.014*k)/.24):0;
      const x=centro+53*sin(a),y=alturaCabeza+52*cos(a);
      if(entrega<1)gota(x+(824-x)*entrega+48*sin(PI*entrega),y+(168-y)*entrega+2*sin(t*3+k),
        .49*brote*(1-entrega*entrega));
    }
    if(va&&!agua){
      for(let j=0;j<7;j++){
        const trazo=salto*(10+14*sin(j+13*t));
        if(trazo>1)el(casco-75-trazo,altura-2-j*8,trazo,1.5,'#ffffbf',-.03);
      }
    }
  }
  if(intro){
    if(u<.47){
      const y=40+142*baja;
      centella(292,y,53);
      gota(292,y,1.41);
    }
    if(u>.4&&u<.89){
      const k=suave((u-.4)/.49);
      g.globalAlpha=1-k;
      for(let j=0;j<18;j++){
        const a=TAU*j/18, f=(84+j%4*57)*k;
        gota(292+f*cos(a),180+f*sin(a)+k*k*134,.58);
      }
      el(292,180,6+120*k,4+49*k,null,0,'#fffeac',5);g.globalAlpha=1;
    }
  }
  if(va&&c.r+1>=(c.total||3)&&u>.75){
    // Las semillas siguen el mismo arco que el retrato de regreso.
    const k=suave((u-.75)/.25);
    for(let j=0;j<12;j++){
      const a=j*2.4+3*k;
      const radio=26+(100+j%4*35)*k;
      brillo(px+radio*cos(a),py-112+radio*sin(a),6+9*sin(PI*k));
    }
  }
  for(let k=0;k<13;k++){
    const x=k*96-85, a=.14*sin(k*2+t*1.3);
    pasto(x,598,.71+.53*cos(2*k),k%2?'#0e5852':'#1a7762',a);
    if(k%5===1)hoja(x,549,a-1.08,1.34,'#146357','#7dbb39');
  }
  for(let j=0;j<(simple?5:22);j++){
    const x=(131*j+t*(7+j%5))%1015-34, y=52+39*j%472+11*sin(j+1.18*t);
    const k=.5+.5*cos(t*3.4+j);
    if(j%4===0)brillo(x,y,1+6*k);
    else el(x,y,1.1+k,1.1+k,'#fffdaa');
  }
  g.restore();
}
(G.FZ_SECRETOS_MAPAS ||= {}).nara={
  titulo:'A la altura del rocío',color:'#a7f88b',duracion:3,sustituye:true,
  pista:'Si entre todos dan tres galletas a los ciervos, un trébol los vuelve diminutos.',
  entrada:'¡Somos diminutos! Tira el dado para viajar en hoja o escarabajo. Volverás a tu casilla sin gastar objetos.',
  activar,iniciar,plan,resolver,pintar
};
})();
