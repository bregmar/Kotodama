// Mismo terreno, balón y controles para el duelo y las dos parejas.
(function(R){
'use strict';
const {limitar:L,dist,blanco,oro,tinta}=R;
const en=!!window.KFJ?.en;
const camisetas=['#ff6574','#53e7ff'];
const centro=105,poste=32,arriba=34,abajo=176;
function partido(A){
  const {p}=A,parejas=p.length===4,n=parejas?2:1;
  const b=A.balon={salida:0,x:160,y:centro,vx:0,vy:0,ultimo:null,giro:0};
  const orden=p.slice();
  const humanos=p.some(q=>!q.cpu);
  // La ayuda sólo modera rivales. Un compañero de CPU conserva su capacidad de apoyar.
  for(const q of p)q.rival=q.cpu&&humanos&&(!parejas||p[q.i^1].cpu);
  const cargaPara=q=>q.cpu?.21:.18;
  let esquina=0,atasco=0,ex=0,ey=0,descanso=0,pared=0,saque=0;
  function colocar(){
    for(const q of p){
      q.lado=q.i<n?0:1;
      q.dir=q.mirar=q.lado?-1:1;
      q.x=160-q.dir*(parejas&&q.i%2?99:51);
      q.y=centro+(parejas?(q.i%2?19:-8)*q.dir:0);
      q.patada=0;q.entrada=0;q.armado=false;q.cd=0;q.carga=0;q.vistaTV=2*q.dir;
    }
    b.x=160;b.y=centro;b.vx=saque*54;b.vy=0;b.ultimo=null;b.salida=0;
    ex=b.x;ey=b.y;atasco=esquina=0;
  }
  colocar();
  function cerca(q){
    return A.t>=b.salida&&dist(q,b)<20&&(!b.ultimo||b.ultimo.lado===q.lado||A.t-b.toque>.36);
  }
  function gol(lado){
    const autor=b.ultimo?.lado===lado?b.ultimo:p[lado*n];
    A.sumar(autor,1,autor.x,Math.max(38,autor.y-22),b.x,b.y);
    autor.gol=A.t;
    if(parejas){
      const socio=p[autor.i^1];
      socio.puntos=autor.puntos;socio.gol=A.t;socio.destello=.38;socio.ultimoCambio=1;
    }
    A.chispas(b.x,b.y,oro,18);A.efecto(b.x,b.y,camisetas[lado],'onda',37);
    b.vx=b.vy=0;saque=lado?-1:1;descanso=1.15;
  }
  function lanzar(q,dx,dy,v,clave){
    // Una defensa de espaldas despeja hacia la banda. Así no se mete
    // un autogol por un roce involuntario al volver a la portería.
    if(clave!=='pasa'&&dx*q.dir<0&&Math.abs(dy)<Math.abs(dx)*.95){
      dy=(b.y>=centro?1:-1)*Math.abs(dx)*1.18;
    }
    const escala=v/(Math.hypot(dx,dy)||1);
    b.vx=dx*escala;b.vy=dy*escala;b.ultimo=q;b.toque=A.t;
    q.patada=.12;
    if(clave){
      q.tiro=A.t;A.son(clave,q,1,.84);
      A.efecto(b.x,b.y,camisetas[q.lado],clave==='golpe'?'corte':'luz',17);
    }
  }
  function chutar(q,tiro){
    const socio=parejas&&p[q.i^1];
    if(tiro){
      const dx=(q.dir>0?305:15)-b.x;
      const y=centro+L(q.dy*21+(b.y-centro)*.30,-25,25);
      lanzar(q,dx,y-b.y,284,'golpe');
    }else if(socio){
      lanzar(q,socio.x-b.x+socio.dx*10,socio.y-b.y+socio.dy*10,208,'pasa');
    }else lanzar(q,q.dx||(!q.dy?q.dir:0),q.dy,176,'pasa');
    q.carga=0;
  }
  // Resolver contactos por pares. La corrección de un jugador bloqueado
  // contra la banda se transfiere al otro, incluso en un rincón.
  function separar(){
    for(let k=0;k<8;k++){
      let choque=false;
      for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
        const a=p[i],c=p[j],dx=c.x-a.x,dy=c.y-a.y;
        if(dx*dx+dy*dy>=400)continue;
        const d=Math.hypot(dx,dy),x=d?dx/d:a.dir,y=d?dy/d:0;
        const m=(20.04-d)*.5;
        a.x=L(a.x-x*m,22,298);a.y=L(a.y-y*m,41,169);
        c.x=L(c.x+x*m,22,298);c.y=L(c.y+y*m,41,169);
        choque=true;
      }
      if(!choque)break;
    }
  }
  function mover(q,dt){
    q.patada=Math.max(0,q.patada-dt);
    q.entrada=Math.max(0,q.entrada-dt);
    // Admitir una pulsación un poco antes del contacto. Un remate por pulsación.
    if(!q.pulsado)q.armado=false;
    if(q.pulso&&!q.cpu)q.armado=true;
    if(q.pulso||(q.armado&&!q.entrada&&cerca(q))){

      if(cerca(q)){
        q.armado=false;q.carga=dt;
        // Amortiguar un balón que aún está al alcance del pie. No se pega
        // al portador y otro jugador puede cortar el tiro durante el gesto.
        const velocidad=Math.hypot(b.vx,b.vy);
        if(velocidad>24){b.vx*=24/velocidad;b.vy*=24/velocidad;}
      }
      else if(!q.cd){
        const d=dist(q,b)||1;
        q.ax=(b.x-q.x)/d;q.ay=(b.y-q.y)/d;
        q.entrada=.14;q.cd=.84;q.carga=0;
        A.son('pasa',q,.84,.42);
      }
    }else if(q.carga){
      q.carga+=dt;
      if(A.t<b.salida||dist(q,b)>25||b.ultimo&&b.ultimo.lado!==q.lado&&A.t-b.toque<.12)q.carga=0;
      else if(!q.pulsado||q.carga>=cargaPara(q))chutar(q,q.carga>=cargaPara(q));
    }
    const paso=dt*(q.rival?[86,parejas?96:94,98][q.nivel]:98)/Math.max(1,Math.hypot(q.dx,q.dy));
    q.x=L(q.x+(q.entrada?q.ax*dt*183:q.dx*paso),22,298);
    q.y=L(q.y+(q.entrada?q.ay*dt*183:q.dy*paso),41,169);
  }
  function tocar(q){
    const dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy)||1;
    const x=dx/d,y=dy/d;
    if(q.entrada){
      q.entrada=0;
      lanzar(q,q.dir*.83+x*.35,y*.55,151,'golpe');
    }else{
      // Un rebote frontal sirve de parada. El empuje de la palanca permite
      // conducir sin botón. Durante la carga la pelota sigue en disputa.
      const llega=b.vx*x+b.vy*y,empuje=q.dx*x+q.dy*y;
      if(llega< -117&&empuje<.24){
        lanzar(q,b.vx-2*llega*x,b.vy-2*llega*y,169,'pasa');
      }else{
        const fuerza=q.carga?36:empuje>.22?119:82;
        lanzar(q,x*.66+q.dx*.67+q.dir*.13,y*.66+q.dy*.67, fuerza,null);
      }
    }
    b.x=q.x+(dx?x:dy?0:q.dir)*15;b.y=q.y+y*15;
  }
  function bandas(dt){
    if(Math.abs(b.y-centro)<=poste-4){
      if(b.x<=19||b.x>=301){
        const lado=b.x>=301?0:1;
        if(!b.ultimo||b.ultimo.lado===lado||A.t-b.toque>.55){
          b.x=lado?11:309;gol(lado);return;
        }
        // El portero despeja desde la misma línea.
        b.x=lado?20:300;b.vx=lado?154:-154;b.vy=b.y<centro?-76:76;
        A.efecto(b.x,b.y,blanco,'luz',12);A.son('pala',null,1.1,.67);
      }
    }
    const horizontal=b.x<19||b.x>301,vertical=b.y<arriba||b.y>abajo;
    if(horizontal)b.vx=(b.x<160?1:-1)*Math.max(86,Math.abs(b.vx)*.87);
    if(vertical)b.vy=(b.y<centro?1:-1)*Math.max(86,Math.abs(b.vy)*.87);
    if(horizontal||vertical){
      b.x=L(b.x,19,301);b.y=L(b.y,arriba,abajo);
      if(A.t>pared){pared=A.t+.16;A.son('pala',null,.85,.38);}
    }
    esquina=(b.x<43||b.x>277)&&(b.y<57||b.y>153)?esquina+dt:0;
    if(Math.hypot(b.x-ex,b.y-ey)>17){ex=b.x;ey=b.y;atasco=0;}
    else if(b.ultimo)atasco+=dt;
    if(esquina>.28||atasco>.72){
      // Salida por el hueco más libre hacia dentro. Sigue habiendo balón
      // en juego, sin parones ni premiar al último en apretar.
      let mejor=-Infinity,dx=0,dy=0;
      for(let j=0;j<12;j++){
        const x=Math.cos(j*Math.PI/6),y=Math.sin(j*Math.PI/6);
        const tx=b.x+x*48,ty=b.y+y*48;
        if(tx<25||tx>295||ty<40||ty>170)continue;
        let margen=60;
        for(const q of p)margen=Math.min(margen,Math.hypot(tx-q.x,ty-q.y));
        const salida=b.ultimo&&b.ultimo.dir*x<-.65&&Math.abs(y)<.35?25:0;
        const v=margen+(160-b.x)*x*.11+(centro-b.y)*y*.12-salida;
        if(v>mejor){mejor=v;dx=x;dy=y;}
      }
      b.vx=dx*204;b.vy=dy*204;b.salida=A.t+.18;
      A.efecto(b.x,b.y,oro,'onda',14);A.son('pala',null,1.2,.62);
      ex=b.x;ey=b.y;atasco=esquina=0;
    }
  }
  A.paso=dt=>{
    if(descanso>0){
      descanso-=dt;
      if(descanso<=0)colocar();
      return;
    }
    // En una disputa simultánea ningún puesto tiene prioridad fija.
    const primero=Math.floor(A.t*60+.5)%p.length;
    for(let i=0;i<p.length;i++)mover(p[(primero+i)%p.length],dt);
    separar();
    const roce=1-.96*dt;
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=roce;b.vy*=roce;
    b.giro+=(b.vx+.65*b.vy)*dt/6;
    let jugador=null,mejor=15;
    for(const q of p){
      const d=dist(q,b)-(q.entrada?3:0);
      q.atento=d<23;
      if(!q.patada&&A.t>=b.salida&&(d<mejor||d===mejor&&A.azar()<.5)){
        jugador=q;mejor=d;
      }
    }
    if(jugador)tocar(jugador);
    bandas(dt);
  };
  A.ai=q=>{
    if(descanso>0)return {};
    const d=dist(q,b),socio=parejas&&p[q.i^1];
    const cubrir=socio&&dist(socio,b)+4<d;
    const libre=cerca(q);
    const error=q.rival?[1,parejas?.34:.54,0][q.nivel]:0;
    if(error)q.proximo+=.125*error;
    const margen=error?(A.azar()-.5)*18*error:0;
    const vision=.098*(1-error*.83);
    const x=cubrir?160-q.dir*L(64+(160-b.x)*q.dir*.43,24,111):
      L(b.x+b.vx*vision-q.dir*7,22,298);
    const y=cubrir?centro+L((b.y-centro)*.31,-34,34):L(b.y+b.vy*vision+margen,41,169);
    const m=Math.max(5,Math.hypot(x-q.x,y-q.y));
    // El rival no conoce la puntería ni la intención del otro mando.
    if(!parejas&&b.vx*q.dir< -86&&(b.x-q.x)*q.dir>0){
      return {x:-q.dir*.92,y:L((b.y+b.vy*(.18-.12*error)+margen-q.y)/14,-1,1)};
    }
    return {x:libre?q.dir:(x-q.x)/m,y:libre?L((centro-b.y)/32,-1,1):(y-q.y)/m,
      a:libre||(!cubrir&&d<36-error*7&&!q.cd&&A.azar()<.34-error*.23)};
  };
  A.pintar=g=>{
    const t=A.reducido?0:A.t;
    const quedan=Math.ceil(Math.max(0,A.ficha.segs-A.t-1e-7));
    g.texto(quedan===60?'1:00':'0:'+(quedan<10?'0':'')+quedan,160,12,quedan<=10?oro:blanco,13,42);
    for(let i=0;i<2;i++){
      const s=i?-1:1,x=i?305:15,c=camisetas[i];
      g.texto(String(p[i*n].puntos),160-s*46,12,blanco,14,21);
      const rebote=descanso>0&&saque===s&&!A.reducido?Math.sin((1.15-descanso)*10)*descanso*4:0;
      for(let j=0;j<11;j++){
        const y=centro-poste+j*6.4;
        const ancho=10+rebote*Math.sin(j*Math.PI/10);
        g.linea(x,y,x-s*ancho,y-2,'#ccf9ffb5');
      }
      for(let j=1;j<4;j++)g.linea(x-s*j*3,71,x-s*j*3,135,'#eaf5ff88');
      g.r(x-1,71,3,3,c);g.r(x-1,136,3,3,c);
    }
    orden.sort((u,v)=>u.y-v.y);
    for(const q of orden){
      const x=q.x,y=q.y,c=camisetas[q.lado];
      g.r(x-10,y+7,21,4,'#10153285');g.r(x-8,y+11,17,2,c);
      if(q.entrada)g.linea(x,y+5,x-q.ax*15,y+5-q.ay*15,blanco,2);
      const gana=descanso>0&&q.dir===saque;
      g.pj(q,x,y+8,25,gana?'ganar':descanso>0?'perder':q.dx||q.dy||q.entrada?'correr':'idle',t);
      for(let j=0;j<4;j++)g.r(x-4+j,y-21+j,9-2*j,1,c);
      g.r(x-3,y-20,7,1,q.color);
      const marca=L(x-q.dir*12,7,313);
      g.r(marca-5,y-21,11,10,tinta);g.r(marca-5,y-12,11,1,c);
      g.texto(String(q.i+1),marca,y-16,q.color,8,9);
      // La misma prueba que usa chutar. El pie se ilumina sólo si un
      // toque ahora sería un pase o tiro, nunca al entrar a robar.
      if(!descanso&&!q.cpu&&(q.carga||cerca(q))){
        g.r(x-9,y+10,19,4,tinta);
        g.r(x-8,y+11,17,2,q.carga?'#a46735':oro);
        if(q.carga)g.r(x-8,y+11,Math.min(17,Math.ceil(17*q.carga/cargaPara(q))),2,oro);
        const punta=x+q.dir*10;
        for(let j=0;j<3;j++)g.r(punta+q.dir*j,y+9+j,1,5-j*2,oro);
      }
      if(q.cd&&!q.entrada&&!q.carga&&!cerca(q))g.r(x-8,y+11,Math.ceil(17*q.cd/.84),2,'#242344');
    }
    const x=b.x,y=b.y,c=b.ultimo?camisetas[b.ultimo.lado]:oro;
    if(!A.reducido&&Math.hypot(b.vx,b.vy)>120){
      for(let i=1;i<4;i++)g.disco(x-i*b.vx*.022,y-i*b.vy*.022,5-i,c+'98');
    }
    g.r(x-5,y+5,11,2,'#111b3580');
    g.disco(x,y,6,tinta);g.disco(x,y,5,blanco);g.disco(x,y,2,'#21214b');
    for(let j=0;j<3;j++){
      const a=t?b.giro+j*2.094:j*2.094;
      g.r(x+4*Math.cos(a)-1,y+4*Math.sin(a)-1,2,2,'#262857');
    }
    if(descanso>0){
      const x=saque===1?65:255;
      g.r(x-30,3,60,15,tinta);g.texto(en?'GOAL!':'¡GOL!',x,11,oro,13,56);
    }
  };
}
const reglas=en?'Bump the ball. Tap to pass, hold to shoot. Tap without it to steal. Most goals in 60 s wins.':
  'Empuja el balón. Toca para pasar, mantén para tirar. Sin balón, toca para robar. Gana quien marque más en 60 s.';
const boton=en?'Pass / Shoot / Steal':'Pasa / Tira / Roba';
R.juego('futbol',en?'Bamboo football':'Balón de bambú',reglas.replace(en?'to pass':'para pasar',en?'to push ahead':'para adelantarlo'),boton,'bosque',60,partido,'duelo');
R.juego('dupla',en?'Lantern Cup':'Copa de faroles',reglas,boton,'noche',60,partido,'equipos');
})(K.games.FZ_ARCADE);
