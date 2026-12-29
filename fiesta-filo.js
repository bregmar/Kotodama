// Fiesta · Puesto de la luna. Las tres modalidades comparten lanzamientos,
// física, barrido de la katana y detección de impactos.
(() => {
  'use strict';
  const G=K.games, HZ=120, FILO=.45, MAX=60;
  const TAU=2*Math.PI, sen=Math.sin, cos=Math.cos;
  const acotar=(x,a,b)=>Math.max(a,Math.min(x,b));
  const tinta='#26183d', oro='#ffda77', seda='#fff9df', agua='#7affee';
  const suave=x=>(x=acotar(x,0,1),x*x*(3-2*x));
  function azar(o){
    o.s=(Math.imul(o.s,1664525)+1013904223)>>>0;
    return o.s/4294967296;
  }
  function feria(s){
    const sem={s},r=[];
    let inicio=0;
    for (let j=0;j<10;j++){
      const dur=258-6*j;
      const par=azar(sem)<.5?-1:1, pico=.5+(j<2?0:(azar(sem)-.5)*.138);
      const fruta=Math.floor(azar(sem)*3),trampa=j>0;
      const cosas=[-1,1].map((d,k)=>{
        const cruce=par*d;
        return {id:(fruta+k)%3,x:.5+d*(.19+azar(sem)*.044),dx:d*par*.15,
          altura:.445+.04*cruce, fase:pico+cruce*.035,ancho:.462, giro:d*(2+azar(sem)*1.2)};
      });
      if(trampa)cosas.push({id:3,x:.5,dx:par*.18,altura:.22,fase:pico+par*.035,ancho:.46,giro:par*.75});
      r.push({inicio,dur,cosas,pico});inicio+=dur;
    }
    return r;
  }
  function jugador(nivel,s) {
    return {nivel,s,puntos:0,vueltas:0,cortes:0,aciertos:0,dobles:0,ultimo:-1e4,
      acento:-1e4,aviso:'',trazos:[],trozos:[],tocados:0};
  }
  function lanzar(p,v) {
    p.cosas=v.cosas.map(obj=>({...obj,cortado:false}));
    p.cortes=p.tocados=0;p.gesto=null;p.vueltas++;
    if(p.nivel) {
      const margen=[0,.36,.254,.152,.04][p.nivel];
      p.pulsa=v.pico+(azar(p)*2-1)*margen;
      p.segundo=p.pulsa<v.pico-.09 && azar(p)<.4 ? p.pulsa+.27 : 2;
    }
  }
  function colocar(p,f) {
    for(const obj of p.cosas) {
      const d=(f-obj.fase)/obj.ancho;
      obj.u=obj.x+obj.dx*d;
      obj.v=obj.altura+(1.14-obj.altura)*d*d;
      obj.angulo=obj.giro*d;
    }
  }
  // Todas las medidas de colisión son proporcionales al escenario.
  // La distancia usa la geometría real en pantalla para incluir los
  // extremos de un trazo corto y no saltar fruta entre eventos táctiles.
  function toca(a,b,o,area) {
    const {w,h,r}=area;
    const x=(b.u-a.u)*w,y=(b.v-a.v)*h;
    const u=(o.u-a.u)*w,v=(o.v-a.v)*h;
    const t=acotar((u*x+v*y)/(x*x+y*y||1),0,1);
    return (u-t*x)**2+(v-t*y)**2<=(r*(o.id===3?1.06:1))**2;
  }
  const izq={u:.03,v:FILO},der={u:.97,v:FILO};
  const alcance=(p,a)=>p.cosas.filter(o=>!o.cortado&&toca(izq,der,o,a));
  function abrir(p,t,a) {
    if(p.cortes>=2 || t-p.ultimo<=52 || !p.cosas)return false;
    p.cortes++;p.ultimo=t;
    p.gesto={desde:a,n:0,mal:false,t};
    return true;
  }
  function barrer(p,t,b,area) {
    const g=p.gesto;
    if(!g || t-g.t>52)return;
    const a=g.desde;g.desde=b;
    const dx=(b.u-a.u)*area.w,dy=(b.v-a.v)*area.h;
    if(Math.abs(dx)+Math.abs(dy)<.01)return;
    const giro=Math.atan2(dy,dx);
    p.trazos.push({a,b,t});
    if(p.trazos.length>22)p.trazos.shift();
    for(const o of p.cosas){
      if(o.cortado||!toca(a,b,o,area))continue;
      o.cortado=true;
      p.trozos.push({id:o.id,u:o.u,v:o.v,angulo:o.angulo,giro,t});
      if(o.id===3)g.mal=true;
      else {g.n++;p.aciertos++;p.tocados++;}
    }
    if(!g.n&&!g.mal)return;
    // El talismán anula todo el corte, incluso si se alcanzó al final del
    // gesto. Aplicar el cambio desde su saldo inicial evita cobrar dos veces.
    const cambio=g.mal?-3:g.n===2?6:2;
    // Una fruta tocada en un barrido anulado tampoco cuenta como acierto.
    if(g.mal){
      p.aciertos-=g.n;p.tocados-=g.n;g.n=0;
    }
    if(cambio===g.cambio)return;
    if(g.cambio===6)p.dobles--;
    if(cambio===6)p.dobles++;
    g.base??=p.puntos;g.cambio=cambio;
    p.puntos=Math.max(0,g.base+cambio);
    const coste=g.base-p.puntos;
    p.aviso=g.mal?(coste?'¡Cuidado! −'+coste:'¡Cuidado!'):g.n===2?'¡Doble! +6':'+2';
    p.acento=t;
  }
  function katana(p,t,a) {
    if(!abrir(p,t,izq))return;
    barrer(p,t,der,a);p.gesto=null;
  }
  function paso(p,t,v,a) {
    if(v.inicio===t)lanzar(p,v);
    const f=(t-v.inicio)/v.dur;
    colocar(p,f);
    if(p.nivel) {
      if(f>=p.pulsa){katana(p,t,a);p.pulsa=p.segundo;p.segundo=2;}
    }
    if(p.gesto && t-p.gesto.t>52)p.gesto=null;
    while(p.trazos.length && t-p.trazos[0].t>28)p.trazos.shift();
    while(p.trozos.length && t-p.trozos[0].t>75)p.trozos.shift();
  }
  function resultado(modo,ps){
    if(modo==='s')return ps[0].puntos/MAX;
    return G.FZM.rankBy(ps.length,i=>ps[i].puntos);
  }

  function lienzo(w,h) {
    const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);return cv;
  }
  const formas=new Map();
  function trazo(c,d,f,l,b=1) {
    let p=formas.get(d);
    if(!p){p=new Path2D(d);formas.set(d,p);}
    if(f){c.fillStyle=f;c.fill(p);}
    if(l){c.lineWidth=b;c.strokeStyle=l;c.stroke(p);}
  }
  function oval(c,x,y,w,h,f,a=0){
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill();
  }
  function raya(c,x,y,u,v,f,b) {
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=f;c.lineWidth=b;c.stroke();
  }
  function panel(c,x,y,w,h,f,r=6){
    c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function letra(c,s,x,y,tam,w,f=seda,al='center'){
    c.textBaseline='middle';c.textAlign=al;
    c.font='900 '+tam+'px "Baloo 2",system-ui,sans-serif';
    c.fillStyle=f;c.fillText(s,x,y,w);
  }
  function tinte(c,y,h,...pal){
    const d=c.createLinearGradient(0,y,0,y+h);
    pal.forEach((f,k)=>d.addColorStop(k/(pal.length-1),f));return d;
  }
  function brillo(c,x,y,r,f) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f+'e0');g.addColorStop(.43,f+'5f');g.addColorStop(1,f+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function petalo(c,x,y,r,f){
    c.save();c.translate(x,y);
    for(let k=0;k<5;k++) {
      c.rotate(TAU/5);oval(c,0,-r*.51,r*.31,r*.57,f);
    }
    oval(c,0,0,r*.31,r*.31,oro);c.restore();
  }
  function feriaFondo(w,h){
    const a=lienzo(w,h),c=a.getContext('2d'),sem={s:29};
    c.scale(w/800,h/460);
    c.fillStyle=tinte(c,0,380,'#181c52','#4c408e','#e97783','#ffc384');
    c.fillRect(0,0,800,460);
    c.save();c.translate(616,108);c.scale(800*h/(w*460),1);
    brillo(c,0,0,122,'#ffdeac');oval(c,0,0,49,49,'#fff4c1');c.restore();
    for(let j=0;j<23;j++) {
      const x=azar(sem)*800,y=56+azar(sem)*189;
      panel(c,x,y,90,6,'#ffe8be3b');
      panel(c,x+22,y-5,39,10,'#ffe8be2b');
    }
    trazo(c,'M0 241L91 214Q256 175 331 80L398 80Q498 176 702 227L800 242V370H0Z',tinte(c,92,167,'#594d98','#9a6085'));
    trazo(c,'M225 160Q298 120 331 80L398 80Q447 131 489 146L409 122L418 140L391 123L382 141L362 117L329 146L336 123L281 152L300 129Z','#ffd5ba');
    for(let k=0;k<2;k++){
      c.save();if(k){c.translate(800,0);c.scale(-1,1);}
      trazo(c,'M0 153Q121 163 207 270T451 278V438H0Z','#483369');
      for(let j=0;j<70;j++){
        const x=azar(sem)*401,y=169+Math.min(116,x*.4)+azar(sem)*50;
        oval(c,x,y,14+azar(sem)*20,14+azar(sem)*12,j%2?'#633a70':'#58376b');
      }
      c.restore();
    }
    for(let k=0;k<7;k++){
      const x=k*133, y=288+sen(k)*16;
      panel(c,x-66,y,132,121,'#39254a');
      panel(c,x-58,y+12,116,71,tinte(c,y,86,'#dc5856','#ffbd74','#ffec9f'));
      for(let j=-3;j<=3;j++){
        raya(c,x+j*16,y,x+j*16,y+80,'#ae4c4c',2);
        if(j%2===0)oval(c,x+j*16,y+64,8,11,'#8b4351');
      }
      c.save();c.translate(x,y);
      trazo(c,'M-70 0L-43 -37H43L70 0Z','#1a2040','#a35273',3);
      for(let j=-2;j<=2;j++){
        panel(c,j*25-12,-5,23,26,k%2?'#8f3563':'#213e60');
        if(!j)petalo(c,0,7,8,oro);
      }
      c.restore();
    }
    c.fillStyle='#311d40';c.fillRect(0,368,800,92);
    for(let k=0;k<55;k++){
      const x=azar(sem)*800,y=330+azar(sem)*60;
      oval(c,x,y,12,14,'#351d42');oval(c,x,y+25,18,19,'#351d42');
    }
    for(let k=0;k<9;k++){
      const x=k*100;
      panel(c,x+2,412,96,48,'#643544');
      raya(c,x+10,431,x+70,431,'#93474c',3);
    }
    panel(c,0,396,800,19,tinte(c,396,19,'#ffc473','#ab5151','#51233e'));
    for(let j=-1;j<=1;j+=2){
      c.save();c.translate(j<0?0:800,0);c.scale(-j,1);
      trazo(c,'M0 0H126Q59 117 64 203T82 393H0Z',tinte(c,28,351,'#e54e59','#661044','#321940'));
      trazo(c,'M0 2H73Q25 171 36 272L0 336Z','#41194b');
      raya(c,12,247,71,237,'#febd68',10);raya(c,12,242,71,232,'#fff09e',4);
      petalo(c,43,147,19,'#ffc995');
      c.restore();
    }
    for(let k=0;k<12;k++){
      const x=24+k*68,y=16+66*sen(k*Math.PI/11);
      const u=24+(k+1)*68,v=16+66*sen((k+1)*Math.PI/11);
      raya(c,x,y,u,v,'#321934',4);raya(c,x,y,x,y+17,tinta,2);
      brillo(c,x,y+29,41,'#ffab39');
      oval(c,x,y+29,13,17,tinte(c,y+11,32,'#fe5e46','#fff1ae','#fa694f'));
      for(let i of [-1,1])panel(c,x-8,y+28+i*17,16,4,tinta);
    }
    return a;
  }
  const zumos=['#ff6974','#ffad22','#ff8ab0'];
  // Tres frutas japonesas. El cruzado se reconoce por la silueta de
  // amuleto y la X clara además del color.
  function pieza(id){
    const cv=lienzo(180,180),c=cv.getContext('2d');
    c.translate(90,90);c.scale(1.36,1.36);c.lineJoin=c.lineCap='round';
    if(id===3){
      raya(c,0,-44,-13,-50,oro,7);raya(c,0,-44,13,-50,oro,7);
      trazo(c,'M-38 -22L-21 -41H21L38 -22V43H-38Z','#221532','#ffbe59',6);
      trazo(c,'M-32 -20L-18 -35H18L32 -20V36H-32Z','#6b2879','#e25088',3);
      oval(c,0,-32,4,4,oro);
      for(const k of [-1,1]){
        raya(c,17*k,-14,-17*k,21,tinta,16);
        raya(c,17*k,-14,-17*k,21,'#fff4b0',10);
        raya(c,17*k,-14,-17*k,21,'#fff',5);
      }
      return cv;
    }
    if(id===0) {
      oval(c,0,0,44,44,tinta);oval(c,0,0,41,41,tinte(c,-38,77,'#bbec71','#2cbe8b','#135447'));
      for(let k=-2;k<=2;k++){
        c.save();c.scale(k/2||.11,1);
        trazo(c,'M0 -39C41 -27 42 18 0 39Q55 23 38 -16Q25 -36 0 -39Z','#186653');
        c.restore();
      }
      trazo(c,'M0 -33Q-5 -59 13 -51T5 -45',null,'#438045',5);
    }
    if(id===1){
      oval(c,0,1,45,42,tinta);oval(c,0,0,42,39,tinte(c,-40,80,'#fff784','#ffb629','#e75b25'));
      for(let k=0;k<14;k++)oval(c,30*sen(k*1.8),26*cos(k*3),1.7,1.7,'#f69023');
      trazo(c,'M0 -33Q-19 -47 -23 -34Q-27 -52 0 -44Q24 -55 30 -27L6 -34L2 -28Z','#3ea261','#1b6343',2);
    }
    if(id===2){
      trazo(c,'M-2 -31C36 -65 68 -2 22 30Q4 39 0 44Q-4 39 -22 30C-63 3 -45 -50 -2 -31Z',tinte(c,-35,78,'#ffe0ae','#ff94a6','#da4774'),tinta,3);
      trazo(c,'M0 -32Q17 -12 3 6',null,'#df5778',3);
      trazo(c,'M-2 -29Q-39 -25 -39 -59Q-7 -60 -2 -29Z','#38a978','#155d5d',3);
      raya(c,-23,-45,-7,-31,'#a8ee96',2);
    }
    oval(c,-22,-15,6,11,'#fff9dfb5',.63);oval(c,-11,-24,3,3,seda);
    return cv;
  }

  function preparar() {
    return {piezas:[0,1,2,3].map(pieza),fondos:new Map()};
  }
  function liberar(arte) {
    for(const cv of [...arte.piezas,...arte.fondos.values()])cv.width=cv.height=0;
    arte.fondos.clear();
  }
  function campos(pl,w,h) {
    const cols=pl.length===1?1:pl.length===2?(w>h?2:1):(w/h>.85?2:1);
    const filas=Math.ceil(pl.length/cols),espacio=h/filas;
    return pl.map((p,i)=>{
      const ancho=w/cols;
      const cab=acotar(espacio*.112,23,40);
      const alto=espacio-6-cab;
      return {x:ancho*(i%cols)+3+(i===pl.length-1&&pl.length%cols?ancho*.5:0),y:espacio*Math.floor(i/cols)+3,cab,
        w:ancho-6,h:alto,r:Math.min(alto*.123,(ancho-6)*.11)};
    });
  }

  function hoja(c,ax,ay,bx,by,grueso,k) {
    const ang=Math.atan2(by-ay,bx-ax),largo=Math.hypot(by-ay,bx-ax);
    c.save();c.translate(ax,ay);c.rotate(ang);
    c.globalAlpha=k;
    for(const [tono,g] of [['#37dff990',1.6],['#86fff4',1],['#ffffff',.5]]){
      c.beginPath();c.moveTo(-4,0);
      c.quadraticCurveTo(largo*.44,-grueso*g*2.9,largo+6,0);
      c.quadraticCurveTo(largo*.65,-grueso*.28,-4,0);
      c.fillStyle=tono;c.fill();
    }
    c.restore();
  }
  function espada(c,x,y,longitud,angulo) {
    c.save();c.translate(x,y);c.rotate(angulo);c.scale(longitud/100,longitud/100);
    c.lineJoin='round';
    trazo(c,'M0 -4Q76 0 102 -16Q92 7 0 7Z','#d8f6ff',tinta,2.4);
    trazo(c,'M1 -3Q74 2 98 -13Q75 2 1 4Z','#699ad0');
    trazo(c,'M3 5Q78 6 99 -12Q79 7 3 6Z',seda);
    panel(c,-38,-5,38,11,tinta,2);
    for(let k=0;k<4;k++)raya(c,-34+7*k,-3,-29+7*k,4,'#f34d63',3);
    oval(c,0,0,5,13,tinta);oval(c,0,0,3,11,oro);
    raya(c,-37,-5,-37,5,oro,4);c.restore();
  }
  function mostrarPieza(c,arte,o,u,v,r,angulo) {
    c.save();c.translate(u,v);c.rotate(angulo);
    const h=r*3.1;
    c.drawImage(arte.piezas[o.id],-.5*h,-.5*h,h,h);
    c.restore();
  }
  function interior(c,id,r,k) {
    // La fruta cortada deja a la vista la pulpa y las pepitas.
    c.beginPath();c.arc(0,0,r,0,Math.PI);c.closePath();
    c.fillStyle=['#effebd','#fff0a3','#ffe8c5'][id];c.fill();
    c.lineWidth=r*.08;c.strokeStyle=['#2fba79','#ea752f','#e34475'][id];c.stroke();
    c.beginPath();c.arc(0,0,r*.84,0,Math.PI);c.fillStyle=zumos[id];c.fill();
    if(id===1){
      for(let j=0;j<5;j++)raya(c,0,0,r*.84*cos(j*.79),r*.84*sen(j*.79),seda,r*.04);
    } else if(id===0){
      for(let j=0;j<5;j++)oval(c,(j-2)*.29*r,(.25+.2*(j%2))*r,.042*r,.08*r,tinta,j*.77);
    } else oval(c,0,.23*r,r*.21,r*.17,'#9e3f43',.1*k);
  }
  function trozo(c,o,t,a,arte,quieto){
    const f=(t-o.t)/75, {w,h,r}=a, k=1-suave(f);
    c.save();c.translate(w*o.u,h*o.v);
    c.globalAlpha=k;
    if(o.id===3) {
      oval(c,0,0,r*(1+f),r*(1+f),'#f8326839');
      mostrarPieza(c,arte,o,0,0,r,o.angulo+(!quieto?.11*sen(33*f):0));
    } else if(!quieto) {
      c.rotate(o.giro);
      for(let l=0;l<12;l++){
        const z=(r*.4+r*2.8*f)*(1+.3*sen(l*3.63));
        oval(c,z*sen(l*2.27),z*cos(l*2.27),r*.095,r*.18,l%3?zumos[o.id]:seda,l*2.3);
      }
      for(const s of [-1,1]) {
        c.save();c.translate(s*f*r, s*(.2+1.73*f)*r+(f*f-f*.54)*r*4);
        c.rotate(f*s+.15);c.scale(1,s);interior(c,o.id,r*.93,s);c.restore();
      }
    }
    c.restore();
  }
  function dibujar(c,arte,p,a,t,v,nombre,color,quieto,cierre,demo=false,i=0){
    const {x,y,w,h,r,cab}=a;
    c.save();c.translate(x,y);
    c.beginPath();c.roundRect(0,0,w,h+cab,12);c.clip();
    c.fillStyle=tinta;c.fillRect(0,0,w,cab);
    c.save();c.translate(0,cab);
    c.beginPath();c.rect(0,0,w,h);c.clip();
    const clave=w+'/'+h;
    if(!arte.fondos.has(clave))arte.fondos.set(clave,feriaFondo(Math.min(1240,w*1.4),Math.min(810,h*1.4)));
    c.drawImage(arte.fondos.get(clave),0,0,w,h);
    c.fillStyle='#20074024';c.fillRect(0,0,w,h);
    if(!quieto) for(let j=0;j<8;j++) {
      const xx=w*(.5+.48*sen(j*4+t*.003)),yy=h*((j*.68+t*.0018)%1);
      oval(c,xx,yy,1.8,3,'#ffe0cd99',j+t*.015);
    }
    const fase=(t-v.inicio)/v.dur;
    if(fase<.3&&!cierre){
      const r0=acotar(w*.133,30,120),k=1-suave((fase-.15)/.15);
      c.globalAlpha=k;espada(c,w*.165,FILO*h,r0,-.23);c.globalAlpha=1;
    }
    const piezas=alcance(p,a),riesgo=piezas.some(o=>o.id===3), listas=piezas.length;
    const disponible=t-p.ultimo>=52 && p.cortes<2;
    const doble=disponible&&listas===2&&!riesgo;
    const tono=riesgo?'#ff6997':doble?oro:listas?agua:seda;
    c.save();c.setLineDash([8,6]);c.globalAlpha=disponible?.95:.25;
    raya(c,0,FILO*h,w,FILO*h,tono,doble?3:1.5);c.restore();
    const b=acotar(h*.064,10,28);
    for(const s of [-1,1]){
      c.save();c.translate(s<0?w:0,FILO*h);c.scale(s*b/20,b/20);
      trazo(c,'M0 -17L24 0L0 17Z',tono,tinta,2);c.restore();
    }
    for(const o of p.cosas) {
      if(o.cortado||o.v>1.2)continue;
      if(disponible&&piezas.includes(o))brillo(c,o.u*w,o.v*h,r*1.74,tono);
      mostrarPieza(c,arte,o,o.u*w,o.v*h,r,o.angulo);
    }
    for(const o of p.trozos)trozo(c,o,t,a,arte,quieto);
    for(const tr of p.trazos){
      const f=1-suave((t-tr.t)/28);
      hoja(c,tr.a.u*w,tr.a.v*h,tr.b.u*w,tr.b.v*h,r*.39,f);
    }
    if(!quieto && p.trazos.length && !cierre){
      const tr=p.trazos[p.trazos.length-1];
      const ang=Math.atan2((tr.b.v-tr.a.v)*h,(tr.b.u-tr.a.u)*w);
      const longitud=Math.min(r*2.8,w*.26);
      c.globalAlpha=1-suave((t-tr.t)/25);
      espada(c,tr.b.u*w-longitud*.91*cos(ang),tr.b.v*h-longitud*.91*sen(ang),longitud,ang);
      c.globalAlpha=1;
    }
    const tam=acotar(h*.074,14,27);
    let titulo='',fondo=tinta,letraTono=seda;
    if(t-p.acento<53) {
      titulo=p.aviso;fondo=titulo.startsWith('¡Cuidado!')?'#93124d':'#153e54';
    }else if(doble){titulo='¡Doble!';fondo=oro;letraTono=tinta;}
    else if(riesgo&&disponible)titulo='Espera';
    else if(disponible&&listas)titulo='¡Corta!';
    else if(t<72||demo)titulo=demo?'Mira la línea':'Desliza sobre la fruta';
    if(titulo&&!cierre){
      const ancho=Math.min(w*.7,tam*(titulo.length*.6+1.8));
      panel(c,(w-ancho)/2,h*.79,ancho,tam*1.4,fondo,tam*.62);
      letra(c,titulo,w*.5,h*.79+tam*.78,tam,ancho*.9,letraTono);
    }
    if(cierre){
      const k=suave(cierre.t/50);
      c.globalAlpha=k;
      panel(c,w*.18,h*.24,w*.64,h*.56,'#1b1438ed',18);
      letra(c,cierre.titulo,w*.50,h*.408,tam*1.14,w*.54,cierre.gana?oro:seda);
      letra(c,p.puntos+' pts',w*.50,h*.614,tam*1.5,w*.48,agua);
      if(cierre.gana)for(let j=0;j<10;j++){
        const q=j*TAU/10+(quieto?0:k*.16);
        petalo(c,w*(.50+.32*sen(q)),h*(.52+.31*cos(q)),tam*.52,j%2?oro:'#ff9e9b');
      }
    }
    c.restore();
    const gesto=cierre?(cierre.gana?'triunfo':'pena'):t-p.acento<102?
      (p.aviso.startsWith('¡Cuidado!')?'pena':p.aviso.includes('Doble')?'triunfo':'alegria'):
      riesgo?'susto':disponible&&listas?'atento':'reposo';
    const foto=!demo&&G.FZ_GESTOS?.pintar(c,i,cab*.60,cab*.5,cab*.92,color,gesto);
    if(!foto)panel(c,4,cab*.18,8,cab*.64,color,4);
    const margen=foto?cab*1.18:16;
    letra(c,nombre,margen,cab*.54,cab*.58,foto?w*.37-margen:w*.31,seda,'left');
    letra(c,p.vueltas+' / 10',w*.47,cab*.54,cab*.52,w*.18,'#ddcef9');
    for(let j=0;j<2;j++){
      const xx=w*.619+cab*.42*j, yy=cab*.71;
      raya(c,xx,yy,xx+cab*.39,yy-cab*.47,p.cortes<=j?agua:'#614664',3);
      raya(c,xx-2,yy+1,xx+1,yy-2,oro,4);
    }
    letra(c,p.puntos+' pts',w-8,cab*.54,cab*.63,w*.217,oro,'right');
    if(!cierre)raya(c,0,cab,w*(t-v.inicio)/v.dur,cab,oro,2);
    c.restore();
    c.beginPath();c.roundRect(x+1,y+1,w-2,h+cab-2,12);c.lineWidth=2;c.strokeStyle=color;c.stroke();
  }
  function finDeJuego(modo,ps,i,t) {
    if(modo==='s'){
      const n=ps[i].puntos;
      return {t,gana:n>=21,titulo:n>=42?'¡Premio mayor!':n>=21?'¡Premio!':'¡Buen intento!'};
    }
    const max=Math.max(...ps.map(p=>p.puntos)),gana=ps[i].puntos===max;
    const empate=ps.filter(p=>p.puntos===max).length>1;
    return {t,gana,titulo:gana?(empate?'¡Empate!':'¡Victoria!'):ps[i].dobles+' dobles'};
  }

  function juego(S,modo) {
    const {pl,st}=S,C=G.FZK,ov=document.querySelector('#fzov');
    const original=Object.getPrototypeOf(S)?.pl||pl;
    const indices=pl.map((p,i)=>original.includes(p)?original.indexOf(p):i);
    const quieto=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sc=st.newScene();sc.userData.sun.castShadow=false;st.setScene(sc);
    const cv=lienzo(1,1),c=cv.getContext('2d',{alpha:false});
    const arte=preparar(),lista=feria(4294967296*Math.random());
    const ps=pl.map(p=>jugador(G.FZ_CPU(p),4294967296*Math.random()));
    const fin=lista[9].inicio+lista[9].dur;
    let t=0,suma=0,vuelta=0,libre=false,cerrado=false,dim='',areas,terminar;
    const trazando=new Map();
    const marco=document.createElement('div');
    marco.style.cssText='position:absolute;inset:0;z-index:2;touch-action:none';
    ov.appendChild(marco);
    let tex;
    if(G.FZ_NET?.code?.()||st.filmando){
      tex=new (C.T().CanvasTexture)(cv);tex.generateMipmaps=false;
      tex.minFilter=tex.magFilter=1006;tex.colorSpace='srgb';
      sc.background.dispose();sc.background=tex;
      st.render2=r=>r.render(sc,st.cam);
    }else {
      cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      st.host.appendChild(cv);st.retoFiesta=cv;
    }
    const habilitado=i=>libre&&!window.kPause?.paused&&!document.hidden&&!ps[i].nivel&&t<fin;
    function efecto(p,anterior){
      if(p.acento===anterior)return;
      const mal=p.aviso.startsWith('¡Cuidado!');
      if(mal)C.tone(302,0,.19,'triangle',.054,111);
      else {
        C.fxNoise(0,.088,.071,1930);
        C.tone(740,0,.12,'sine',.04,1030);
        if(p.aviso.includes('Doble'))C.tone(1480,.038,.19,'sine',.033,1520);
      }
    }
    function ayuda(i){
      if(!habilitado(i))return;
      const p=ps[i],previo=p.acento,antes=p.ultimo;
      katana(p,t,areas[i]);
      if(antes!==p.ultimo)C.fxNoise(0,.117,.09,1340);
      efecto(p,previo);
    }
    const off=C.pads(pl,'tap',ayuda);
    const caja=ov.querySelector('.fz-pads:last-child');
    const humanos=pl.map((p,i)=>p.kind==='human'?i:-1).filter(i=>i>=0);
    caja.dataset.edges='1';
    caja.style.cssText='top:auto;bottom:calc(10px + env(safe-area-inset-bottom));height:clamp(54px,9vmin,84px);display:flex;justify-content:space-around;padding-inline:max(3%,env(safe-area-inset-left)) max(3%,env(safe-area-inset-right))';
    [...caja.children].forEach((b,k)=>{
      const j=indices[humanos[k]];
      b.style.cssText='--c:'+C.COLS[j]+';position:relative;inset:auto;height:100%;width:auto;aspect-ratio:1;box-sizing:border-box;zoom:1;border-width:3px';
      b.querySelector('img').style.cssText='width:73%;height:73%';
      const nombre=b.querySelector('b');
      nombre.textContent='J'+(j+1)+' · CORTA';
      nombre.style.cssText='font-size:clamp(11px,1.8vmin,15px);padding:2px 5px;bottom:-5px';
    });

    // Un dedo por campo. Las coordenadas se fijan en la plaza de origen
    // incluso si los dedos se cruzan al salir de ella.
    function punto(e) {
      const r=marco.getBoundingClientRect();
      return {x:(e.clientX-r.left)*marco.clientWidth/r.width,
        y:(e.clientY-r.top)*marco.clientHeight/r.height};
    }
    function local(pt,a){
      return {u:acotar((pt.x-a.x)/a.w,0,1),v:acotar((pt.y-a.y-a.cab)/a.h,0,1)};
    }
    function comienzo(e){
      if(!libre)return;
      const pt=punto(e);
      const i=areas.findIndex(a=>pt.x>=a.x&&pt.x<=a.x+a.w&&pt.y>=a.y+a.cab&&pt.y<=a.y+a.cab+a.h);
      if(i<0||!habilitado(i)||[...trazando.values()].some(o=>o.i===i))return;
      e.preventDefault();try { marco.setPointerCapture(e.pointerId); } catch(_){}
      trazando.set(e.pointerId,{i,p:local(pt,areas[i]),inicio:t,abierto:false});
    }
    function movimiento(e){
      const tr=trazando.get(e.pointerId);
      if(!tr||!habilitado(tr.i)||t-tr.inicio>62)return;
      const i=tr.i,p=ps[i],a=areas[i],pt=local(punto(e),a);
      if(!tr.abierto) {
        if(Math.hypot((tr.p.u-pt.u)*a.w,(tr.p.v-pt.v)*a.h)<7)return;
        if(!abrir(p,t,tr.p))return;
        tr.abierto=true;C.fxNoise(0,.117,.09,1340);
      }
      const anterior=p.acento;
      barrer(p,t,pt,a);efecto(p,anterior);
    }
    function soltar(e){
      const tr=trazando.get(e.pointerId);
      if(!tr)return;
      if(e.type==='pointerup')movimiento(e);
      if(tr.abierto)ps[tr.i].gesto=null;
      trazando.delete(e.pointerId);
    }
    marco.addEventListener('pointerdown',comienzo);
    marco.addEventListener('pointermove',movimiento);
    for(const tipo of ['pointerup','pointercancel','lostpointercapture'])marco.addEventListener(tipo,soltar);
    function medir(){
      const w=st.viewW||st.host.clientWidth,h=st.viewH||st.host.clientHeight;
      const id=w+'/'+h;
      if(dim===id)return;
      dim=id;trazando.clear();
      const top=ov.querySelector('.fz-top')?.offsetHeight||48;
      const pie=humanos.length?h-caja.offsetTop+6:8;
      const dpr=Math.min(devicePixelRatio||1,1.65,Math.sqrt((tex||st.ahorro||st.rescate?960000:1700000)/(w*h)));
      cv.width=Math.ceil(w*dpr);cv.height=Math.ceil(h*dpr);c.scale(dpr,dpr);
      c.fillStyle=tinta;c.fillRect(0,0,w,h);
      areas=campos(pl,w,h-top-pie);areas.forEach(a=>a.y+=top);
      for(const f of arte.fondos.values())f.width=f.height=0;
      arte.fondos.clear();
      if(pl.length===3&&areas[0].x<areas[2].x){
        const a=areas[2];
        letra(c,'Doble +6',a.x*.5,a.y+a.h*.48,acotar(w*.023,16,28),a.x*.85,oro);
        letra(c,'Amuleto −3',w-a.x*.5,a.y+a.h*.48,acotar(w*.023,16,28),a.x*.85,'#ffc3e4');
      }
    }
    function pintar(){
      medir();
      ps.forEach((p,i)=>{
        const a=areas[i];
        const cierre=t>=fin?finDeJuego(modo,ps,i,t-fin):null;
        dibujar(c,arte,p,a,t,lista[vuelta],pl[i].name,C.COLS[indices[i]],quieto,cierre,false,i);
      });
      if(tex)tex.needsUpdate=true;
    }
    function cuadro(_,dt){
      if(cerrado||document.hidden||window.kPause?.paused)return;
      try {
        if(libre)suma+=HZ*dt;
        while(t+1<=suma+1e-6&&t<fin+130) {
          t++;
          if(t===fin)st.toma?.cerrar?.(80);
          if(t>=fin)continue;
          if(vuelta<9 && t===lista[vuelta+1].inicio){
            vuelta++;trazando.clear();
            C.tone(263,0,.055,'sine',.032,426);
          }
          ps.forEach((p,i)=>paso(p,t,lista[vuelta],areas[i]));
        }
        if(libre&&vuelta===9&&st.toma?.activa){
          for(let i=0;i<ps.length;i++){
            const p=ps[i];
            // Esperar al final del barrido por si el talismán anula el doble.
            if(p.gesto||p.acento<lista[9].inicio||p.ultimoPlano===p.acento)continue;
            p.ultimoPlano=p.acento;
            st.toma.punto?.(i,p.aviso,p.aviso.includes('Doble')?6:4);
          }
        }
        if(libre||dim!==st.viewW+'/'+st.viewH)pintar();
        if(t>=fin+130) acabar();
      }catch(e){cerrar();console.error(e);}
    }
    function acabar(){
      st._fzGo=libre=false;
      const pos=st.upd.indexOf(cuadro);
      if(pos>=0)st.upd.splice(pos,1);
      off();trazando.clear();marco.remove();
      terminar?.(resultado(modo,ps));terminar=null;
    }
    function cerrar(){
      if(cerrado)return;
      cerrado=true;acabar();st.cierresMini?.delete(cerrar);
      if(st.retoFiesta===cv)delete st.retoFiesta;
      cv.remove();cv.width=cv.height=0;liberar(arte);
    }
    st._fzGo=false;
    st.cierresMini?.add(cerrar);
    return (async()=>{
      try{
        medir();ps.forEach((p,i)=>paso(p,0,lista[0],areas[i]));
        pintar();st.upd.push(cuadro);
        const quitarSitios=G.FZ_UBICAR?.(ov,pl,()=>{
          const w=st.viewW||st.host.clientWidth,h=st.viewH||st.host.clientHeight;
          return areas.map((a,i)=>({x:100*(a.x+a.w*.18)/w,y:100*(a.y+(a.cab||0)+a.h*.55)/h,color:C.COLS[indices[i]]}));
        });
        try{await C.countdown();}finally{quitarSitios?.();}
        if(cerrado||st.dead)return resultado(modo,ps);
        libre=st._fzGo=true;
        return await new Promise(resolve=>{terminar=resolve;});
      }catch(e){cerrar();throw e;}
    })();
  }

  // Demostración interactiva, sin vídeo externo. La segunda tanda enseña
  // cómo dejar pasar el talismán antes de encadenar el siguiente doble.
  function ejemplo(o) {
    const cl=o.querySelector('.fz-mp-clip');if(!cl)return;
    const cv=lienzo(768,432),c=cv.getContext('2d',{alpha:false});
    const arte=preparar(),ruta=feria(37390),p=jugador(0,107);
    const a={x:0,y:0,w:768,h:388,r:47,cab:44};
    const pausar=document.createElement('button');
    let quieto=window.matchMedia('(prefers-reduced-motion: reduce)').matches, t=0,ahora=0,k=0;
    pausar.type='button';pausar.style.cssText='position:absolute;bottom:6px;right:7px;color:#fff;background:#281943ec;border:1px solid #ffdb79;border-radius:18px;padding:6px 10px;font:bold 13px system-ui;z-index:2';
    const rotulo=()=>{pausar.textContent=quieto?'Ver ejemplo':'Pausa';};
    pausar.onclick=()=>{quieto=!quieto;rotulo();};rotulo();
    cv.style.cssText='display:block;width:100%;height:100%;position:absolute;inset:0';
    cv.setAttribute('aria-label','Un tajo horizontal corta dos frutas. El amuleto morado se deja pasar.');
    cl.classList.remove('wait');cl.replaceChildren(cv,pausar);
    function avanzar(n) {
      while(n-->0) {
        if(t>=ruta[3].inicio){t=0;k=0;Object.assign(p,jugador(0,107));}
        if(t===ruta[k+1].inicio)k++;
        const v=ruta[k];paso(p,t,v,a);
        if(t===v.inicio+Math.round(v.dur*v.pico))katana(p,t,a);
        t++;
      }
      dibujar(c,arte,p,a,t,ruta[k],'Tu katana','#ff4d6d',false,null,true);
    }
    function animar(hora){
      if(!o.isConnected){cv.width=cv.height=0;liberar(arte);return;}
      if(quieto||document.hidden)ahora=hora;
      else if(hora-ahora>=1000/30){
        avanzar(Math.min(12,Math.floor((hora-ahora)*HZ/1000)));
        ahora=hora-(hora-ahora)%(1000/HZ);
      }
      requestAnimationFrame(animar);
    }
    avanzar(366);requestAnimationFrame(animar);
  }

  const propios=new Set();
  for(const [modo,lista,n] of [
    ['g',G.FZ_MINI,'Katana en la feria'],
    ['d',G.FZ_DUEL,'Duelo de katanas'],
    ['s',G.FZ_SOLO,'La katana del frutero']
  ]) {
    const meta=modo==='s'?'Suma 21 puntos para el premio o 42 para el mayor.':'Gana quien sume más puntos en diez tandas.';
    // La casilla de premio anuncia por sí misma el umbral alcanzado.
    // Evitar la celebración genérica de victoria con un resultado de 1 a 20.
    const m=lista.filo={n,e:'刀',ownEnd:modo==='s',noFace:true,noFit:true,noDress:true,
      how:()=> 'Desliza sobre la fruta · O pulsa para cortar por la línea',
      d:meta+' Desliza por la fruta o pulsa para cortar por la línea. Un corte doble suma 6. Evita el amuleto morado.',
      run:S=>juego(S,modo)};
    propios.add(m);
    const clave=modo+':filo';
    G.FZ_COMO[clave]=[meta,'Desliza sobre la fruta o pulsa {A} para cortar por la línea.',
      'Una fruta suma 2. Dos de un tajo suman 6. Tienes dos cortes por tanda.',
      'Evita el amuleto morado con la X. Anula ese corte y resta 3.'];
    if(G.FZ_GPMAP)G.FZ_GPMAP[clave]={b:['Cortar sobre la línea'],t:'Desliza por la fruta'};
  }
  const clip=G.FZ_CLIP,previa=G.FZ_PREVIA;
  G.FZ_CLIP=m=>propios.has(m)?'':clip(m);
  G.FZ_PREVIA=Object.assign((m,...args)=>{
    const o=previa(m,...args);
    if(propios.has(m))ejemplo(o);
    return o;
  },previa);
})();
