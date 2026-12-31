// Patio de las linternas. Juegos de espacio compartido y pruebas por calle.
// Toda la física se calcula en píxeles lógicos, también para la CPU.
(function(R){
'use strict';
const {juego,W,H,oro,blanco,tinta,coral,aqua,limitar:L,dist,circulo}=R;
const ir=(q,x,y)=>({x:L((x-q.x)*.16,-1,1),y:L((y-q.y)*.16,-1,1)});
const cerca=(q,lista)=>lista.reduce((a,b)=>!a||dist(q,b)<dist(q,a)?b:a,null);
function mover(q,dt,v=80,r=9) {
  const k=v*dt/Math.max(1,Math.hypot(q.dx,q.dy));
  q.x=L(q.x+q.dx*k,r,W-r);
  q.y=L(q.y+q.dy*k,r,H-r);
}
const lados=['Abajo','Arriba','Izquierda','Derecha'];
function paletas(A){
  const {p,id,rango}=A, equipo=id==='parejas',todos=id==='cuatro';
  const b={}, largo=equipo?57:todos?48:62;
  // El farol flotante alarga siete segundos la pala de quien lo golpea.
  // Cada toque del peloteo encoge un poco las palas: ningún punto se eterniza.
  const largoDe=q=>(q.largo>0?largo*1.4:largo)*Math.max(.62,1-.045*(b.toques||0));
  const farol={x:160,y:94,t:6.5,vivo:false};
  A.farol=farol;
  A.pelota=b;
  // Anotamos el punto de contacto, no el centro de la pala. Los reflejos
  // se desvanecen con el reloj del juego y nunca cambian la pelota.
  let zona=-1,fallo=-1,marca=0;
  // Los dos extremos pueden cubrir la costura a la vez. Gana el punto
  // de impacto más próximo. Para un empate exacto se suman los impulsos.
  function defensa(lado,pos){
    let q=null,d=Infinity;
    for(const j of p)if(j.lado===lado){
      const e=Math.abs(pos-j.pos);
      if(e>largoDe(j)*.5+3)continue;
      if(e<d){q=j;d=e;}
    }
    return q;
  }
  const anterior=[-1,-1];

  function saque(lado) {
    b.autor=null;
    const a=rango(-.5,.5)+[Math.PI*.5,-Math.PI*.5,Math.PI,0][lado];
    Object.assign(b,{x:160,y:94,vx:Math.cos(a),vy:Math.sin(a),v:132,espera:.85,toques:0});
  }
  saque(A.dado(todos?4:2));
  p.forEach((q,i)=>{
    q.lado=equipo?Math.floor(i/2):i;
    q.nombreLado=lados[q.lado];
    q.vertical=q.lado>=2;q.puntos=7;
    q.min=equipo?160*(i%2):0;
    q.max=equipo?q.min+160:q.vertical?H:W;
    q.pos=(q.min+q.max)*.5;
    q.error=rango(-18,18);
  });
  A.ai=q=>{
    const pos=q.vertical?b.y:b.x;
    const v=q.vertical?b.vy:b.vx;
    const anticipar=q.nivel*5+3;
    const mov=L((pos+v*anticipar+q.error-q.pos)*.09,-1,1);
    return q.vertical?{y:mov}:{x:mov};
  };
  function rebote(lado){
    const vertical=lado>=2,pos=vertical?b.y:b.x;
    const q=defensa(lado,pos);
    const pared=!todos&&vertical;
    if(!q&&!pared) {
      zona=lado;fallo=A.t;marca=pos;anterior.fill(-1);
      A.tiembla(4);A.pausa(.09);A.chispas(b.x,b.y,oro,16);
      A.efecto(b.x,b.y,coral,'corte',25);
      const perdedores=p.filter(x=>x.lado===lado);
      for(const x of perdedores)A.sumar(x,-1,vertical?b.x:x.pos,vertical?x.pos:b.y,b.x,b.y);
      // Con cuatro orillas, quien la tocó el último se lleva el gol.
      if(todos&&b.autor&&b.autor.lado!==lado)A.sumar(b.autor,1);
      if(perdedores[0].puntos<=0)A.fin=true;
      saque(todos?A.dado(4):lado);
      return false;
    }
    const eje=vertical?'x':'y',v=vertical?'vx':'vy',u=vertical?'vy':'vx';
    const signo=lado===0||lado===3?-1:1;
    b[eje]=signo>0?13:(vertical?W:H)-13;
    if(q){
      let impulso=.75*(pos-q.pos)/(largoDe(q)*.5)+q.mov*.17;
      if(equipo){
        const socio=p[q.i^1];
        if(Math.abs(pos-socio.pos)===Math.abs(pos-q.pos)){
          impulso=(q.mov+socio.mov)*.085;
          socio.golpe=.14;
        }
        if(anterior[lado]===socio.i)q.relevo=A.t;
        anterior[lado]=q.i;
      }
      b[u]=L(impulso,-.84,.84);
      b[v]=signo*Math.sqrt(1-b[u]**2);b.v=Math.min(283,b.v*1.086);
      b.toques++;
      q.error=rango(-22,22)*(1.2-q.nivel*.19);q.golpe=.14;
      A.chispas(b.x,b.y,q.color,4);
      b.color=q.color;b.toque=A.t;b.autor=q;
      A.jugada?.(q,0,b.x,b.y);
      A.efecto(b.x,b.y,q.color,'luz',b.v>210?23:16);
    }else{
      b[v]=signo*Math.abs(b[v]);b.banda=A.t;b.pared=lado;b.altura=pos;A.efecto(b.x,b.y,aqua,'onda',10);
    }
    // El bote suena más agudo cuanto más corre la pelota.
    A.son(q?'pala':'pared',null,.85+b.v/560);return true;
  }
  A.paso=dt=>{
    for(const q of p){
      // En una diagonal de cruceta cuenta el eje de la propia orilla.
      q.mov=q.vertical&&Math.abs(q.dy)>=Math.abs(q.dx)?q.dy:q.dx;
      q.largo=Math.max(0,(q.largo||0)-dt);
      const largo=largoDe(q);
      q.pos=L(q.pos+q.mov*187*dt,q.min+largo*.5,q.max-largo*.5);q.golpe=(q.golpe||0)-dt;
    }
    farol.t-=dt;
    if(farol.t<=0){
      farol.vivo=!farol.vivo;farol.t=farol.vivo?7:5;
      if(farol.vivo){farol.x=W/2+rango(-60,60);farol.y=H/2+rango(-28,28);A.efecto(farol.x,farol.y,oro,'onda',16);A.son('viento');}
    }
    if((b.espera-=dt)>0)return;
    b.x+=b.v*b.vx*dt;b.y+=b.v*b.vy*dt;
    if(farol.vivo&&b.autor&&dist(b,farol)<13){
      farol.vivo=false;farol.t=6;
      for(const q of p)if(q===b.autor||equipo&&q.lado===b.autor.lado)q.largo=7;
      A.son('premio',b.autor);A.efecto(farol.x,farol.y,oro,'luz',26);A.chispas(farol.x,farol.y,oro,16);
    }
    const x=b.x<12?2:b.x>W-12?3:-1,y=b.y<12?1:b.y>H-12?0:-1;
    // En la esquina juzgar la primera línea cruzada, no siempre la
    // vertical. Si coinciden exactamente, el remache devuelve el balón.
    if(todos&&x>=0&&y>=0){
      const tx=(x===2?12-b.x:b.x-W+12)/Math.abs(b.vx);
      const ty=(y===1?12-b.y:b.y-H+12)/Math.abs(b.vy);
      if(Math.abs(tx-ty)<1e-6){
        b.x=x===2?13:W-13;b.y=y===1?13:H-13;
        b.vx=-b.vx;b.vy=-b.vy;A.efecto(b.x,b.y,oro,'luz',15);A.son('pared');return;
      }
      if(ty>tx){
        if(rebote(y))rebote(x);
        return;
      }
    }
    if(x>=0&&!rebote(x))return;
    if(y>=0)rebote(y);
  };
  A.pintar=g=>{
    const {r,linea,disco,luz}=g;
    g.r(0,0,W,H,'#0b103774');
    if(equipo){
      // Dos zonas de defensa con un tope visible en la juntura.
      for(const q of p){
        const x=q.min,y=q.lado?1:H-30;
        r(x,y,160,29,q.color+'23');r(x+3,y+14,154,1,q.color+'8a');
        for(let k=0;k<3;k++)r(x+1+k*3,y+12+k,2,6-2*k,q.color);
      }
      for(const y of [0,H-24]){r(159,y,2,24,oro);r(156,y+9,8,5,tinta);r(157,y+10,6,3,oro);}
    }else if(todos){
      for(let i=0;i<4;i++){
        const x=[160,160,6,314][i],y=[182,6,94,94][i];
        r(x-(i<2?147:4),y-(i<2?4:81),i<2?294:8,i<2?8:162,p[i].color+'38');
      }
      for(const x of [14,306])for(const y of [14,174]){
        disco(x,y,6,tinta);disco(x,y,5,'#283657');luz(x,y,oro,3);
      }
    }else{
      // Oleaje y balizas de las dos paredes capaces de devolver la bola.
      for(let i=0;i<7;i++){
        const y=12+(i*25+Math.floor(A.reducido?0:A.t*14))%165;
        r(3,y,6,2,'#a5ffdd');r(311,H-y,6,2,'#a5ffdd');
      }
    }
    if(fallo>0&&A.t-fallo<.58){
      const v=zona>1,d=6+Math.floor(29*(A.t-fallo));
      const x=v?(zona===2?4:W-4):marca,y=v?marca:(zona===0?H-4:4);
      r(x-(v?4:d),y-(v?d:4),v?8:d*2,v?d*2:8,'#ff687c8a');
    }
    for(let k=0;k<20;k++)g.r(159,k*10,2,5,'#ffe8be99');
    for(let k=0;k<29;k++)g.r(11*k,93,6,2,'#ffe8be99');
    g.aro(160,94,28,'#ffe7bcb3');
    g.aro(160,94,25,'#ffe7bc4a');
    for(let k=0;k<8;k++){
      const a=circulo*k/8;
      const x=160+Math.cos(a)*28,y=94+Math.sin(a)*28;
      r(x-1,y-1,3,3,k%2?'#ffffff80':oro);
    }
    // Proyección sólo al entrar en la zona de defensa. La otra orilla
    // puede cambiar por completo el ángulo al devolver la pelota.
    if(b.espera<=0){
      const tx=((b.vx<0?12:W-12)-b.x)/b.vx,ty=((b.vy<0?12:H-12)-b.y)/b.vy;
      const d=todos?Math.min(tx,ty):ty,lado=d===ty?b.vy<0?1:0:b.vx<0?2:3;
      if(d>0&&d<b.v*.36){
        // Incluso antes del rebote lateral se ve la zona a defender.
        const recta=b.x+b.vx*d,y=b.y+b.vy*d;
        const x=todos||tx>=ty?recta:2*(b.vx<0?12:W-12)-recta;
        const defensor=defensa(lado,lado<2?x:y);
        const color=defensor?.color||coral;
        if(!todos&&tx<ty){
          const px=b.x+b.vx*tx,py=b.y+b.vy*tx;
          for(let k=1;k<5;k++)disco(px+(x-px)*k/5,py+(y-py)*k/5,1,aqua);
        }
        const radio=5+Math.round(d/b.v*12);
        if(todos){
          // Un chevrón dirigido a la orilla amenazada, visible incluso
          // cuando el remache de una esquina oculta el aro de impacto.
          const sx=lado===2?-1:lado===3?1:0,sy=lado===1?-1:lado===0?1:0;
          g.flecha(x-sx*14,y-sy*14,sx,sy,color);
        }
        g.aro(x,y,5,color);g.aro(x,y,radio,color+'90');
      }
    }
    if(farol.vivo){
      const x=farol.x,y=farol.y+(A.reducido?0:Math.sin(A.t*4)*2);
      disco(x,y,13,'#ffcf5a2e');r(x-4,y-10,9,3,tinta);disco(x,y,8,tinta);disco(x,y,7,'#f0483f');
      r(x-7,y-1,15,1,'#a81f3c');r(x-6,y+3,13,1,'#a81f3c');r(x-4,y-6,3,9,'#ff9a6b');
      r(x-3,y-9,7,2,oro);r(x-3,y+7,7,2,oro);
      // Dos puntas que se abren: la pala se hace más larga.
      g.flecha(x-13,y,-1,0,blanco);g.flecha(x+13,y,1,0,blanco);
    }
    if(!todos)for(const x of [4,312]){g.r(x,7,4,174,aqua);g.r(x,7,1,174,blanco);}
    for(const q of p){
      const largo=largoDe(q);
      // Cada quien corre junto a su pala y salta cuando la pelota rebota.
      const personaje=()=>{
        const px=q.vertical?x+(q.lado===2?22:-16):q.pos,py=q.vertical?q.pos+11:q.lado?36:H-16;
        const brinco=q.golpe>0&&!A.reducido?Math.sin(q.golpe/.14*Math.PI)*5:0;
        if(q.vertical)q.mirar=q.lado===2?1:-1;
        g.pj(q,px,py-brinco,22,q.golpe>0?'saltar':q.destello>0?'perder':q.mov?'correr':'idle',A.reducido?0:A.t);
        if(q.largo>0)g.arco(px,py-11,15,q.largo/7,oro);
      };
      const x=q.vertical?q.lado===2?4:W-10:q.pos-largo*.5,y=q.vertical?q.pos-largo*.5:q.lado===0?H-10:4;
      personaje();
      const a=q.vertical?6:largo,h=q.vertical?largo:6;
      g.r(x-2,y-2,a+4,h+4,tinta);g.r(x,y,a,h,q.golpe>0?blanco:q.color);
      g.r(x,y,q.vertical?2:a,q.vertical?h:2,blanco);
      // Punto dulce en el centro. Las dos puntas son para tiros cruzados.
      if(q.vertical)r(x+2,q.pos-4,3,9,oro);
      else r(q.pos-4,y+2,9,3,oro);
      for(const u of [2,largo-5]){
        const tx=x+(q.vertical?1:u),ty=y+(q.vertical?u:1);
        g.r(tx,ty,3,4,q.borde);g.r(tx,ty,2,1,blanco);
      }
      if(!equipo)for(let i=0;i<q.puntos;i++){
        const u=i*5;
        g.r(x+(q.vertical?q.lado===2?9:-5:9+u),y+(q.vertical?7+u:q.lado===0?-4:9),3,2,q.color);
      }
      if(equipo){
        g.r(x+a*.5-4,y,8,6,q.lado?aqua:oro);
        for(let j=0;j<q.puntos;j++)r(x+12+j*5,y+(q.lado?8:-4),3,2,q.lado?aqua:oro);
      }
      if(equipo&&A.t-q.relevo<.52){
        const medio=q.lado?23:H-23;
        linea(q.pos,medio,160,medio,oro);
        luz(q.pos,medio,blanco,4);
      }
      const t=q.vertical;
      r(x+(t?4:5),y+(t?5:4),t?2:largo-10,t?largo-10:2,q.borde);
      if(q.golpe>0&&!A.reducido){
        const v=q.golpe/.14;
        r(x-(t?4*v:0),y-(t?0:4*v),a+(t?8*v:0),h+(t?0:8*v),q.color+'7a');
      }
    }
    if(b.espera>0){
      // Anticipa el primer bote sin dar la trayectoria después del saque.
      const d=Math.min((W/2-12)/Math.abs(b.vx),(H/2-12)/Math.abs(b.vy));
      for(let k=12;k<d;k+=9)g.disco(160+b.vx*k,94+b.vy*k,1,oro);
      g.aro(160+b.vx*d,94+b.vy*d,5,oro);
      g.linea(160,94,160+b.vx*26,94+b.vy*26,oro,2);
    }
    else if(!A.reducido){
      const col=(A.t-b.toque<.8?b.color:oro);
      for(let i=5;i>0;i--)g.disco(b.x-i*b.vx*b.v*.017,b.y-i*b.vy*b.v*.017,4-i*.5,col+'88');
      if(b.v>205)for(const s of [-1,1])linea(b.x-b.vx*17+s*b.vy*5,b.y-b.vy*17-s*b.vx*5,b.x-b.vx*8+s*b.vy*5,b.y-b.vy*8-s*b.vx*5,oro);
    }
    if(!todos&&!A.reducido&&A.t-b.banda<.32){
      const u=(A.t-b.banda)/.32;
      for(const j of [-1,1])for(let k=0;k<4;k++){
        const d=5+u*16;
        r(b.pared===2?8+k:310-k,b.altura+j*(d+k),2,2,k?blanco:aqua);
      }
    }
    g.bola(b.x,b.y,4,oro);
  };
}
juego('palas','Rayo del puerto','Defiende tu lado. Cada gol te quita un punto. Dale al farol con la pelota y tu pala crece.','Mueve la pala','puerto',32,paletas,'duelo');
juego('parejas','Pareja relámpago','Proteged juntos vuestra portería. Cada pala cubre media pista. Dale al farol con la pelota y las dos palas crecen.','Mueve la pala','alba',32,paletas,'equipos');
juego('cuatro','Cuatro orillas','Cada cual defiende un borde. Si la pelota entra pierdes uno y lo gana quien la tocó. Dale al farol y tu pala crece.','Sigue la pelota','noche',32,paletas,'todos',4);

function naves(A){
  const {p,n,dado,rango,azar}=A,rocas=A.id==='astros',tiros=[],piedras=[];
  A.piedras=piedras;A.tiros=tiros;
  // Una estrella cruza la pista: quien la toma dispara en abanico seis segundos.
  const estrella={x:160,y:94,t:5,viva:false};
  let dorado=rocas?8:Infinity;
  const impactos=new Map();
  function piedra(x,y,t,v=23,nueva=false){
    const a=rango(0,circulo);
    piedras.push({x,y,t,vx:Math.cos(a)*v,vy:Math.sin(a)*v,activa:A.t+(nueva ? .42:0)});
  }
  for(let i=0;i<4&&rocas;i++)piedra(125+i%2*70,35+(i>>1)*101,12);
  p.forEach((q,i)=>{
    q.x=i%2?276:44;q.y=n===2?94:i<2?42:146;q.escudo=1;q.vx=q.vy=0;q.triple=0;q.orbita=i%2?1:-1;
  });
  function objetivo(q){
    let o=null,d=Infinity;
    for(const e of rocas?piedras:p){
      if(rocas?A.t<e.activa:e===q||e.escudo>0)continue;
      const m=dist(e,q);
      if(m<d){d=m;o=e;}
    }
    return o;
  }
  A.ai=q=>{
    const o=objetivo(q);
    if(!o)return ir(q,160,94);
    const a=Math.atan2(o.y-q.y,o.x-q.x),d=dist(q,o),signo=d<(rocas?57:78)?-1:1;
    if(azar()<.07)q.orbita=-q.orbita;
    const a1=azar()<.58+.1*q.nivel;
    if(estrella.viva&&!q.triple&&dist(q,estrella)<95)return {...ir(q,estrella.x,estrella.y),a:a1};
    // Rodear al blanco sin pegarse a las paredes ni formar un montón.
    const k=q.orbita*.63,cx=(160-q.x)/160,cy=(94-q.y)/94;
    return {x:.68*Math.cos(a)*signo-Math.sin(a)*k+cx*cx*cx,y:.68*Math.sin(a)*signo+Math.cos(a)*k+cy*cy*cy,a:a1};
  };
  A.paso=dt=>{
    for(const q of p){
      // La nave patina un poco al frenar y sale empujada por los impactos.
      const k=Math.min(1,dt*6),m=92/Math.max(1,Math.hypot(q.dx,q.dy));
      q.vx+=(q.dx*m-q.vx)*k;q.vy+=(q.dy*m-q.vy)*k;
      q.x=L(q.x+q.vx*dt,9,W-9);q.y=L(q.y+q.vy*dt,9,H-9);
      q.escudo-=dt;q.triple=Math.max(0,q.triple-dt);
    }
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const a=p[i],b=p[j],d=dist(a,b);
      if(d>=17||d<1e-6)continue;
      const x=(b.x-a.x)/d,y=(b.y-a.y)/d,m=(17-d)/2;
      a.x=L(a.x-x*m,9,W-9);a.y=L(a.y-y*m,9,H-9);
      b.x=L(b.x+x*m,9,W-9);b.y=L(b.y+y*m,9,H-9);
      a.vx-=x*40;a.vy-=y*40;b.vx+=x*40;b.vy+=y*40;
    }
    estrella.t-=dt;
    if(estrella.viva){
      const q=cerca(estrella,p);
      if(dist(q,estrella)<17){
        estrella.viva=false;estrella.t=6;q.triple=6;
        A.son('premio',q);A.efecto(estrella.x,estrella.y,oro,'luz',26);A.chispas(estrella.x,estrella.y,oro,16);
      }else if(estrella.t<=0){estrella.viva=false;estrella.t=4;}
    }else if(estrella.t<=0){
      estrella.viva=true;estrella.t=7;estrella.x=rango(70,250);estrella.y=rango(40,148);
      A.efecto(estrella.x,estrella.y,oro,'onda',18);A.son('viento');
    }
    if((dorado-=dt)<=0){
      dorado=9;
      const s=dado(2)?1:-1;
      piedras.push({x:s>0?-8:W+8,y:rango(35,153),t:6,vx:s*74,vy:rango(-14,14),activa:A.t,oro:true});
      A.son('rayo',null,1.5,.5);
    }
    // Todos apuntan al mismo instante de la simulación, también cuando
    // se agota la protección de varias naves en el mismo fotograma.
    for(const q of p){
      const o=objetivo(q);
      q.enMira=!!o;
      if(o)q.ang=Math.atan2(o.y-q.y,o.x-q.x);
      q.atento=q.escudo<=0&&(rocas?o&&dist(q,o)<o.t+31:
        tiros.some(b=>b.dueno!==q&&dist(q,b)<42));
      if(o&&q.pulsado&&!q.cd){
        q.cd=.25;
        for(let k=q.triple>0?-1:0;k<=(q.triple>0?1:0);k++){
          const a=(q.ang||0)+k*.2;
          tiros.push({dueno:q,x:q.x,y:q.y,vx:215*Math.cos(a),vy:215*Math.sin(a)});
        }
        A.son('laser',q,q.triple>0?1.2:.92+q.i*.06,.6);q.ignicion=A.t;
      }
    }
    impactos.clear();
    for(let i=tiros.length-1;i>=0;i--){
      const b=tiros[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<0||b.y<0||b.x>W||b.y>H){tiros.splice(i,1);continue;}
      const o=(rocas?piedras:p).find(x=>x!==b.dueno&&(rocas?A.t>=x.activa:x.escudo<=0)&&dist(b,x)<(rocas?x.t+2:8));
      if(!o)continue;
      tiros.splice(i,1);
      // Un crédito por tirador. Los fragmentos nuevos solo son objetivos
      // desde el siguiente paso, independientemente del orden de los tiros.
      impactos.set(o,(impactos.get(o)||0)|(1<<b.dueno.i));
      if(!rocas){o.vx+=b.vx*.55;o.vy+=b.vy*.55;}
    }
    for(const [o,autores] of impactos){
      A.efecto(o.x,o.y,rocas?oro:aqua,rocas?'corte':'onda',rocas?o.t+14:24);
      if(rocas){
        const posicion=piedras.indexOf(o);
        if(posicion<0)continue;
        piedras.splice(posicion,1);
        if(o.oro){A.tiembla(3);A.chispas(o.x,o.y,oro,20);}
        else if(o.t>=7)for(const s of [-1,1])piedra(o.x+5*s,o.y,o.t-4,52-o.t);
        if(piedras.reduce((k,b)=>k+(b.oro?0:1),0)<4)piedra(dado(2)?10:310,rango(25,163),12,23,true);
      }else {o.escudo=1.3;o.impacto=A.t;A.tiembla(2.5);A.chispas(o.x,o.y,o.color,14);}
      for(const q of p)if(autores&(1<<q.i))A.sumar(q,rocas?o.oro?5:1:2,q.x,q.y,o.x,o.y);
    }
    for(let i=piedras.length-1;i>=0;i--){
      const b=piedras[i];
      if(A.t<b.activa)continue;
      b.x+=dt*b.vx;b.y+=dt*b.vy;
      // El cometa dorado cruza una sola vez. No hace daño: es un premio.
      if(b.oro){if(b.x<-9||b.x>W+9)piedras.splice(i,1);continue;}
      if(b.x<-b.t)b.x=W+b.t;if(b.x>W+b.t)b.x=-b.t;
      if(b.y<-b.t)b.y=H+b.t;if(b.y>H+b.t)b.y=-b.t;
      for(const q of p)if(q.escudo<=0&&dist(b,q)<b.t+6){q.escudo=1.6;q.vx+=(q.x-b.x)*9;q.vy+=(q.y-b.y)*9;A.tiembla(3);A.sumar(q,-1);}
    }
  };
  A.pintar=g=>{
    g.r(0,0,W,H,'#0a113545');
    if(!A.reducido)for(let k=0;k<20;k++)g.r(320-((73*k+A.t*(k%3*6+6))%320),k*k*47%188,1+k%3,1,'#b4eef896');
    if(estrella.viva){
      const {x}=estrella,y=estrella.y+(A.reducido?0:Math.sin(A.t*4)*2),k=A.reducido?0:Math.sin(A.t*7);
      g.disco(x,y,13+k,'#ffe07a30');
      g.disco(x,y,6,tinta);
      for(let i=0;i<5;i++){
        const a=circulo*i/5-circulo/4;
        g.linea(x,y,x+Math.cos(a)*10,y+Math.sin(a)*10,tinta,4);
      }
      for(let i=0;i<5;i++){
        const a=circulo*i/5-circulo/4;
        g.linea(x,y,x+Math.cos(a)*9,y+Math.sin(a)*9,oro,2);
      }
      g.disco(x,y,4,oro);g.disco(x-1,y-1,1.5,blanco);
    }
    for(const b of piedras){
      if(b.oro){
        if(!A.reducido)for(let i=6;i>0;i--)g.disco(b.x-b.vx*i*.045,b.y-b.vy*i*.045,6-i*.8,i%2?'#ffb83a90':'#ff7a4a80');
        g.disco(b.x,b.y,8,tinta);g.disco(b.x,b.y,7,'#ffb52e');g.disco(b.x-1,b.y-1,5,oro);g.luz(b.x-2,b.y-2,blanco,3);
        g.texto('+5',b.x,b.y-15,oro,10);
        continue;
      }
      if(A.t<b.activa){
        g.aro(b.x,b.y,12,coral);
        g.arco(b.x,b.y,12,1-(b.activa-A.t)/.42,oro);
        g.texto('!',b.x,b.y,blanco,11);
        continue;
      }
      // Marcas laterales de peligro al envolver un fragmento por el borde.
      if(b.x<0||b.y<0||b.x>W||b.y>H){
        const x=L(b.x,5,W-5),y=L(b.y,5,H-5);
        g.flecha(x,y,Math.sign(x-b.x),Math.sign(y-b.y),coral);
      }
      if(!A.reducido)for(let i=1;i<=3;i++)g.disco(b.x-b.vx*i*.078,b.y-b.vy*i*.078,b.t*.85/i,'#ff834548');
      g.disco(b.x,b.y,b.t+1,tinta);g.disco(b.x,b.y,b.t,'#87679e');
      g.disco(b.x-b.t*.2,b.y-b.t*.24,b.t*.76,'#d8adc7');
      // Las grietas iluminadas distinguen las dos rocas que se dividen.
      if(b.t>=7){
        g.linea(b.x+b.t*.2,b.y-b.t*.85,b.x-b.t*.24,b.y,'#774565',2);
        g.linea(b.x-b.t*.24,b.y,b.x+b.t*.37,b.y+b.t*.44,'#774565',2);
        g.linea(b.x+b.t*.2,b.y-b.t*.85,b.x-b.t*.24,b.y,oro);
        g.linea(b.x-b.t*.24,b.y,b.x+b.t*.37,b.y+b.t*.44,'#ff9944');
      }else g.r(b.x-2,b.y,3,2,oro);
      g.disco(b.x-2,b.y-3,b.t*.28,'#8e738c');g.disco(b.x+b.t*.45,b.y+1,b.t*.17,'#6e4967');
    }
    for(const b of tiros){g.linea(b.x,b.y,b.x-b.vx*.042,b.y-b.vy*.042,b.dueno.color+'ab',2);g.r(b.x-2,b.y-2,5,5,b.dueno.color);g.r(b.x-1,b.y-1,3,3,blanco);}
    for(const q of p){
      if(q.escudo>0){
        g.disco(q.x,q.y,12,'#bafaf526');g.aro(q.x,q.y,12,'#a3edff80');
        g.arco(q.x,q.y,12,Math.min(1,q.escudo/(rocas?1.6:1.3)),blanco);
      }
      if(q.triple>0)g.arco(q.x,q.y,15,q.triple/6,oro);
      const x=Math.cos(q.ang||0),y=Math.sin(q.ang||0);
      function parte(a,b,k,c){g.r(q.x+a*x-b*y-k*.5,q.y+a*y+b*x-k*.5,k,k,c);}
      if(!rocas&&A.t-q.impacto<.34)for(const s of [-1,1]){
        const u=A.reducido?14:12+14*(A.t-q.impacto);
        g.linea(q.x+s*u,q.y-4,q.x+s*u,q.y+4,coral,2);
      }
      if(q.enMira){
        if(!q.cd){parte(20,0,2,oro);parte(24,0,1,blanco);}
        for(const d of [-1,1]){
          parte(14,d*3,2,q.color);parte(16,d*2,2,q.color);parte(18,d,1,blanco);
        }
      }
      if(A.t-q.ignicion<.06)g.luz(q.x+10*x,q.y+10*y,oro,3);
      for(const lado of [-1,1]){
        if(!A.reducido&&q.dx*q.dx+q.dy*q.dy>.14){
          for(let j=1;j<=3;j++)parte(-10-j*2,lado*4,4-j,q.color+'a0');
        }
        parte(-9-Math.sin(A.t*25),lado*4,3,coral);
        parte(-7,lado*4,3,oro);
      }
      // El casco solo gira: 32 posiciones por color, guardadas al usarlas.
      const giro=((Math.round((q.ang||0)*16/Math.PI)%32)+32)%32,ca=Math.cos(giro*Math.PI/16),sa=Math.sin(giro*Math.PI/16);
      R.sello(g,'nave'+q.i+'/'+giro,q.x,q.y,40,40,(g,ox,oy)=>{
      const parte=(a,b,k,c)=>g.r(ox+a*ca-b*sa-k*.5,oy+a*sa+b*ca-k*.5,k,k,c);
      for(const lado of [-1,1]){
        for(let i=0;i<6;i++){
          parte(-6+i, lado*(7-i),4,tinta);
          parte(-6+i, lado*(7-i),2,q.color);
        }
        parte(-3,lado*4,4,q.borde);parte(-3,lado*4,2,blanco);
      }
      for(let i=-6;i<10;i++)parte(i,0,10-Math.floor(Math.abs(i)*.65),tinta);
      for(let i=-6;i<10;i++)parte(i,0,8-Math.floor(Math.abs(i)*.65),q.color);
      parte(1,0,6,tinta);parte(2,-1,4,'#75f6ff');parte(3,-2,2,blanco);parte(7,0,2,blanco);
      });
      // Las dos células del cañón se encienden conforme se recarga.
      for(const d of [-1,1])parte(-7,d*2,2,!q.enMira?tinta:q.cd>(d<0 ? .14:0)?q.borde:oro);
    }
  };
}
juego('cometa','Escuadrón luciérnaga','Mantén para disparar. Tu nave apunta sola. Cada impacto vale dos puntos. La estrella te da disparo triple.','Dispara','cosmos',24,naves);
juego('astros','Cantera de estrellas','Mantén para disparar. Cada roca vale uno y el cometa dorado cinco. Si una roca te toca, pierdes un punto.','Dispara','cosmos',25,naves);

function patio(A){
  const {p,n,id,azar,rango,dado}=A;
  const foco={x:160,y:94},tesoros=[];
  // Muestreo limitado. Las entregas nunca se generan dentro de una
  // casa y dos objetivos quedan separados incluso en un campo lleno.
  function lugar(){
    for(let i=0;i<12;i++){
      const b={x:rango(21,299),y:rango(22,168)};
      if(id==='paquetes'&&p.some(q=>dist(b,q.casa)<41))continue;
      if(!tesoros.some(o=>dist(b,o)<26))return b;
    }
    for(let y=22;y<168;y+=30)for(let x=99;x<=221;x+=30){
      if(!tesoros.some(o=>dist({x,y},o)<26))return {x,y};
    }
    return {x:160,y:94};
  }
  const luzX=t=>160+101*Math.sin(.78*t),luzY=t=>94+51*Math.sin(1.43*t);
  const suelo=new Int8Array(16*9).fill(-1);
  const pintado=new Float32Array(suelo.length).fill(-1);
  let ultimoPase=-1,anterior=-1,ultimoGol=-1,arcoGol=0,tictac=3;
  // Mural: un bote de pintura mancha de golpe las nueve baldosas de alrededor.
  const bote={x:160,y:94,t:3.5,vivo:false},PAGA=[0,3,7,12];
  const pez=b=>{b.oro=azar()<.2;b.cx=b.x;b.fase=rango(0,circulo);return b;};
  p.forEach((q,i)=>{
    q.x=i%2?280:40;q.y=i<2?48:142;q.escudo=0;q.tiempo=0;
    q.casa={x:q.x,y:q.y};q.carga=0;
  });
  let guia=dado(n),cuenta=3;
  const rival=q=>cerca(q,p.filter(b=>b!==q));
  const balon={x:160,y:94,vx:0,vy:0};
  if(id==='coronas')p[guia].escudo=1.4;
  if(id==='bomba')for(const q of p)q.puntos=16;
  const ALCANCE=36;
  if(id==='foco')A.agrupa=true;
  if(id==='futbol'){
    A.balon=balon;
    for(const q of p)q.y=94;
  }
  function disputar(){
    const b=balon,a=p[0],c=p[1],da=dist(a,b),dc=dist(c,b);
    const tiroA=da<16&&a.pulsado&&!a.cd,tiroC=dc<16&&c.pulsado&&!c.cd;
    if(tiroA||tiroC){
      if(tiroA)a.cd=.36;
      if(tiroC)c.cd=.36;
      if(tiroA&&tiroC&&Math.abs(da-dc)<1){
        // A igual distancia los dos tiros se bloquean. Desviar hacia la
        // banda deja una segunda oportunidad a ambos lados.
        b.vx=0;b.vy=(b.y<=94?1:-1)*135;
        A.chispas(b.x,b.y,oro);A.efecto(b.x,b.y,oro,'corte',22);A.son('golpe');return;
      }
      const gana=tiroA&&(!tiroC||da<dc)?a:c;
      b.vx=gana.i?-209:209;b.vy=gana.dy*91;gana.tiro=A.t;
      A.efecto(b.x,b.y,gana.color,'onda',20);
      A.chispas(b.x,b.y,gana.color,8);A.son('golpe',gana);return;
    }
    if(Math.abs(b.vx)>=92)return;
    const izq=da<16&&b.x>a.x,der=dc<16&&b.x<c.x;
    if(izq&&der&&Math.abs(da-dc)<1){b.vx=0;return;}
    if(izq||der){
      const cerca=izq&&(!der||da<dc)?a:c;
      b.vx=cerca.i?-82:82;b.vy=(b.y-cerca.y)*6;
    }
  }
  if(id==='paquetes'||id==='estanques')for(let i=0;i<7;i++)tesoros.push(id==='estanques'?pez(lugar()):lugar());
  function meta(q){
    if(id==='murales'){
      if(bote.vivo&&dist(q,bote)<110)return bote;
      let m=null,d=1e6;
      suelo.forEach((v,i)=>{
        if(v===q.i)return;
        const b={x:i%16*20+10,y:Math.floor(i/16)*20+14};
        const k=dist(q,b)+Math.cos(i*7.1+q.i*1.57)*9;
        if(k<d){m=b;d=k;}
      });
      return m||foco;
    }
    if(id==='futbol')return {x:balon.x+(q.i?1:-1)*7,y:balon.y};
    if(id==='paquetes'){
      const b=cerca(q,tesoros);
      // Con peso, solo sigue buscando si otra gema queda casi de camino.
      if(!b||q.carga===3||A.ficha.segs-A.t<dist(q,q.casa)/54+1.2&&q.carga)return q.carga?q.casa:foco;
      return q.carga&&dist(q,b)>28+q.nivel*16?q.casa:b;
    }
    if(id==='estanques')return cerca(q,tesoros)||foco;
    if(id==='coronas'||id==='bomba'){
      const huir=id==='coronas'?q.i===guia:q.i!==guia;
      if(!huir)return id==='coronas'?p[guia]:rival(q);
      const e=id==='coronas'?rival(q):p[guia];
      return {x:q.x+(q.x-e.x)+(160-q.x)*.53,y:q.y+(q.y-e.y)+(94-q.y)*.53};
    }
    return foco;
  }
  A.ai=q=>{
    const d=meta(q);
    return {...ir(q,d.x+rango(-5,5),d.y+rango(-5,5)),a:dist(q,d)<26||id==='futbol'&&dist(q,d)>70&&azar()<.35};
  };
  // Decidir todos los contactos sobre el mismo instante. Cada uno elige
  // un solo blanco. En un empate exacto éste queda libre hasta separarse.
  const solicitudes=new Array(n),distancias=new Float64Array(n);
  function reclamar(q){
    solicitudes[q.i]=null;
    if(id==='murales'){
      const x=Math.min(15,q.x/20|0),y=Math.min(8,(q.y-4)/20|0);
      solicitudes[q.i]=x+16*y;distancias[q.i]=(q.x-10-x*20)**2+(q.y-14-y*20)**2;
    }else if(id==='paquetes'?q.carga<3:q.pulsado&&!q.cd){
      const b=cerca(q,tesoros),d=b&&dist(q,b);
      if(b&&d<(id==='paquetes'?11:22)){solicitudes[q.i]=b;distancias[q.i]=d;}
    }
  }
  function adjudicar(i){
    const b=solicitudes[i];
    if(b===null)return null;
    for(let j=0;j<n;j++)if(j!==i&&solicitudes[j]===b&&distancias[j]<=distancias[i]+1e-6)return null;
    return b;
  }
  const disputado=id==='paquetes'||id==='estanques'||id==='murales';
  function pintar(q,z){
    const v=suelo[z];
    if(v===q.i)return false;
    if(v>=0)p[v].puntos--;
    q.puntos++;suelo[z]=q.i;pintado[z]=A.t;
    return true;
  }
  // Los cuerpos ocupan sitio: a empujones se gana el centro de la luz.
  function empujar(m=15){
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const a=p[i],b=p[j],d=dist(a,b);
      if(d>=m||d<1e-6)continue;
      const x=(b.x-a.x)/d*(m-d)/2,y=(b.y-a.y)/d*(m-d)/2;
      a.x=L(a.x-x,10,W-10);a.y=L(a.y-y,10,H-10);b.x=L(b.x+x,10,W-10);b.y=L(b.y+y,10,H-10);
    }
  }
  A.paso=dt=>{
    cuenta-=dt;
    if(id==='bomba'){
      const k=cuenta>1?Math.ceil(cuenta):Math.ceil(cuenta*4)/4;
      if(k!==tictac){tictac=k;if(k>0)A.son('tic',null,k>1?1:1.5,1.2);}
    }
    if(id==='murales'){
      bote.t-=dt;
      if(!bote.vivo&&bote.t<=0){
        bote.vivo=true;bote.x=rango(60,260);bote.y=rango(40,148);A.efecto(bote.x,bote.y,blanco,'onda',16);A.son('burbuja');
      }
    }
    if(id==='foco'){
      foco.x=luzX(A.t);foco.y=luzY(A.t);
      for(const q of p){
        // Entrar en la luz y llegar a su corazón suenan distinto.
        const d=dist(q,foco),k=d<13?2:d<29?1:0;
        if(k>(q.zona||0)&&A.t-(q.entrada??-1)>.7){
          q.entrada=A.t;A.son(k>1?'campana':'viento',q,k>1?1.8:1.2,k>1?.35:.5);
          if(k>1)A.efecto(q.x,q.y,oro,'onda',18);
        }
        q.zona=k;
      }
    }
    if(id==='futbol'){
      const b=balon;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-dt);b.vy*=Math.exp(-dt);
      if(b.y<8||b.y>180)b.vy=(b.y<8?1:-1)*Math.abs(b.vy);
      if(b.x<8||b.x>312){
        if(Math.abs(b.y-94)<36){
          const q=p[b.x<8?1:0];A.sumar(q,1,b.x,b.y);
          A.efecto(b.x,b.y,oro,'luz',31);q.gol=A.t;A.tiembla(5);A.pausa(.2);
          A.chispas(b.x,b.y,oro,20);A.chispas(b.x,b.y,q.color,16);
          ultimoGol=A.t;arcoGol=1-q.i;
          Object.assign(b,{x:160,y:94,vx:0,vy:0});
          for(const o of p){o.x=o.casa.x;o.y=94;o.cd=0;}
        }else b.vx=(b.x<8?1:-1)*Math.abs(b.vx);
      }
    }
    if(id==='bomba'&&cuenta<1e-6){
      A.efecto(p[guia].x,p[guia].y,coral,'luz',34);A.efecto(p[guia].x,p[guia].y,oro,'onda',40);
      A.chispas(p[guia].x,p[guia].y,oro,24);A.tiembla(6);A.pausa(.12);
      // Quien se quedó cerca también se chamusca. Se mira a todos antes de restar.
      const centro=p[guia],cercanos=p.filter(q=>q!==centro&&dist(q,centro)<ALCANCE);
      A.sumar(centro,-2);
      for(const q of cercanos)A.sumar(q,-1);
      // Quien pasó el tambor a tiempo y escapó gana uno.
      const astuto=p[anterior];
      if(astuto&&astuto!==centro&&!cercanos.includes(astuto))A.sumar(astuto,1);
      guia=(guia+1)%n;p[guia].escudo=.6;cuenta=3;
      // El nuevo portador también necesita ver su periodo de respiro.
      ultimoPase=A.t;anterior=-1;
    }
    for(const q of p){
      q.escudo-=dt;
      if(id==='futbol'){
        // Lejos del balón, el mismo botón da una carrera corta.
        q.aliento=Math.max(0,(q.aliento||0)-dt);q.sprint=Math.max(0,(q.sprint||0)-dt);
        if(q.pulso&&!q.aliento&&dist(q,balon)>=26&&(q.dx||q.dy)){
          q.sprint=.24;q.aliento=.95;A.son('viento',q,1.2,.7);A.chispas(q.x,q.y+8,'#d9f5c0',6);
        }
      }
      mover(q,dt,q.sprint>0?205:q.carga?90-13*q.carga:(id==='coronas'&&q.i===guia||id==='bomba'&&q.i!==guia)?69:90,10);
      if(disputado)reclamar(q);
    }
    if(id==='foco')empujar();
    else if(id==='bomba'||id==='paquetes')empujar(12);
    for(const q of p){
      if(id==='murales'){
        if(bote.vivo&&dist(q,bote)<14&&cerca(bote,p)===q){
          bote.vivo=false;bote.t=4.5;
          const x=Math.min(15,bote.x/20|0),y=Math.min(8,(bote.y-4)/20|0);
          let k=0;
          for(let b=Math.max(0,y-1);b<=Math.min(8,y+1);b++)for(let a=Math.max(0,x-1);a<=Math.min(15,x+1);a++)if(pintar(q,a+16*b))k++;
          A.jugada?.(q,k,q.x,q.y);A.chispas(bote.x,bote.y,q.color,20);A.efecto(bote.x,bote.y,q.color,'onda',34);
          A.tiembla(2);A.son('agua',q);A.son('perfecto',q,1,.7);
        }
        const z=adjudicar(q.i);
        if(z===null)continue;
        const v=suelo[z];
        if(pintar(q,z)){
          A.son('paso',q,.9+q.i*.1,.55);
          A.jugada?.(q,1,q.x,q.y);
          if(v>=0)A.efecto(q.x,q.y,q.color,'hojas',11);
        }
      }else if(id==='foco'||id==='coronas'){
        if(id==='foco'?dist(q,foco)<29:q.i===guia){
          // En el corazón dorado de la luz se suma al doble.
          q.tiempo+=id==='foco'&&dist(q,foco)<13?dt*2:dt;
          if(q.tiempo+1e-7>=.5){
            q.tiempo=Math.max(0,q.tiempo-.5);A.sumar(q,1);
          }
        }
      }else if(id==='paquetes'){
        if(q.carga&&dist(q,q.casa)<14){A.efecto(q.casa.x,q.casa.y,oro,'hojas',24);if(q.carga===3)A.tiembla(2);A.sumar(q,PAGA[q.carga]);q.carga=0;}
        else if(q.carga<3){
          const i=tesoros.indexOf(adjudicar(q.i));
          if(i>=0){Object.assign(tesoros[i],lugar());q.carga++;A.efecto(q.x,q.y,q.color,'onda',17);A.son('recoge',q,.9+q.carga*.12);}
        }
      }else if(id==='estanques'&&q.pulsado&&!q.cd){
        q.cd=.46;q.lance=A.t;A.son('viento',q,1.3,.5);
        const b=adjudicar(q.i);
        if(b){q.redX=b.x;q.redY=b.y;q.recarga=.46;A.efecto(b.x,b.y,aqua,'agua',22);A.sumar(q,b.oro?3:1,q.x,q.y,b.x,b.y);pez(Object.assign(b,lugar()));}
        else q.cd=q.recarga=solicitudes[q.i] ? .18:.86;
      }
    }
    if(id==='estanques')for(const b of tesoros)if(b.oro)b.x=L(b.cx+Math.sin(A.t*1.6+b.fase)*17-Math.sin(b.fase)*17,14,306);
    if(id==='futbol')disputar();
    for(const q of p){
      // El momento de atención pertenece a la propia regla de cada juego.
      // No adelanta un resultado ni depende de que se pinte el marcador.
      if(id==='futbol')q.atento=!q.cd&&dist(q,balon)<32;
      if(id==='coronas')q.atento=q.i===guia||dist(q,p[guia])<37;
      if(id==='bomba')q.atento=q.i===guia||cuenta<1&&dist(q,p[guia])<33;
      if(id==='foco')q.atento=dist(q,foco)<48;
      if(id==='estanques')q.atento=!q.cd&&tesoros.some(b=>dist(q,b)<22);
      if(id==='murales'){
        const z=solicitudes[q.i];
        q.atento=p.some(j=>j!==q&&solicitudes[j.i]===z);
      }
    }
    if((id==='coronas'||id==='bomba')&&p[guia].escudo<=0){
      const siguiente=rival(p[guia]);
      const d=dist(siguiente,p[guia]);
      if(d<15&&!p.some(q=>q!==siguiente&&q!==p[guia]&&Math.abs(dist(q,p[guia])-d)<1e-6)){
        ultimoPase=A.t;A.efecto(siguiente.x,siguiente.y,id==='bomba'?coral:oro,'onda',24);
        anterior=guia;guia=siguiente.i;siguiente.escudo=.77;
        A.chispas(siguiente.x,siguiente.y,oro);A.son('golpe',siguiente);A.son('recoge',siguiente,1.2);
      }
    }
  };
  // Cada baldosa ya seca pasa a una capa guardada: en pantalla queda un solo dibujo.
  const seco=new Int8Array(suelo.length).fill(-1);
  A.pintar=g=>{
    const {r,disco,linea,luz,flecha,aro,texto}=g,t=A.reducido?0:A.t;
    if(id==='murales'){
      const mural=R.capa('mural',A);
      if(mural?.nueva){mural.nueva=false;seco.fill(-1);}
      for(let paso=0;paso<2;paso++){
      if(paso&&mural)g.c.drawImage(mural.cv,0,0);
      suelo.forEach((v,i)=>{
        if(v<0)return;
        const lista=A.reducido||A.t-pintado[i]>.13;
        if(mural&&(paso?lista:!lista||seco[i]===v))return;
        if(!mural&&!paso)return;
        const {r}=paso?g:mural.g;
        if(!paso)seco[i]=v;
        const x=i%16*20+1,y=Math.floor(i/16)*20+4,q=p[v];
        const d=A.reducido?0:Math.max(0,Math.round(7-(A.t-pintado[i])*58));
        r(x+d,y+d,19-2*d,19-2*d,q.borde);
        r(x+1+d,y+d,17-2*d,16-2*d,q.color);
        if(!d){
          r(x+2,y+1,14,1,'#fffbd683');
          // Una firma por pintor para reconocer su zona sin depender
          // del color de la baldosa. Flor, bambú, sol o monte.
          const c=q.borde+'b0';
          if(v===0){
            r(x+4,y+7,11,3,c);r(x+8,y+3,3,11,c);
          }else if(v===1){
            r(x+5,y+5,3,8,c);r(x+10,y+3,3,10,c);r(x+5,y+8,8,1,blanco);
          }else if(v===2){
            r(x+5,y+5,9,7,c);r(x+6,y+4,7,9,c);
          }else{
            r(x+3,y+10,13,2,c);r(x+5,y+8,9,2,c);r(x+7,y+6,5,2,c);
          }
          r(x+8,y+7,3,3,'#fff4bd94');
        }
      });
      }
      if(bote.vivo){
        const {x}=bote,y=bote.y+(A.reducido?0:Math.sin(A.t*5)*2);
        disco(x,y,14,'#ffffff2e');r(x-8,y-6,17,15,tinta);r(x-7,y-5,15,13,'#c9d4ee');r(x-7,y+4,15,4,'#8f9dc8');
        for(let k=0;k<4;k++){r(x-6+k*3.5,y-9+k%2*2,4,6,p[k%n].color);r(x-6+k*3.5,y-4,2,3+k*2,p[k%n].color);}
        r(x-5,y-1,3,6,blanco);
      }
    }
    if(id==='futbol'){
      r(159,0,2,H,'#fffaba72');aro(160,94,35,blanco);disco(160,94,2,blanco);
      for(const q of p){
        const x=q.i?319:0,s=q.i?-1:1;
        r(x,58,s*8,72,q.color+'9e');r(x,58,s*3,72,q.color);
        const gol=arcoGol===q.i&&A.t-ultimoGol<.65;
        const tira=gol&&!A.reducido?Math.sin((A.t-ultimoGol)*Math.PI/.65)*6:0;
        for(let j=0;j<12;j++)r(x,59+j*6,s*(7+tira*Math.sin(j*.28)),1,gol?oro:'#fffbdc84');
        if(gol)g.texto('¡Gol!',x+s*35,44,oro,14);
        for(const y of [58,130]){
          r(x,y,s*37,2,blanco);disco(x+s*5,y,3,oro);disco(x+s*4,y-1,2,blanco);
        }
        r(x+s*36,58,1,74,blanco);
        for(const k of [6,11])flecha(x+s*(k+8),94,-s,0,q.color);
      }
    }
    if(id==='foco'){
      disco(foco.x,foco.y,33,'#fffebf33');disco(foco.x,foco.y,29,'#fffb927e');
      aro(foco.x,foco.y,29,oro,2);
      // Un creciente en el centro y una hilera de luciérnagas que
      // llega más allá del borde. Antes quedaba dentro del propio foco.
      disco(foco.x,foco.y,15,'#ffe196b3');disco(foco.x+5,foco.y-4,14,'#7771a2');
      disco(foco.x,foco.y,12,'#ffd23f66');aro(foco.x,foco.y,13,oro);texto('×2',foco.x,foco.y,blanco,10);
      for(let k=1;k<=5;k++){
        const u=A.t+.145*k;
        luz(luzX(u),luzY(u),k===5?aqua:blanco,k===5?4:2);
      }
      for(const q of p){
        // Un pétalo por jugador se enciende al entrar, incluso cuando
        // los cuatro personajes ocupan la misma posición.
        const a=circulo*(q.i+.5)/n;
        const x=foco.x+29*Math.cos(a),y=foco.y+29*Math.sin(a);
        disco(x,y,5,tinta);
        if(dist(q,foco)<29)g.gema(x,y,q.color,4);
        else r(x-2,y,5,1,q.color);
      }
      for(let i=0;i<8;i++){
        const a=circulo*i/8+t;
        luz(foco.x+29*Math.cos(a),foco.y+29*Math.sin(a),blanco,i%2?2:3);
      }
    }
    if(id==='paquetes')for(const q of p){
      const {x,y}=q.casa;
      r(x-14,y-10,29,22,tinta);r(x-12,y-8,25,18,q.borde);r(x-10,y-6,21,16,q.color);
      r(x-8,y-5,17,15,tinta);
      for(let i=0;i<=5;i++)r(x-16+i,y-8-i,33-2*i,1,i===5?oro:q.borde);
      r(x-15,y-9,31,2,q.color);r(x-17,y-11,3,3,oro);r(x+15,y-11,3,3,oro);
      texto('J'+(q.i+1),x,y+2,q.color,9);
      if(q.carga){
        texto('+'+PAGA[q.carga],x,y-22<8?y+20:y-22,oro,12);
        const d=dist(q,q.casa);
        if(d>30){
          const a=(x-q.x)/d,b=(y-q.y)/d;
          for(let k=16+(t*20)%10;k<d-17;k+=10){
            r(q.x+a*k-1,q.y+b*k-1,3,3,tinta);r(q.x+a*k,q.y+b*k,2,2,q.color);
          }
        }
        luz(x,y-14,oro,3);
        if(d>30)g.flecha(q.x+14*(x-q.x)/d,q.y+14*(y-q.y)/d,(x-q.x)/d,(y-q.y)/d,oro);
      }
    }
    for(const b of tesoros){
      if(id==='estanques'){
        const y=b.y+1.5*Math.sin(t*5+b.x);
        for(let k=-5;k<=5;k++){
          const e=Math.round(4*Math.sqrt(1-k*k/26));
          r(b.x+k,b.y+3,1,e,'#a55690');r(b.x+k,b.y+3,1,2,'#ffc6c0');
        }
        if(b.oro){
          // Carpa dorada: nada de lado a lado y vale tres.
          const s=Math.cos(A.t*1.6+b.fase)<0?-1:1,c=A.reducido?0:Math.sin(t*12)*2;
          disco(b.x,y,11,'#ffd6553a');
          for(let k=-7;k<=6;k++){const h=Math.round(4.6*Math.sqrt(Math.max(0,1-(k*k)/52)));r(b.x+k*s,y-h-1,1,2*h+3,tinta);r(b.x+k*s,y-h,1,2*h+1,k%4===0?'#fff3b0':'#ffb52e');}
          for(let k=0;k<5;k++)r(b.x-(8+k)*s,y-k+c,1,2*k+1,'#ff8a3a');
          r(b.x+4*s,y-2,2,2,tinta);texto('+3',b.x,y-13,oro,9);
          continue;
        }
        disco(b.x,y,5,tinta);disco(b.x,y,4,'#6799cd');disco(b.x-1,y-1,3,'#c9f3ff');luz(b.x-2,y-2,blanco,2);
      }else g.gema(b.x,b.y);
    }
    // El relevo deja un breve hilo de luz entre los dos contendientes.
    if(anterior>=0&&A.t-ultimoPase<.28&&!A.reducido){
      const a=p[anterior],b=p[guia],u=(A.t-ultimoPase)/.28;
      const x=a.x+(b.x-a.x)*u,y=Math.max(4,a.y+(b.y-a.y)*u-15*Math.sin(u*Math.PI));
      linea(a.x,a.y,x,y,id==='bomba'?coral:oro);
      luz(x,y,blanco,4);
    }
    // Entre rivales superpuestos se dibuja al portador el último. Esto no
    // cambia ni el orden de la simulación ni el cálculo de los contactos.
    for(let i=0;i<n;i++){
      const q=id==='coronas'||id==='bomba'?p[(guia+1+i)%n]:p[i];
      if(id==='estanques'){
        const dentro=!q.cd&&tesoros.some(b=>dist(q,b)<22);
        aro(q.x,q.y,22,q.cd?'#fff5':dentro?oro:q.color);
        if(q.cd)g.arco(q.x,q.y,22,1-q.cd/q.recarga,q.color);
        if(dentro)for(let i=0;i<4;i++)luz(q.x+Math.cos(i*1.57)*22,q.y+Math.sin(i*1.57)*22,blanco,2);
        if(q.cd>0&&A.t-q.lance<.25){
          const exito=q.recarga===.46;
          const u=A.reducido?1:Math.min(1,(A.t-q.lance)*6);
          const x=exito?q.x+(q.redX-q.x)*u:q.x,y=exito?q.y+(q.redY-q.y)*u:q.y;
          const radio=18-u*9;
          linea(q.x,q.y,x,y,oro,2);aro(x,y,radio,exito?aqua:coral);
          for(let i=-2;i<=2;i++){
            const d=radio*i/3,h=Math.sqrt(radio*radio-d*d);
            linea(x+d,y-h,x+d,y+h,'#fff6');
            linea(x-h,y+d,x+h,y+d,'#fff6');
          }
          if(exito)g.bola(x,y,4,blanco);
        }
      }
      if(id==='foco'&&dist(q,foco)<29)g.arco(q.x,q.y,13,q.tiempo*2,blanco);
      if(id==='coronas'&&q.i===guia){
        aro(q.x,q.y,14,oro);g.arco(q.x,q.y,14,q.tiempo*2,blanco);
        if(q.escudo>0)g.arco(q.x,q.y,16,q.escudo/(anterior<0?1.4:.77),aqua);
      }
      const reacciona=q.destello>0&&id!=='foco'&&id!=='coronas';
      const pose=A.t-q.gol<.9?'ganar':reacciona?q.ultimoCambio>0?'ganar':'perder':q.dx||q.dy?'correr':'idle';
      const paso=A.reducido?0:Math.sin(L((A.t-(q.tiro??-1))/.17,0,1)*Math.PI);
      // El anillo marca la huella física aunque el personaje salte.
      const activo=q.atento||q.carga||q.tiempo>.15;
      r(q.x-9,q.y+6,19,4,tinta);
      r(q.x-8,q.y+7,17,2,activo?oro:q.color);
      if(activo)for(const d of [-1,1])r(q.x+d*10,q.y+4,2,4,blanco);
      g.pj(q,q.x+(q.i?-3:3)*paso,q.y+9,25,pose,t);
      // Las gemas se apilan sobre la cabeza y se bambolean al andar.
      for(let k=0;k<q.carga;k++)g.gema(q.x+(A.reducido?0:Math.sin(A.t*9+k)*k),q.y-21-k*9,oro,4);
      if(q.i!==guia)continue;
      if(id==='coronas'){
        const y=Math.max(7,q.y-18);
        for(const s of [-1,1]){
          linea(q.x+s*3,y+3,q.x+s*9,y-2,oro,2);
          linea(q.x+s*6,y,q.x+s*6,y-4,oro);
        }
        g.gema(q.x,y,oro,5);
      }
      if(id==='bomba'){
        const x=L(q.x+10,10,309),y=L(q.y-8,11,177);
        if(cuenta<1.2){
          // Círculo de peligro: es exactamente el alcance de la explosión.
          disco(q.x,q.y,ALCANCE,Math.sin(t*18)>0?'#ff40554d':'#ff405526');aro(q.x,q.y,ALCANCE,coral,2);
        }
        if(q.escudo>0)g.arco(q.x,q.y,14,q.escudo/(anterior<0 ? .6:.77),aqua);
        else{
          const b=rival(q),d=dist(q,b);
          if(d>25)flecha(q.x+15*(b.x-q.x)/d,q.y+15*(b.y-q.y)/d,(b.x-q.x)/d,(b.y-q.y)/d,oro);
        }
        disco(x,y,10,tinta);disco(x,y,9,'#c72752');aro(x,y,8,'#ffbe58');
        g.arco(x,y,10,cuenta/3,cuenta>1?oro:coral);
        linea(x+5,y-6,x+8,y-10,tinta,2);luz(x+8,y-10,oro,2);
        texto(Math.ceil(cuenta),x,y,blanco,11);
      }
    }
    if(id==='futbol'){
      const b=balon;
      for(const q of p)if(!q.cd&&dist(q,b)<16){
        const d=q.i?-1:1;
        g.aro(b.x,b.y,10,q.color);
        for(let k=1;k<4;k++)g.disco(b.x+d*8*k,b.y+3.5*q.dy*k,1.5,q.color);
      }
      if(!A.reducido&&Math.abs(b.vx)>100)
        for(let k=5;k>0;k--)g.disco(b.x-b.vx*k*.03,b.y-b.vy*k*.03,7-k,k%2?'#ffe98999':'#ff9d5a80');
      g.r(b.x-6,b.y+8,13,2,'#19122e80');
      g.bola(b.x,b.y,7,blanco);
      disco(b.x,b.y,3,tinta);
      for(let i=0;i<3;i++){
        const a=i*circulo/3+(A.reducido?0:b.x*.2);
        r(b.x-1.5+Math.cos(a)*5.5,b.y-1.5+Math.sin(a)*5.5,3,3,'#412942');
      }
      if(ultimoGol>0&&A.t-ultimoGol<.95){
        const u=A.t-ultimoGol,k=A.reducido||u>.14?30:44-u*100;
        g.r(0,74,W,40,'#170f33b8');g.r(0,74,W,2,p[1-arcoGol].color);g.r(0,112,W,2,p[1-arcoGol].color);
        g.texto('¡GOOOL!',160,95,oro,Math.round(k));
      }
    }
  };
}
juego('murales','Mural de las mareas','Pisa las baldosas para pintarlas de tu color. El bote de pintura mancha nueve de golpe. Gana quien tenga más.','Muévete','jade',22,patio);
juego('coronas','El tesoro del ciervo','Toca al portador para quitarle la gema. Cada medio segundo que la conserves ganas un punto.','Persigue','bosque',22,patio);
juego('bomba','Paquete de truenos','Pasa el tambor al tocar a un rival. Mientras veas el aro azul, espera. Al estallar pierdes dos y quien esté cerca, uno. Si lo pasaste tú y escapas, ganas uno.','Pásalo','alba',24,patio);
juego('paquetes','Correo del bosque','Lleva hasta tres gemas juntas a tu casa: valen 3, 7 o 12 puntos. Con más peso vas más lento.','Reparte','bosque',26,patio);
juego('foco','El claro de la luna','Quédate dentro de la luz para sumar. En el centro dorado sumas el doble. Empuja a tus rivales.','Sigue la luz','noche',20,patio);
juego('estanques','Pesca con red','Cuando tu aro sea dorado, lanza la red. Perla uno, carpa dorada tres. Si fallas tardas más.','Pesca','jade',23,patio);
juego('futbol','Balón de bambú','Lleva la pelota a la portería rival. Junto a ella, el botón chuta y la palanca apunta. Lejos de ella, el botón te da una carrera.','Chuta','bosque',28,patio,'duelo');
})(K.games.FZ_ARCADE);
