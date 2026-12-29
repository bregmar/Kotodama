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
  const {p,id,rango,sonar}=A, equipo=id==='parejas',todos=id==='cuatro';
  const b={}, largo=equipo?57:todos?48:62;
  A.pelota=b;
  function saque(lado) {
    const a=rango(-.5,.5)+[Math.PI*.5,-Math.PI*.5,Math.PI,0][lado];
    Object.assign(b,{x:160,y:94,vx:Math.cos(a),vy:Math.sin(a),v:108,espera:1.05});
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
    const q=p.find(x=>x.lado===lado&&Math.abs(x.pos-pos)<=largo*.5+3);
    const pared=!todos&&vertical;
    if(!q&&!pared) {
      const perdedores=p.filter(x=>x.lado===lado);
      for(const x of perdedores)A.sumar(x,-1,vertical?b.x:x.pos,vertical?x.pos:b.y);
      if(perdedores[0].puntos<=0)A.fin=true;
      saque(todos?A.dado(4):lado);
      return false;
    }
    const eje=vertical?'x':'y',v=vertical?'vx':'vy',u=vertical?'vy':'vx';
    const signo=lado===0||lado===3?-1:1;
    b[eje]=signo>0?13:(vertical?W:H)-13;
    if(q){
      b[u]=L(.75*(pos-q.pos)/(largo*.5)+q.mov*.17,-.84,.84);
      b[v]=signo*Math.sqrt(1-b[u]**2);b.v=Math.min(283,b.v*1.086);
      q.error=rango(-22,22)*(1.2-q.nivel*.19);q.golpe=.14;
      A.chispas(b.x,b.y,q.color,4);
    }else b[v]=signo*Math.abs(b[v]);
    sonar(q?494:315);return true;
  }
  A.paso=dt=>{
    for(const q of p){
      q.mov=q.vertical&&Math.abs(q.dy)>Math.abs(q.dx)?q.dy:q.dx;
      q.pos=L(q.pos+q.mov*187*dt,q.min+largo*.5,q.max-largo*.5);q.golpe=(q.golpe||0)-dt;
    }
    if((b.espera-=dt)>0)return;
    b.x+=b.v*b.vx*dt;b.y+=b.v*b.vy*dt;
    if(b.x<12||b.x>W-12)if(!rebote(b.x<12?2:3))return;
    if(b.y<12||b.y>H-12)rebote(b.y<12?1:0);
  };
  A.pintar=g=>{
    g.r(0,0,W,H,'#0b10376b');
    for(let k=0;k<20;k++)g.r(159,k*10,2,5,'#ffe8be99');
    for(let k=0;k<29;k++)g.r(11*k,93,6,2,'#ffe8be99');
    g.aro(160,94,28,'#ffe7bcb3');
    if(!todos)for(const x of [4,312]){g.r(x,7,4,174,aqua);g.r(x,7,1,174,blanco);}
    for(const q of p){
      const x=q.vertical?q.lado===2?4:W-10:q.pos-largo*.5,y=q.vertical?q.pos-largo*.5:q.lado===0?H-10:4;
      const a=q.vertical?6:largo,h=q.vertical?largo:6;
      g.r(x-2,y-2,a+4,h+4,tinta);g.r(x,y,a,h,q.golpe>0?blanco:q.color);
      g.r(x,y,q.vertical?2:a,q.vertical?h:2,blanco);
      for(const u of [2,largo-5]){
        const tx=x+(q.vertical?1:u),ty=y+(q.vertical?u:1);
        g.r(tx,ty,3,4,q.borde);g.r(tx,ty,2,1,blanco);
      }
      if(!equipo)for(let i=0;i<q.puntos;i++){
        const u=i*5;
        g.r(x+(q.vertical?q.lado===2?9:-5:9+u),y+(q.vertical?7+u:q.lado===0?-4:9),3,2,q.color);
      }
      if(equipo)g.r(x+a*.5-4,y,8,6,q.lado?aqua:oro);
    }
    if(b.espera>0){
      // Anticipa el primer bote sin dar la trayectoria después del saque.
      const d=Math.min((W/2-12)/Math.abs(b.vx),(H/2-12)/Math.abs(b.vy));
      for(let k=12;k<d;k+=9)g.disco(160+b.vx*k,94+b.vy*k,1,oro);
      g.aro(160+b.vx*d,94+b.vy*d,5,oro);
      g.linea(160,94,160+b.vx*26,94+b.vy*26,oro,2);
    }
    else for(let i=3;i>0;i--)g.disco(b.x-i*b.vx*5,b.y-i*b.vy*5,4-i,'#ffd757aa');
    g.bola(b.x,b.y,4,oro);
  };
}
juego('palas','Rayo del puerto','Defiende tu lado. Cada gol te quita un punto. La pelota acelera y rebota en las dos paredes.','Mueve la pala','puerto',32,paletas,'duelo');
juego('parejas','Pareja relámpago','Proteged juntos vuestra portería. Cada pala cubre media pista. Un gol resta un punto al equipo.','Mueve la pala','alba',32,paletas,'equipos');
juego('cuatro','Cuatro orillas','Cada cual defiende un borde. Rebota con la punta para apuntar. Conserva más puntos que los demás.','Sigue la pelota','noche',32,paletas,'todos',4);

function naves(A){
  const {p,n,dado,rango,azar}=A,rocas=A.id==='astros',tiros=[],piedras=[];
  A.piedras=piedras;A.tiros=tiros;
  const impactos=new Map();
  function piedra(x,y,t,v=23){
    const a=rango(0,circulo);piedras.push({x,y,t,vx:Math.cos(a)*v,vy:Math.sin(a)*v});
  }
  for(let i=0;i<4&&rocas;i++)piedra(125+i%2*70,35+(i>>1)*101,12);
  p.forEach((q,i)=>{
    q.x=i%2?276:44;q.y=n===2?94:i<2?42:146;q.escudo=1;
  });
  const objetivo=q=>cerca(q,rocas?piedras:p.filter(e=>e!==q&&e.escudo<=0));
  A.ai=q=>{
    const o=objetivo(q);
    if(!o)return ir(q,160,94);
    const a=Math.atan2(o.y-q.y,o.x-q.x),d=dist(q,o),signo=d<(rocas?57:47)?-1:1;
    return {x:.68*Math.cos(a)*signo-Math.sin(a)*.63,y:.68*Math.sin(a)*signo+Math.cos(a)*.63,a:azar()<.58+.1*q.nivel};
  };
  A.paso=dt=>{
    for(const q of p){
      mover(q,dt,78);
      q.escudo-=dt;
    }
    // Todos apuntan al mismo instante de la simulación, también cuando
    // se agota la protección de varias naves en el mismo fotograma.
    for(const q of p){
      const o=objetivo(q);
      if(o)q.ang=Math.atan2(o.y-q.y,o.x-q.x);
      if(q.pulsado&&!q.cd){
        q.cd=.25;
        tiros.push({dueno:q,x:q.x,y:q.y,vx:202*Math.cos(q.ang||0),vy:202*Math.sin(q.ang||0)});
        A.sonar(350);
      }
    }
    impactos.clear();
    for(let i=tiros.length-1;i>=0;i--){
      const b=tiros[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<0||b.y<0||b.x>W||b.y>H){tiros.splice(i,1);continue;}
      const o=(rocas?piedras:p).find(x=>x!==b.dueno&&(rocas||x.escudo<=0)&&dist(b,x)<(rocas?x.t+2:8));
      if(!o)continue;
      tiros.splice(i,1);
      // Un crédito por tirador. Los fragmentos nuevos solo son objetivos
      // desde el siguiente paso, independientemente del orden de los tiros.
      impactos.set(o,(impactos.get(o)||0)|(1<<b.dueno.i));
    }
    for(const [o,autores] of impactos){
      if(rocas){
        const posicion=piedras.indexOf(o);
        if(posicion<0)continue;
        piedras.splice(posicion,1);
        if(o.t>=7)for(const s of [-1,1])piedra(o.x+5*s,o.y,o.t-4,52-o.t);
        if(piedras.length<4)piedra(dado(2)?10:310,rango(25,163),12);
      }else o.escudo=.9;
      for(const q of p)if(autores&(1<<q.i))A.sumar(q,rocas?1:2,q.x,q.y);
    }
    for(const b of piedras){
      b.x+=dt*b.vx;b.y+=dt*b.vy;
      if(b.x<-b.t)b.x=W+b.t;if(b.x>W+b.t)b.x=-b.t;
      if(b.y<-b.t)b.y=H+b.t;if(b.y>H+b.t)b.y=-b.t;
      for(const q of p)if(q.escudo<=0&&dist(b,q)<b.t+6){q.escudo=1.3;A.sumar(q,-1);}
    }
  };
  A.pintar=g=>{
    for(const b of piedras){
      g.disco(b.x,b.y,b.t+1,tinta);g.disco(b.x,b.y,b.t,'#87679e');
      g.disco(b.x-b.t*.2,b.y-b.t*.24,b.t*.76,'#d8adc7');
      g.disco(b.x-2,b.y-3,b.t*.28,'#8e738c');g.disco(b.x+b.t*.45,b.y+1,b.t*.17,'#6e4967');
    }
    for(const b of tiros){g.linea(b.x,b.y,b.x-b.vx*.042,b.y-b.vy*.042,b.dueno.color+'ab',2);g.r(b.x-2,b.y-2,5,5,b.dueno.color);g.r(b.x-1,b.y-1,3,3,blanco);}
    for(const q of p){
      if(q.escudo>0)g.aro(q.x,q.y,12,blanco);
      const x=Math.cos(q.ang||0),y=Math.sin(q.ang||0);
      function parte(a,b,k,c){g.r(q.x+a*x-b*y-k*.5,q.y+a*y+b*x-k*.5,k,k,c);}
      for(const lado of [-1,1]){
        parte(-9-Math.sin(A.t*25),lado*4,3,coral);
        parte(-7,lado*4,3,oro);
        for(let i=0;i<6;i++){
          parte(-6+i, lado*(7-i),4,tinta);
          parte(-6+i, lado*(7-i),2,q.color);
        }
        parte(-3,lado*4,4,q.borde);parte(-3,lado*4,2,blanco);
      }
      for(let i=-6;i<10;i++)parte(i,0,10-Math.floor(Math.abs(i)*.65),tinta);
      for(let i=-6;i<10;i++)parte(i,0,8-Math.floor(Math.abs(i)*.65),q.color);
      parte(1,0,6,tinta);parte(2,-1,4,'#75f6ff');parte(3,-2,2,blanco);parte(7,0,2,blanco);
    }
  };
}
juego('cometa','Escuadrón luciérnaga','Dispara a las otras naves. Tu morro busca al rival más cercano. Un impacto vale dos puntos.','Dispara','cosmos',24,naves);
juego('astros','Cantera de estrellas','Rompe las rocas grandes y luego los fragmentos. Esquiva los trozos o pierdes un punto.','Dispara','cosmos',25,naves);

function patio(A){
  const {p,n,id,azar,rango,dado}=A;
  const foco={x:160,y:94},tesoros=[];
  const lugar=()=>({x:rango(21,299),y:rango(22,168)});
  const suelo=new Int8Array(16*9).fill(-1);
  p.forEach((q,i)=>{
    q.x=i%2?280:40;q.y=i<2?48:142;q.escudo=0;q.tiempo=0;
    q.casa={x:q.x,y:q.y};
  });
  let guia=dado(n),cuenta=3;
  const rival=q=>cerca(q,p.filter(b=>b!==q));
  const balon={x:160,y:94,vx:0,vy:0};
  if(id==='coronas')p[guia].escudo=1.4;
  if(id==='bomba')for(const q of p)q.puntos=8;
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
        A.chispas(b.x,b.y,oro);A.sonar(263);return;
      }
      const gana=tiroA&&(!tiroC||da<dc)?a:c;
      b.vx=gana.i?-209:209;b.vy=gana.dy*91;
      A.chispas(b.x,b.y,gana.color,5);A.sonar(420);return;
    }
    if(Math.abs(b.vx)>=92)return;
    const izq=da<16&&b.x>a.x,der=dc<16&&b.x<c.x;
    if(izq&&der&&Math.abs(da-dc)<1){b.vx=0;return;}
    if(izq||der){
      const cerca=izq&&(!der||da<dc)?a:c;
      b.vx=cerca.i?-82:82;b.vy=(b.y-cerca.y)*6;
    }
  }
  if(id==='paquetes'||id==='estanques')for(let i=0;i<7;i++)tesoros.push(lugar());
  function meta(q){
    if(id==='murales'){
      let m=null,d=1e6;
      suelo.forEach((v,i)=>{
        if(v===q.i)return;
        const b={x:i%16*20+10,y:Math.floor(i/16)*20+14};
        const k=dist(q,b)+q.i*Math.cos(i)*8;
        if(k<d){m=b;d=k;}
      });
      return m||foco;
    }
    if(id==='futbol')return {x:balon.x+(q.i?1:-1)*7,y:balon.y};
    if(id==='paquetes')return q.carga?q.casa:cerca(q,tesoros)||foco;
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
    return {...ir(q,d.x+rango(-5,5),d.y+rango(-5,5)),a:dist(q,d)<26};
  };
  A.paso=dt=>{
    cuenta-=dt;
    foco.x=160+109*Math.sin(.87*A.t);foco.y=94+56*Math.sin(A.t*1.87);
    if(id==='futbol'){
      const b=balon;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-dt);b.vy*=Math.exp(-dt);
      if(b.y<8||b.y>180)b.vy=(b.y<8?1:-1)*Math.abs(b.vy);
      if(b.x<8||b.x>312){
        if(Math.abs(b.y-94)<36){
          const q=p[b.x<8?1:0];A.sumar(q,1,b.x,b.y);
          Object.assign(b,{x:160,y:94,vx:0,vy:0});for(const o of p){o.x=o.casa.x;o.y=94;}
        }else b.vx=(b.x<8?1:-1)*Math.abs(b.vx);
      }
    }
    if(id==='bomba'&&cuenta<1e-6){
      A.sumar(p[guia],-1);guia=(guia+1)%n;p[guia].escudo=.6;cuenta=3;
    }
    for(const q of p){
      q.escudo-=dt;
      mover(q,dt,q.carga?64:(id==='coronas'&&q.i===guia||id==='bomba'&&q.i!==guia)?69:90,10);
      if(id==='murales'){
        const z=Math.min(15,q.x/20|0)+16*Math.min(8,(q.y-4)/20|0),v=suelo[z];
        if(v!==q.i){if(v>=0)p[v].puntos--;q.puntos++;suelo[z]=q.i;}
      }else if(id==='foco'||id==='coronas'){
        if(id==='foco'?dist(q,foco)<29:q.i===guia){
          q.tiempo+=dt;if(q.tiempo>=.5){q.tiempo-=.5;A.sumar(q,1);}
        }
      }else if(id==='paquetes'){
        if(q.carga&&dist(q,q.casa)<14){A.sumar(q,3);q.carga=false;tesoros.push(lugar());}
        else if(!q.carga){
          const i=tesoros.findIndex(b=>dist(q,b)<11);
          if(i>=0){tesoros.splice(i,1);q.carga=true;A.sonar(510);}
        }
      }else if(id==='estanques'&&q.pulsado&&!q.cd){
        q.cd=.46;
        const b=cerca(q,tesoros);
        if(b&&dist(q,b)<22){A.sumar(q,1);Object.assign(b,lugar());}
        else q.cd=.86;
      }
    }
    if(id==='futbol')disputar();
    if((id==='coronas'||id==='bomba')&&p[guia].escudo<=0){
      const siguiente=rival(p[guia]);
      if(dist(siguiente,p[guia])<15){
        guia=siguiente.i;siguiente.escudo=.77;
        A.chispas(siguiente.x,siguiente.y,oro);A.sonar(815);
      }
    }
  };
  A.pintar=g=>{
    if(id==='murales'){
      suelo.forEach((v,i)=>g.r(i%16*20+1,Math.floor(i/16)*20+4,19,19,v<0?'#19275599':p[v].color+'ad'));
    }
    if(id==='futbol'){
      for(const q of p)g.r(q.i?314:0,58,6,72,q.color);g.r(159,0,2,188,'#fffaba72');g.aro(160,94,35,blanco);
    }
    if(id==='foco'){g.disco(foco.x,foco.y,29,'#fffb927e');g.aro(foco.x,foco.y,29,oro,2);}
    if(id==='paquetes')for(const q of p){
      g.r(q.casa.x-13,q.casa.y-12,26,24,q.borde);g.r(q.casa.x-10,q.casa.y-10,20,20,q.color);g.texto('J'+(q.i+1),q.casa.x,q.casa.y);
    }
    for(const b of tesoros){
      if(id==='estanques'){g.aro(b.x,b.y,9,aqua);g.bola(b.x,b.y+2*Math.sin(A.t*5),4,oro);}
      else g.gema(b.x,b.y);
    }
    for(const q of p){
      if(id==='estanques')g.aro(q.x,q.y,22,q.cd?'#fff6':q.color);
      g.pj(q,q.x,q.y+9,17,q.dx||q.dy?'correr':'idle',A.t);
      if(q.carga)g.gema(q.x+7,q.y-4,oro,4);
      if(q.i!==guia)continue;
      if(id==='coronas'){g.aro(q.x,q.y,14,oro,2);g.gema(q.x,Math.max(7,q.y-16),oro,5);}
      if(id==='bomba'){g.bola(q.x+7,q.y,7,coral);g.texto(Math.ceil(cuenta),q.x+7,q.y,blanco);}
    }
    if(id==='futbol'){
      const b=balon;
      for(const q of p)if(!q.cd&&dist(q,b)<16){
        const d=q.i?-1:1;
        g.aro(b.x,b.y,10,q.color);
        for(let k=1;k<4;k++)g.disco(b.x+d*8*k,b.y+3.5*q.dy*k,1.5,q.color);
      }
      if(!A.reducido&&Math.abs(b.vx)>100)
        for(let k=3;k>0;k--)g.disco(b.x-b.vx*k*.034,b.y-b.vy*k*.034,4-k,'#ffe98999');
      g.bola(b.x,b.y,5,blanco);
    }
  };
}
juego('murales','Mural de las mareas','Pisa las baldosas para pintarlas. Puedes cubrir la pintura rival. Gana quien conserve más.','Muévete','jade',22,patio);
juego('coronas','El tesoro del ciervo','Toca al portador para quitarle la gema. Cada medio segundo que la conserves ganas un punto.','Persigue','bosque',22,patio);
juego('bomba','Paquete de truenos','Pasa el tambor rojo tocando a un rival. Al acabar la cuenta su dueño pierde un punto.','Pásalo','alba',24,patio);
juego('paquetes','Correo del bosque','Busca una gema y regresa a tu casa de color. Cada entrega vale tres puntos.','Reparte','bosque',26,patio);
juego('foco','El claro de la luna','Quédate dentro del círculo dorado en movimiento. Puedes compartirlo con tus amigos.','Sigue la luz','noche',20,patio);
juego('estanques','Pesca con red','Entra en el agua y lanza la red cuando una perla quede dentro de tu aro. Si fallas tardas más.','Pesca','jade',23,patio);
juego('futbol','Balón de bambú','Lleva la pelota a la portería rival. Al ver tu aro, apunta arriba o abajo y chuta. Dos tiros iguales se bloquean.','Chuta','bosque',28,patio,'duelo');
})(K.games.FZ_ARCADE);
