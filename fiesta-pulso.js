// Fiesta · Jardín de luciérnagas. Los fūrin son campanillas de viento.
// La demostración y los cuatro carriles usan la misma física y el mismo dibujo.
(() => {
  'use strict';
  const G = K.games, PASO = 120, N = 16, CENTRO = .066, RADIO = .05;
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const sen = Math.sin, TAU = Math.PI * 2;
  const suave = t => (t=limitar(t,0,1), t*t*(3-2*t));
  const tinta = '#171535', crema = '#fff9dc', oro = '#ffd365';
  const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Las cuatro rutas conservan las distancias y el tempo. La flor de cada
  // paso marca el centro de la abertura, independientemente del tamaño o DPR.
  function circuito(variante) {
    const ys = [0,1,2,0,-1,-2,0,2,1,-1,0,2,0,-2,-1,1];
    if (variante & 2) ys.splice(5, 7, 0,2,1,-1,0,-2,-1);
    let tick = 2*PASO;
    return ys.map((y,j) => {
      if (j) tick += j <= 5 ? 180 : j <= 10 ? 150 : 120;
      return { tick, y:.5 + (variante & 1 ? -1 : 1) * y * .104,
        hueco: j<5 ? .275 : j<11 ? .251 : .23 };
    });
  }
  function vuelo(nivel, semilla) {
    return { nivel, semilla, y:.5, vel:0, pulso:-100, paso:0, puntos:0, racha:0,
      premio:0, cuando:-200, proximo:0, error:0 };
  }
  function azar(p) {
    p.semilla = (Math.imul(1664525,p.semilla) + 1013904223) >>> 0;
    return p.semilla / 4294967296;
  }
  function subir(p,t) {
    if (t - p.pulso < 17) return false;
    p.pulso = t;
    p.vel = -.67;
    return true;
  }
  // La CPU decide si dar un toque normal. Nunca cambia la altura ni ve un
  // paso anterior a su aparición. El nivel regula demora y error de cálculo.
  function decidir(p,t,meta) {
    const nivel = p.nivel;
    if (t < p.proximo) return;
    p.proximo = t + [0,29,21,13,5][nivel] + Math.floor(azar(p)*7);
    const dt = (meta.tick-t)/PASO;
    const y = .5 + (meta.y-.5)*suave((1.4-dt)/.85);
    const error = [0,.42,.302,.174,.045][nivel];
    if (dt > .61 || !p.error) p.error = (azar(p)*2-1)*error;
    const mira = Math.min(.11,dt);
    if (p.y + p.vel*mira > y + p.error + .045 && p.vel > -.26) subir(p,t);
  }
  function avanzar(p,t,ruta) {
    const m = ruta[p.paso];
    if (!m) return;
    if (p.nivel) decidir(p,t,m);
    p.vel = Math.min(1,p.vel+2.68/PASO);
    p.y += p.vel/PASO;
    if (p.y < RADIO) { p.y=RADIO; p.vel=0; }
    if (p.y > 1-RADIO) { p.y=1-RADIO; p.vel=0; }
    if (t !== m.tick) return;
    const d = Math.abs(p.y-m.y);
    p.premio = d <= CENTRO ? 3 : d+RADIO <= m.hueco ? 1 : 0;
    p.puntos += p.premio;
    p.racha = p.premio ? p.racha+1 : 0;
    p.cuando = t;
    p.paso++;
    if (!p.premio) p.vel *= .3;
    return true;
  }

  // Vocabulario del dibujo, en coordenadas CSS. La ilustración del jardín
  // y los dos racimos se pintan una sola vez por cambio de formato.
  const lienzo = (w,h) => {
    const cv=document.createElement('canvas');
    cv.width=Math.ceil(w); cv.height=Math.ceil(h); return cv;
  };
  function oval(c,x,y,w,h,f,a=0) {
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill();
  }
  function raya(c,x,y,u,v,f,w=1) {
    c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function trazo(c,d,f,b,w=1) {
    const p = new Path2D(d);
    if (f) { c.fillStyle=f; c.fill(p); }
    if (b) { c.lineWidth=w;c.strokeStyle=b;c.stroke(p); }
  }
  function degradado(c,y,h,...tonos) {
    const f = c.createLinearGradient(0,y,0,y+h);
    tonos.forEach((x,i)=>f.addColorStop(i/(tonos.length-1),x));
    return f;
  }
  function halo(c,x,y,r,t) {
    const f=c.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,t+'bb');f.addColorStop(.4,t+'54');f.addColorStop(1,t+'00');
    c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function pastilla(c,x,y,w,h,f,b) {
    c.beginPath();c.roundRect(x,y,w,h,h*.45);c.fillStyle=f;c.fill();
    if(b){c.strokeStyle=b;c.lineWidth=1.5;c.stroke();}
  }
  function texto(c,s,x,y,r,w,col=crema,al='center') {
    c.textAlign=al;c.textBaseline='middle';
    c.font='900 '+r+'px "Baloo 2",system-ui,sans-serif';
    c.fillStyle=col;c.fillText(s,x,y,w);
  }
  function destello(c,x,y,r,f) {
    c.beginPath(); c.moveTo(x,y-r*1.45);
    for (const k of [1,-1]) {
      c.quadraticCurveTo(x,y,x+k*r,y);
      c.quadraticCurveTo(x,y,x,y+k*r*1.45);
    }
    c.fillStyle=f;c.fill();
  }
  function flor(c,x,y,r) {
    for(let j=0;j<5;j++){
      const a=j*TAU/5;
      oval(c,x+sen(a)*r*.57,y-Math.cos(a)*r*.57,r*.37,r*.56,'#ffcadb',a);
    }
    oval(c,x,y,.38*r,.38*r,'#ff6b96');
    oval(c,x,y,.17*r,.17*r,oro);
  }
  function fondo(w,h) {
    const cv=lienzo(w,h), c=cv.getContext('2d');
    c.scale(w/800,h/400);
    c.fillStyle=degradado(c,0,365,'#171341','#313378','#74519b','#e38896');
    c.fillRect(0,0,800,400);
    const gen={semilla:730};
    for(let j=0;j<120;j++) oval(c,800*azar(gen),260*azar(gen),1,1,'#fff2cf8c');
    // La luna, los tejados y sus reflejos se mantienen redondos en vertical.
    c.save();c.translate(526,112);c.scale(h/w*2,1);
    halo(c,0,0,144,'#ffda85');
    oval(c,0,0,54,54,degradado(c,-55,103,'#fffcec','#ffe4a9'));
    oval(c,15,-13,12,12,'#f5bc801c');oval(c,-29,19,7,7,'#fabe831c');
    c.restore();
    for(let j=0;j<16;j++){
      const x=azar(gen)*800,y=72+azar(gen)*145;
      pastilla(c,x,y,40+azar(gen)*94,4,'#ffcbc12b');
      pastilla(c,x+18,y-4,52,7,'#ffcfbe20');
    }
    trazo(c,'M0 244Q63 229 95 210T172 215Q287 262 373 213T502 204Q615 256 731 172L800 162V400H0Z','#695295');
    trazo(c,'M0 200Q93 165 230 253T490 240Q563 218 672 254T800 201V400H0Z','#403d7d');
    function templo(x,y,s) {
      c.save();c.translate(x,y);c.scale(s*h/w*2,s);c.lineCap='round';
      raya(c,0,-161,0,-86,'#221b4c',4);
      for(let j=0;j<5;j++)oval(c,0,-140+j*6,5,2,'#2a1d49');
      for(let j=0;j<3;j++){
        c.save();c.translate(0,-85+j*36);c.scale(.75+j*.1,1);
        c.fillStyle='#291e50';c.fillRect(-48,-4,96,56);
        for(let k=-3;k<=3;k++){
          c.fillStyle=j===1?'#ffae6b':'#ec8790';c.fillRect(k*12-4,8,8,14);
          c.fillStyle='#fff3ad';c.fillRect(k*12-3,10,6,5);
        }
        trazo(c,'M-77 -11 Q-40 -3 0 -42 Q40 -3 77 -11 Q65 2 50 2 H-50 Q-65 2 -77 -11','#242044','#d07b93',2);
        c.restore();
      }
      c.restore();
    }
    templo(621,280,.99);templo(172,284,.64);
    trazo(c,'M0 234Q83 270 133 269T282 294Q500 277 661 272T800 248V400H0Z','#262251');
    for(let j=0;j<75;j++){
      const x=azar(gen)*800,y=248+44*sen(3.14*x/800);
      oval(c,x,y,10+azar(gen)*18,7+azar(gen)*20,'#24224d');
    }
    c.fillStyle=degradado(c,299,101,'#615394','#243871','#122447');
    c.fillRect(0,300,800,100);
    for(let j=0;j<190;j++){
      const x=azar(gen)*800,y=300+azar(gen)*100;
      raya(c,x,y,x+6+azar(gen)*40,y,'#baa1ed42',1.5);
    }
    for(let j=0;j<35;j++){
      const y=303+j*3;
      const x=511+sen(j*3.4)*18;
      raya(c,x-azar(gen)*29,y,x+azar(gen)*28,y,'#ffd6938c',1.8);
    }
    c.save();c.translate(338,304);c.scale(h/w*2,1);
    for(let k of [-1,1]){
      raya(c,k*43,-89,k*46,2,'#3c2451',11);raya(c,k*41,-89,k*44,0,'#e75b50',5);
      raya(c,k*46,-15,k*46,2,'#211e4b',13);
      halo(c,k*66,-37,36,'#ff953c');
      raya(c,k*66,-75,k*66,-39,tinta,2);
      oval(c,k*66,-39,8,12,'#ff824f');oval(c,k*66,-39,5,10,'#ffef8e');
      raya(c,k*66,10,k*66,28,'#ffb48166',4);
    }
    trazo(c,'M-81 -100 Q0 -82 81 -100 L72 -85 Q0 -72 -72 -85Z','#1e1a41','#e87353',3);
    raya(c,-60,-63,60,-63,'#ff7758',6);raya(c,0,-86,0,-66,oro,9);
    for(let k of [-1,1])for(let j=0;j<9;j++){
      const y=8+j*6;
      raya(c,k*46+sen(j*3)*3-9,y,k*46+sen(j*3)*3+10,y,'#e8756880',3);
    }
    c.restore();
    for(let k of [-1,1]){
      c.save();c.translate(k<0?800:0,0);c.scale(k,1);
      trazo(c,'M0 264 Q95 287 200 406H0Z','#111939');
      for(let i=0;i<80;i++){
        const x=azar(gen)*215,y=286+x*.5+azar(gen)*66;
        oval(c,x,y,10,6,['#142948','#1c4661','#26677a'][i%3],i%2?.53:-.53);
        if(i%8===0)flor(c,x,y,6);
      }
      c.restore();
    }
    return cv;
  }
  // Glicinas, cuerda de paja y nudo rojo. El borde dorado coincide con
  // el límite de la rama que se comprueba al pasar por ella.
  function rama(arriba) {
    const cv=lienzo(180,500), c=cv.getContext('2d'), gen={semilla:arriba?92:874};
    c.translate(90,500);
    if (!arriba) { c.scale(1,-1); c.translate(0,500); }
    c.lineCap='round';
    trazo(c,'M-14 -516 Q10 -382 -8 -258 T-9 -17 H10 Q1 -162 16 -254 T16 -516Z','#301b4e','#39235b',6);
    for(let j=0;j<13;j++) {
      const y=-36-j*39, x=sen(j*.78)*11, d=j%2?1:-1;
      raya(c,x,y,x+34*d,y-43,'#37225a',9);
      raya(c,x,y,x+34*d,y-43,'#9f5478',2);
      for(let k of [-1,1]){
        const z=x+d*26+k*8;
        oval(c,z,y-36,22,10,k<0?'#214365':'#279081',-d*.64);
        oval(c,z,y-39,18,3,'#79c2a0',-d*.64);
        if (arriba || j>0) for(let l=0;l<4;l++){
          const r=10-l*1.6, a=z+sen(j+l)*4,b=y-24+l*11;
          oval(c,a,b,r*1.4,r,['#483487','#7960c3','#bd80e1','#ffb9da'][l],d*.5);
          oval(c,a-r*.44,b-1,r*.52,r*.74,'#ffe1e6a0',.5);
        }
      }
      if (j%2) flor(c,x-2,y,12+azar(gen)*5);
    }
    for(let j=-1;j<=1;j++) {
      raya(c,j*11,-31,j*11,-12,'#74274c',10);
      raya(c,j*11,-31,j*11,-12,'#f6574e',6);
      raya(c,j*11-1,-28,j*11-1,-18,'#ffad55',2);
    }
    pastilla(c,-31,-19,62,17,'#903454','#fd9048');
    pastilla(c,-29,-13,58,10,oro);
    raya(c,-24,-8,24,-8,crema,3);
    flor(c,0,-29,15);
    return cv;
  }

  // Cabeza y alas comparten el eje de vuelo. Al impulsarse aletea con
  // fuerza y el abdomen se enciende, al fallar cierra brevemente los ojos.
  function espiritu(c,x,y,r,p,t,i,color,quieto) {
    const salto=1-suave((t-p.pulso)/39), brillo=1-suave((t-p.cuando)/71);
    const gana=(p.premio===3 && brillo>.3)||(p.paso===N && p.puntos>0 && t>p.cuando+74), fallo=!p.premio && brillo>.42;
    const pulso=quieto?.5:sen(t*.34+i)*.5+.5;
    c.save();c.translate(x,y);c.scale(r/32,r/32);
    if (!quieto) c.rotate(limitar(p.vel*.29,-.3,.3));
    halo(c,-26,3,48+salto*22,'#f8de71');
    c.lineJoin='round';c.lineCap='round';
    for(const k of [-1,1]){
      c.save();c.translate(-8,-10);c.rotate((.52+pulso*.68+salto*.4)*k);
      trazo(c,'M2 0Q-13 -16 -37 -10C-61 -4 -35 18 2 0Z',degradado(c,-12,25,'#faf9ff','#89e6ffba'),'#fff4c5',2);
      raya(c,-4,0,-33,-2,'#fffeef',1.5);c.restore();
    }
    oval(c,-19,5,20,15,tinta);oval(c,-21,4,16,12,degradado(c,-6,25,'#fffde0','#ffdf54','#ff9d48'));
    raya(c,-28,1,-24,-3,'#fff',4);
    for(const k of [-1,1]) {
      raya(c,9+k*8,-15,11+k*13,-29,tinta,3);
      oval(c,11+k*13,-30,4,4,oro);
    }
    oval(c,6,0,25,24,tinta);
    oval(c,6,-1,22,21,color);
    oval(c,9,3,18,15,crema);
    oval(c,0,-17,7,2,'#ffffff98',-.28);
    oval(c,-5,8,4,2.5,'#ff92a0');oval(c,23,8,3.2,2.3,'#ff92a0');
    const ojos=fallo||gana||(!quieto&&(t+i*53)%363<8);
    for(const k of [2,17]) {
      if (ojos) {
        c.beginPath();c.moveTo(k-3,2);c.quadraticCurveTo(k,gana?-4:7,k+3,2);
        c.strokeStyle=tinta;c.lineWidth=2.8;c.stroke();
      } else {
        oval(c,k,1,3.8,5.3,tinta);oval(c,k+.95,-1.5,1.6,1.8,'#fff');
      }
    }
    if (fallo) oval(c,10,9,2.4,2.7,tinta);
    else trazo(c,'M6 7Q10 10 14 7Q10 17 6 7Z','#c54363',tinta,1.5);
    flor(c,-10,-15,8);
    if(salto>.6&&!quieto)destello(c,-32,9,7*salto,'#fff');
    c.restore();
  }

  function campana(c,x,y,r,t) {
    c.save();c.translate(x,y);
    c.scale(r/20,r/20);
    halo(c,0,0,56,'#ffdd68');
    c.rotate(.12*sen(t*.05));
    trazo(c,'M0 12L-5 39L4 35L6 11Z','#e75a58','#fff9b4',1.5);
    raya(c,0,14,0,28,'#ffe1b8',1);
    oval(c,0,-17,4,6,oro);
    trazo(c,'M-19 9C-21 -26 21 -26 19 9Q0 15 -19 9Z',
      degradado(c,-16,27,'#fffde3','#ffbf31','#e85b22'),'#fff4b3',2);
    oval(c,0,11,19,4,'#893446');oval(c,-9,-7,4,6,crema,.68);
    oval(c,0,13,5,5,oro);destello(c,3,-2,6,'#ffffde');
    c.restore();
  }

  function dibujar(c,arte,a,p,t,ruta,quieto,meta,fin,demo=false) {
    const {w,h,color,nombre,i}=a;
    const cab=limitar(h*.133,24,46), alto=h-cab-5;
    const r=limitar(Math.min(alto*RADIO,w*.047),8,27), baseX=w*.329;
    const y=cab+alto*(p.y+(.49-p.y)*suave((t-fin)/100));
    const cuadro=t-p.cuando, res=1-suave(cuadro/88);
    const final=suave((t-fin)/96);
    const x=baseX+w*(meta?.073:.045)*final;
    c.save();c.beginPath();c.roundRect(0,0,w,h,12);c.clip();
    c.drawImage(arte.jardin,0,0,w,h);
    if(!quieto) for(let k=0;k<14;k++){
      const u=w*((k*1.387-t/3100+2)%1),v=h*(.24+.64*(k*.63%1)+sen(t*.018+k)*.04);
      oval(c,u,v,1.6,1.6,k%3?'#fbff9d9c':'#ffe3ce98');
    }
    // Las ramas se abren justo tras el cruce. La parte decorativa de las
    // alas y las antenas queda fuera de la prueba de contacto.
    for(let j=Math.max(0,p.paso-1);j<Math.min(p.paso+3,N);j++){
      const m=ruta[j], delta=m.tick-t;
      const u=baseX+delta*w/260;
      if(u>w+r*4||u< -r*4) continue;
      const v=cab+alto*m.y, hueco=m.hueco*alto;
      const extra=delta<0&&p.premio&& !quieto?suave(-delta/25)*r*2:0;
      const an=r*6.1, am=an*500/180;
      c.drawImage(arte.techo,u-an*.5,v-hueco-am-extra,an,am);
      c.drawImage(arte.suelo,u-an*.5,v+hueco+extra,an,am);
      if(delta>0){
        if(j===p.paso) {
          c.save(); c.setLineDash([r*.22,r*.67]); c.lineCap='round';
          raya(c,baseX,v,u,v,'#fff1a385',2); c.restore();
          if(Math.abs(y-v)>hueco-r && u>baseX+r*4 && !final){
            const dir=Math.sign(v-y);
            c.save();c.translate(x+r*2.3,y+dir*r*.28);c.scale(r*.066,dir*r*.066);
            trazo(c,'M-11 -6L0 5L11 -6L11 4L0 15L-11 4Z',crema,'#212149',2);c.restore();
          }
        }
        campana(c,u,v,alto*CENTRO,quieto?0:t);
      }
    }
    const vencedor=final&&meta;
    if (vencedor) {
      halo(c,x,y,r*5,'#ffd86b');
      if(!quieto)for(let k=0;k<13;k++){
        const a=k*TAU/13+t*.01,d=(1.75+final*1.35)*r;
        destello(c,x+sen(a)*d,y+Math.cos(a)*d,final*r*.24,k%2?oro:crema);
      }
    }
    if(!quieto) for(let k=0;k<7;k++){
      const z=(t*.017+k/7)%1;
      oval(c,x-r*(1.3+z*2.6),y+sen(t*.048+k*.78)*r*.35,r*.12*(1-z),r*.12*(1-z),oro);
    }
    espiritu(c,x,y,Math.max(10,r*1.45)*(1+final*(quieto?0:.45)),p,t,i,color,quieto);
    if(res&&!quieto)for(let j=0;j<9;j++) {
      const ang=j*TAU/9, d=(1.2+3*Math.sqrt(1-res))*r;
      const u=x+sen(ang)*d,v=y+Math.cos(ang)*d;
      if(p.premio)destello(c,u,v,res*r*.28,j%2?crema:oro);
      else oval(c,u,v,res*r*.24,res*r*.42,'#ffa6d0',ang);
    }
    if (res && !final) {
      const u=x+2.2*r,v=limitar(y-r*2.2,cab+13,h-20);
      const s=p.premio?'+'+p.premio:'¡Sigue!';
      const b=limitar(h*.066,15,24);
      c.globalAlpha=Math.min(1,res*2.5);
      pastilla(c,u-b*1.45,v-b*.7,b*2.9,b*1.4,p.premio===3?oro:tinta);
      texto(c,s,u,v+1,b,b*2.65,p.premio===3?tinta:crema);
      c.globalAlpha=1;
    }
    if(final){
      const u=w*.736,b=limitar(h*.068,16,28);
      c.globalAlpha=final;
      pastilla(c,u-w*.172,h*.46,w*.344,b*1.74,tinta,meta?oro:'#ab99dc');
      texto(c,p.puntos+' pts',u,h*.46+b*.92,b,w*.3,meta?oro:crema);
      c.globalAlpha=1;
    }
    c.fillStyle='#180f35de';c.fillRect(0,0,w,cab);
    const f=cab*.59;
    const gesto=cuadro<96?(p.premio===3?'triunfo':p.premio?'alegria':'pena'):'atento';
    if(demo||!G.FZ_GESTOS?.pintar(c,i,cab*.58,cab*.5,cab*.92,color,gesto)){
      oval(c,cab*.58,cab*.5,cab*.35,cab*.35,color);
      texto(c,i+1,cab*.58,cab*.55,f*.84,cab*.54,crema);
    }
    texto(c,nombre,cab*1.13,cab*.54,f,w*.32,crema,'left');
    if(demo) {
      const tocar=t-p.pulso<28;
      pastilla(c,w*.48,2,w*.34,cab-5,tocar?oro:'#473575');
      texto(c,tocar?'Toca para subir':'Espera y baja',w*.65,cab*.56,f,w*.29,tocar?tinta:crema);
    } else {
      if(p.racha>=3&&w>325)texto(c,'Racha '+p.racha,w*.52,cab*.55,f*.87,w*.15,'#9affd9');
      texto(c,p.paso+' / '+N,w*.718,cab*.55,f*.82,w*.19,'#e1d5ff');
    }
    pastilla(c,w*.835,cab*.09,w*.15,cab*.8,'#513356');
    texto(c,p.puntos+' pts',w*.91,cab*.56,f,w*.129,oro);
    c.fillStyle='#fdda88'; c.fillRect(0,cab-2,w*limitar(t/fin,0,1),2);
    c.restore();
    c.beginPath();c.roundRect(1,1,w-2,h-2,12);
    c.lineWidth=2;c.strokeStyle=vencedor?oro:color;c.stroke();
  }

  // Los mandos de los jugadores comparten una franja fuera del jardín.
  // Se conserva el botón nativo con su color para mando físico y remoto.
  function controles(C,ov,pl,pulsar) {
    const off=C.pads(pl,'tap',pulsar);
    const caja=ov.querySelector('.fz-pads:last-child');
    if(!caja) return {off};
    caja.dataset.edges='1';
    caja.style.cssText='top:auto;bottom:calc(10px + env(safe-area-inset-bottom));height:clamp(54px,10vmin,88px);display:flex;justify-content:space-around;padding-inline:max(3%, env(safe-area-inset-left)) max(3%,env(safe-area-inset-right))';
    const humanos=pl.map((p,i)=>p.kind==='human'?i:-1).filter(i=>i>=0);
    [...caja.children].forEach((b,k)=>{
      b.style.cssText+=';position:relative;inset:auto;height:100%;width:auto;aspect-ratio:1;box-sizing:border-box;zoom:1;border-width:3px';
      b.querySelector('img').style.cssText='width:73%;height:73%';
      const nombre=b.querySelector('b');
      nombre.textContent='J'+(humanos[k]+1)+' · SUBIR';
      nombre.style.cssText='font-size:clamp(11px,1.8vmin,15px);padding:2px 5px;bottom:-5px';
    });
    return {off,caja};
  }

  function zonas(w,h,pl,C) {
    const cols=pl.length>1 && ((w/h>1.24 && pl.length>2) || w/h>2.15) ? 2 : 1;
    const filas=Math.ceil(pl.length/cols);
    return pl.map((p,i)=>{
      const ultimo=i===pl.length-1 && pl.length%cols;
      const alto=h/filas;
      const ancho=ultimo?w:w/cols;
      return {i,nombre:p.name,color:C.COLS[i],x:i%cols*ancho+3,y:Math.floor(i/cols)*alto+3,
        w:ancho-6,h:alto-6};
    });
  }

  async function jugar(S) {
    const {st,pl}=S,C=G.FZK,ov=document.querySelector('#fzov');
    const sc=st.newScene(); sc.userData.sun.castShadow=false;st.setScene(sc);
    const ruta=circuito(Math.floor(Math.random()*4)),fin=ruta[N-1].tick;
    const pasos=pl.map(p=>vuelo(G.FZ_CPU(p),Math.random()*4294967296));
    const orden=()=>G.FZM.rankBy(pl.length,i=>pasos[i].puntos);
    const cv=lienzo(1,1),c=cv.getContext('2d',{alpha:false}),quieto=reducido();
    const arte={techo:rama(true),suelo:rama(false)};
    let tick=0, tiempo=0, marcas,dimensiones='',off,caja,activo=false,terminar,soltado=false;
    let mejor=-1,sonido=-1;
    // La salida de TV transmite el canvas de Stage. En ese modo se usa la
    // escena de Stage, sin otro renderer ni lectura de píxeles de WebGL.
    let tex;
    if(G.FZ_NET?.code?.()||st.filmando) {
      tex=new (C.T().CanvasTexture)(cv);
      tex.generateMipmaps=false;tex.minFilter=tex.magFilter=1006;tex.colorSpace='srgb';
      sc.background.dispose();sc.background=tex;
      st.render2=r=>r.render(sc,st.cam);
    } else {
      cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      st.host.appendChild(cv);
      st.retoFiesta=cv;
    }
    function preparar(){
      const w=st.viewW||st.host.clientWidth, h=st.viewH||st.host.clientHeight;
      const dpr=Math.min(devicePixelRatio||1,1.65,Math.sqrt((tex||st.ahorro||st.rescate?960000:1700000)/(w*h)));
      if(dimensiones===w+'/'+h+'/'+dpr)return;
      dimensiones=w+'/'+h+'/'+dpr;
      cv.width=Math.ceil(w*dpr);cv.height=Math.ceil(h*dpr);
      const top=ov.querySelector('.fz-top')?.offsetHeight||48;
      const pie=caja?.childElementCount?h-caja.offsetTop+5:8;
      marcas=zonas(w,h-top-pie,pl,C);
      marcas.forEach(z=>z.y+=top);
      c.scale(dpr,dpr);c.fillStyle=tinta;c.fillRect(0,0,w,h);
      if(arte.jardin) arte.jardin.width=arte.jardin.height=0;
      const a=marcas[0];
      arte.jardin=fondo(Math.min(1120,a.w*dpr),Math.min(640,a.h*dpr));
      if(arte.ancho)arte.ancho.jardin.width=arte.ancho.jardin.height=0;
      const b=marcas[marcas.length-1];
      arte.ancho=b.w!==a.w?{techo:arte.techo,suelo:arte.suelo,
        jardin:fondo(Math.min(1120,b.w*dpr),Math.min(640,b.h*dpr))}:null;
    }
    function pintar(){
      preparar();
      marcas.forEach(a=>{
        c.save();c.translate(a.x,a.y);
        const p=pasos[a.i];
        dibujar(c,a.w===marcas[0].w?arte:arte.ancho,a,p,tick,ruta,quieto,p.puntos===mejor,fin);
        c.restore();
      });
      if(tex)tex.needsUpdate=true;
    }
    function toque(i) {
      if(!activo||window.kPause?.paused||document.hidden||tick>=fin||pasos[i]?.nivel!==0)return;
      if(subir(pasos[i],tick))C.tone(312+i*37,0,.071,'sine',.031,492+i*37);
    }
    function cuadro(_,dt){
      if(soltado||window.kPause?.paused||document.hidden)return;
      try {
        if(activo)tiempo+=dt*PASO;
        while(tick+1<=tiempo+1e-6 && tick<fin+155) {
          tick++;
          for (const p of pasos) {
            if(avanzar(p,tick,ruta) && !p.nivel) sonido=Math.max(sonido,p.premio);
          }
          if(tick===fin) {
            pasos.forEach((p,i)=>st.toma?.punto?.(i,p.premio===3?'¡Al centro!':p.premio?'Paso limpio':'¡Casi!',2+p.premio));
            st.toma?.cerrar?.(310);
            mejor=Math.max(...pasos.map(p=>p.puntos));
            for(const p of pasos) p.vel=0;
          }
        }
        if(sonido>=0) {
          if(sonido) {
            C.tone(sonido===3?978:764,0,.23,'sine',.064);
            if(sonido===3)C.tone(1952,.012,.18,'sine',.018);
          } else C.tone(290,0,.13,'sine',.043,140);
          sonido=-1;
        }
        if(activo||!dimensiones||!dimensiones.startsWith(st.viewW+'/'+st.viewH+'/'))pintar();
        if(tick===fin+155) acabar();
      } catch(e){ cerrar();console.error(e); }
    }
    function acabar() {
      activo=false;st._fzGo=false;
      const idx=st.upd.indexOf(cuadro);if(idx>=0)st.upd.splice(idx,1);
      off?.();terminar?.(orden());terminar=null;
    }
    function cerrar() {
      if(soltado)return;
      soltado=true;acabar();st.cierresMini?.delete(cerrar);
      if(st.retoFiesta===cv) delete st.retoFiesta;
      cv.remove();cv.width=cv.height=0;
      for(const img of [arte.techo,arte.suelo,arte.jardin,arte.ancho?.jardin])if(img)img.width=img.height=0;
    }
    st.cierresMini?.add(cerrar);st._fzGo=false;
    try {
      ({off,caja}=controles(C,ov,pl,toque));
      pintar();st.upd.push(cuadro);
      const quitarSitios=G.FZ_UBICAR?.(ov,pl,()=>{
        const w=st.viewW||st.host.clientWidth,h=st.viewH||st.host.clientHeight;
        return marcas.map((a,i)=>({x:100*(a.x+a.w*.18)/w,y:100*(a.y+(a.cab||0)+a.h*.55)/h,color:C.COLS[i]}));
      });
      try{await C.countdown();}finally{quitarSitios?.();}
      if(soltado||st.dead) return orden();
      activo=st._fzGo=true;
      return await new Promise(resolve=>{terminar=resolve;});
    } catch(e) { cerrar();throw e; }
  }

  function ejemplo(panel) {
    const caja=panel.querySelector('.fz-mp-clip');
    if(!caja)return;
    const cv=lienzo(768,432),c=cv.getContext('2d',{alpha:false});
    const arte={techo:rama(true),suelo:rama(false),jardin:fondo(768,432)};
    const a={w:768,h:432,i:0,color:'#f54271',nombre:'Tu luciérnaga'};
    const ruta=circuito(1),fin=ruta[N-1].tick;
    const pausa=document.createElement('button');
    let espera=reducido(),tick=0,p=vuelo(4,391),ahora=0;
    cv.style.cssText='display:block;width:100%;height:100%;position:absolute;inset:0';
    cv.setAttribute('aria-label','La luciérnaga sube a cada toque, baja al esperar y cruza por la campanilla.');
    pausa.type='button';pausa.style.cssText='position:absolute;bottom:6px;right:7px;color:#fff;background:#281943ec;border:1px solid #ffdb79;border-radius:18px;padding:6px 10px;font:bold 13px system-ui;z-index:2';
    const rotulo=()=>{pausa.textContent=espera?'Ver ejemplo':'Pausa';};
    pausa.onclick=()=>{espera=!espera;rotulo();};rotulo();
    caja.classList.remove('wait');caja.replaceChildren(cv,pausa);
    const pintar=()=>dibujar(c,arte,a,p,tick,ruta,false,false,fin,true);
    function pasar(n){
      while(n-->0){
        if(tick>1040){tick=0;p=vuelo(4,391);}
        avanzar(p,++tick,ruta);
      }
      pintar();
    }
    function animar(t) {
      if(!panel.isConnected) {
        for(const im of [cv,...Object.values(arte)]) im.width=im.height=0;
        return;
      }
      if(espera||document.hidden)ahora=t;
      else if(t-ahora>=1000/30) {
        const n=Math.min(12,Math.floor((t-ahora)*PASO/1e3));
        pasar(n);ahora=t-(t-ahora)% (1000/PASO);
      }
      requestAnimationFrame(animar);
    }
    pasar(156);requestAnimationFrame(animar);
  }

  const juego=G.FZ_MINI.pulso={
    n:'Jardín de luciérnagas',e:'灯',noFace:true,noDress:true,noFit:true,
    d:'Cruza entre las flores. Toca una vez para subir y espera para bajar. Cada paso vale 1 punto, o 3 si rozas la campanilla del centro. Si chocas, sigue jugando.',
    how:()=> 'Un toque para subir · Espera para bajar',run:jugar
  };
  G.FZ_COMO['g:pulso']=[
    'Guía tu luciérnaga entre las flores. Gana quien reúna más puntos.',
    'Cada toque en {A} te eleva. Espera para bajar.',
    'Cruza el hueco para sumar 1 punto. Por la campanilla central ganas 3.',
    'Si chocas, sigue volando. Hay 16 pasos y cada vez van más rápido.'
  ];
  const clip=G.FZ_CLIP, previa=G.FZ_PREVIA;
  G.FZ_CLIP=m=>m===juego?'':clip(m);
  G.FZ_PREVIA=Object.assign((m,...args)=>{
    const o=previa(m,...args);
    if(m===juego)ejemplo(o);
    return o;
  },previa);
})();
