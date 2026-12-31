// Fiesta · Un salón de bolsillo para el tablero pixelado. Cada partida tiene
// una simulación propia, pasos fijos y un único lienzo visible.
(function(G) {
'use strict';
const lista=[], retos=Object.create(null);
function juego(id,n,d,boton,clima,segs,crear,modo='todos',min=modo==='equipos'?4:2) {
  const max=modo==='duelo'?2:4;
  const ficha={id,n,nombre:n,d,desc:d,boton,clima,segs,modo,min,max};
  lista.push(ficha);
  retos[id]={ficha,crear};
}
const W=320,H=188;
const colores=['#ff6781','#5abfff','#ffd452','#49f2bd'];
const marcos=['#9a1947','#2c4ac7','#b75d17','#077060'];
const oro='#ffd864', blanco='#fff8de', tinta='#19122e', coral='#ff6275', aqua='#55ffe0';
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const circulo=Math.PI*2;
const comunes=['punto','perfecto','mal'],notas=[1,1.122,1.26,1.498,1.682,2];
// En estos el tanteo se quita o se conserva: doblarlo al final no tendría sentido.
const sinDoble=new Set(['palas','parejas','cuatro','murales','bomba','coronas','pulso']);
function simular(id,jugadores,semilla=777,sonar=()=>{}) {
  const {ficha,crear}=retos[id];
  const n=jugadores.length;
  if(n<ficha.min||n>ficha.max)throw Error('Número de plazas incorrecto para '+id);
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
  const rango=(a,b)=>a+(b-a)*azar(), dado=n=>Math.floor(n*azar());
  const p=jugadores.map((j,i)=>({
    i,pj:j.c?.pj || j.pj || 'neko',color:colores[i],borde:marcos[i],nombre:j.name||'J'+(i+1),
    cpu:j.kind==='cpu',nivel:limitar(j.lvl??1,0,2),puntos:0,x:0,y:0,dx:0,dy:0,cd:0,
    tecla:{},mente:{},pulso:false,pulsado:false,proximo:0,mirar:1
  }));
  const confeti=[],rotulos=[],ecos=[];
  const porCalles=()=>p[0].suelo!=null;
  const porColumnas=()=>!!p[0].bloques;
  // Un tanteo por persona, encima de su propia calle. Los positivos
  // seguidos se acumulan. Una penalización empieza siempre otro rótulo.
  function flotar(q,v,x,y,color,k){
    let a=q.rotulo;
    const junto=a&&a.t>0&&Math.sign(a.v)===Math.sign(v)&&(A.agrupa||a.t>.44);
    if(!junto){
      if(!a||a.t<=0){a=q.rotulo={};rotulos.push(a);}
      a.v=0;
    }
    const izq=porColumnas()?q.i*W/n:0,alto=porCalles()?H/n:H,arr=porCalles()?q.i*alto:0;
    a.v+=v;a.s=(a.v>0?'+':'')+a.v;a.t=.74;a.c=color;a.k=k;
    a.x=limitar(x,izq+17,izq+(porColumnas()?W/n:W)-17);
    a.y=limitar(y,arr+14,arr+alto-9);a.tope=arr+10;
  }
  let temblor=0,quieto=0;
  const A={id,n,p,ficha,azar,rango,dado,t:0,sonar,fin:false,
    ai:()=>({}),paso:()=>{},pintar:()=>{},
    chispas(x,y,c,k=9) {
      for(let j=0;j<k&&confeti.length<74;j++){
        const a=circulo*j/k+j*.7,v=1+j%3*.45;
        confeti.push({x,y,c,dx:Math.cos(a)*34*v,dy:Math.sin(a)*36*v-24,t:.34+j%4*.07});
      }
    },
    // Voz de un efecto. Las compus suenan más bajo para que cada quien
    // reconozca en la sala lo que hizo su propio personaje.
    son(k,q,tono=1,vol=1){sonar(k,(q&&q.cpu?.35:1)*vol,tono);},
    // Sacudida del dibujo (nunca de la física) y congelado breve de la
    // simulación en los golpes grandes. Es igual para las cuatro plazas.
    tiembla(k){if(!A.reducido)temblor=Math.max(temblor,k);},
    pausa(s){quieto=Math.max(quieto,s);},
    // Cada impacto se registra una vez en el paso fijo. Los fotogramas pueden
    // omitirse o repetirse sin sortear nada ni cambiar la trayectoria siguiente.
    efecto(x,y,c,tipo='luz',radio=17){
      if(A.reducido||ecos.length>=16)return;
      ecos.push({x,y,c,tipo,radio,inicio:A.t});
    },
    sumar(q,v,x=q.x,y=q.y,fx=x,fy=y){
      if(!v)return;
      const base=v;
      if(v>0&&(A.doble||A.dorada))v*=2;
      q.puntos+=v;
      // El nombre del lance depende del acierto, no de si valía doble.
      A.veces=v/base;A.jugada?.(q,v,fx,fy);A.veces=1;
      q.ultimoCambio=base;
      q.destello=.38;
      q.racha=v>0?(q.racha||0)+1:0;
      const gordo=base>=3;
      flotar(q,v,x,A.agrupa?y-24:y,v>0?gordo?blanco:oro:coral,gordo?13:10);
      A.chispas(x,y,v>0?q.color:coral,gordo?14:8);
      if(gordo)A.chispas(x,y,oro,8);
      const voz=R.voces?.[id]||comunes,k=voz[v<0?2:gordo?1:0];
      // La moneda sube de nota con la racha: se oye que vas bien.
      const nota=notas[Math.min(notas.length-1,q.racha-1)]||1;
      A.son(k,q,k==='punto'?nota:1);
      if(v>0&&k!=='punto'&&k!=='perfecto')A.son('punto',q,nota,.45);
    },
    // Cinco aciertos seguidos dan dos puntos más.
    bono(q,x,y){
      const k=q.racha;
      if(k<5||k%5)return;
      A.sumar(q,2,x,y-13);q.racha=k;
      const r=q.rotulo;
      if(r){r.s='¡Racha! '+r.s;r.k=11;r.c=aqua;r.t=.95;const iz=porColumnas()?q.i*W/n:0;
        r.x=limitar(x,iz+37,iz+(porColumnas()?W/n:W)-37);
        if(!porCalles())r.y=Math.max(r.y,56);}
      A.son('racha',q);A.chispas(x,y,aqua,14);
    }
  };
  crear(A);
  function avanzar(dt,entradas,demostracion=false) {
    if(A.fin)return;
    if(quieto>0){
      // El reloj también espera. Un toque dado aquí se cumple al soltar.
      quieto-=dt;temblor=Math.max(0,temblor-dt*14);
      for(const q of p)if(!q.cpu){
        const e=entradas[q.i];
        if(!e?.a)q.pulsado=false;
        else if(!q.pulsado)q.guardado=true;
        // Memorizar un giro corto durante un impacto sin prolongar el
        // movimiento ni repetir órdenes cuando sólo se mantiene pulsado.
        if(e?.x||e?.y){q.pendX=e.x;q.pendY=e.y;}
      }
      return;
    }
    A.t+=dt;temblor=Math.max(0,temblor-dt*14);
    for(const q of p){
      if(q.cpu||demostracion){
        // Solo ve el estado de ahora. Una intención a la vez con la
        // misma velocidad y los mismos tiempos de recuperación que el niño.
        if(q.proximo<=A.t){
          // Cada contrincante puede dudar de forma independiente. No
          // adelantar la decisión ni dar puntos a un rival por su nivel.
          q.proximo=A.t+rango(.135,.23)*(1.25-.24*q.nivel);
          q.mente=A.ai(q)||{};
          if(!demostracion && azar()<[.18,.095,.04][q.nivel]){
            q.mente={};q.proximo+=.14;
          }
        }
        q.tecla=q.mente;
      } else q.tecla=entradas[q.i]||{};
      const {x=0,y=0}=q.tecla,a=q.tecla.a||q.guardado&&!q.cpu;
      q.guardado=false;
      const pendiente=!x&&!y&&!demostracion;
      q.dx=limitar(pendiente?q.pendX||0:x,-1,1);q.dy=limitar(pendiente?q.pendY||0:y,-1,1);
      q.pendX=q.pendY=0;
      if(Math.abs(q.dx)>.1)q.mirar=Math.sign(q.dx);
      q.pulso=a&&!q.pulsado;q.pulsado=!!a;
      q.cd=Math.max(0,q.cd-dt);
      q.destello=Math.max(0,(q.destello||0)-dt);
    }
    // Recta final: seis segundos en los que todavía se puede remontar.
    if(!A.doble&&ficha.segs-A.t<=6&&!sinDoble.has(id)){A.doble=true;A.son('campana',null,1.3,.8);}
    A.paso(dt);
    for(let i=ecos.length-1;i>=0;i--)if(A.t-ecos[i].inicio>=.38)ecos.splice(i,1);
    for(let i=confeti.length-1;i>=0;i--){
      const k=confeti[i];k.t-=dt;k.x+=k.dx*dt;k.y+=k.dy*dt;k.dy+=190*dt;
      if(k.t<=0)confeti.splice(i,1);
    }
    for(let i=rotulos.length-1;i>=0;i--){
      const k=rotulos[i];k.t-=dt;
      k.y=Math.max(k.tope,k.y-(k.t>.5?42:10)*dt);
      if(k.t<=0)rotulos.splice(i,1);
    }
    if(A.t+1e-7>=ficha.segs)A.fin=true;
  }
  A.avanzar=avanzar;
  A.dibujar=(g)=>{
    const mueve=temblor>.2;
    g.quieto=A.reducido;
    if(mueve){g.c.save();g.c.translate(Math.round(Math.sin(A.t*71)*temblor),Math.round(Math.cos(A.t*57)*temblor));}
    if(!A.reducido)for(let i=0;i<12;i++){
      const a=A.t*(.67+i%4*.24)+i;
      const x=i*71%W+Math.sin(a)*14,y=i*57%H+Math.cos(a)*7;
      g.r(x,y,i%4?1:2,1,i%3?'#ffe8ae8a':'#a1fef480');
    }
    A.pintar(g);
    if(!A.reducido)for(const e of ecos){
      const u=(A.t-e.inicio)/.38,d=e.radio*(1-(1-u)**2),a=1-u;
      const {tipo,x,y,c}=e;
      if(tipo==='onda'||tipo==='agua'){
        if(tipo==='onda'){g.aro(x,y,d,a>.5?blanco:c);if(d>9)g.aro(x,y,d-5,c);}
        else for(let i=0;i<22;i++){
          const b=circulo*i/22;
          g.r(x+Math.cos(b)*d,y+Math.sin(b)*d*.45,3,1,a>.5?blanco:c);
        }
      }else if(tipo==='hojas'){
        for(let i=0;i<7;i++){
          const b=circulo*i/7;
          g.r(x+Math.cos(b)*d,y+Math.sin(b)*d-8*Math.sin(u*Math.PI),i%2?2:3,1+i%2,i%2?c:oro);
        }
      }else{
        for(let i=0;i<8;i++){
          const b=circulo*i/8+(tipo==='corte'?.38:0),k=i%2?.66:1;
          const l=Math.cos(b)*k,h=Math.sin(b)*k;
          g.linea(x+l*(d-e.radio*a*.47),y+h*(d-e.radio*a*.47),x+l*d,y+h*d,i%2?blanco:c);
        }
        if(u<.32)g.luz(x,y,blanco,5);
      }
    }
    // Cada chispa nace blanca, toma el color del jugador y se apaga pequeña.
    if(!A.reducido)for(const k of confeti){const m=k.t>.26?3:k.t>.12?2:1;g.r(k.x,k.y,m,m,k.t>.33?blanco:k.c);}
    for(const k of rotulos){
      const tam=k.t>.63&&!A.reducido?k.k+3:k.k,ancho=Math.min(36,Math.ceil(tam*.33*k.s.length)+3);
      g.r(k.x-ancho,k.y-tam*.5-2,2*ancho,tam+4,'#160e30dd');
      g.r(k.x-ancho+2,k.y+tam*.5+1,2*ancho-4,1,k.c);
      g.texto(k.s,k.x,k.y,k.c,tam,ancho*2-4);
    }
    if(mueve)g.c.restore();
    if(A.doble&&!A.fin){
      const c=A.reducido||Math.sin(A.t*12)>0?oro:'#ff9a3d';
      g.r(0,0,W,2,c);g.r(0,H-2,W,2,c);g.r(0,0,2,H,c);g.r(W-2,0,2,H,c);
    }
  };
  return A;
}
function resultado(A,indices) {
  const puntos=A.p.map(q=>q.puntos);
  const orden=A.p.slice().sort((a,b)=>b.puntos-a.puntos||a.i-b.i);
  const ganadores=orden.filter(q=>q.puntos===orden[0].puntos).map(q=>indices[q.i]);
  return {orden:orden.map(q=>indices[q.i]),ganadores,puntos,empate:ganadores.length>(A.ficha.modo==='equipos'?2:1),cancelado:false};
}
const paletas={
  cosmos:['#100d31','#402166','#b54db0','#673990','#2b1a58','#170e39'],
  jade:['#144367','#458b99','#ffcb7c','#327078','#184459','#112f43'],
  puerto:['#363179','#d57094','#ffd7a3','#7e4690','#453868','#201e49'],
  alba:['#614492','#f37a83','#ffe691','#b85472','#692e60','#341d47'],
  noche:['#0c153f','#234d8d','#54cfcb','#2b519f','#233371','#0e1e46'],
  nieve:['#245884','#8fcbd1','#fff2c2','#7387ac','#364c83','#18345f'],
  bosque:['#15565e','#5eac81','#f8df87','#247967','#1b544f','#173a44']
};
// Tramos de un aro y de un disco, calculados una sola vez por radio: el dibujo
// de cada cuadro solo recorre rectángulos ya unidos.
const aros=new Map(),discos=new Map();
function tramosAro(t){
  let v=aros.get(t);
  if(v)return v;
  const filas=new Map(),n=Math.ceil(7*t);
  for(let i=0;i<n;i++){
    const a=circulo*i/n,x=Math.round(t*Math.cos(a)),y=Math.round(t*Math.sin(a));
    if(!filas.has(y))filas.set(y,new Set());
    filas.get(y).add(x);
  }
  v=[];
  const abiertos=new Map();
  for(const y of [...filas.keys()].sort((a,b)=>a-b)){
    const xs=[...filas.get(y)].sort((a,b)=>a-b);
    for(let i=0;i<xs.length;){
      let j=i;while(xs[j+1]===xs[j]+1)j++;
      const x=xs[i],w=j-i+1,k=x+','+w,ant=abiertos.get(k);
      if(ant!==undefined&&v[ant+1]+v[ant+3]===y)v[ant+3]++;
      else{abiertos.set(k,v.length);v.push(x,y,w,1);}
      i=j+1;
    }
  }
  aros.set(t,v);return v;
}
function tramosDisco(t){
  let v=discos.get(t);
  if(v)return v;
  v=[];
  const m=Math.floor(t),ancho=i=>Math.floor(Math.sqrt(Math.max(0,t*t-i*i)));
  for(let i=-m;i<=m;){
    const a=ancho(i);let j=i;
    while(j<m&&ancho(j+1)===a)j++;
    v.push(-a,i,2*a+1,j-i+1);i=j+1;
  }
  discos.set(t,v);return v;
}
// Pincel en píxeles lógicos. Se dibuja el fondo una vez por partida. Con z=2
// el lienzo tiene el doble de puntos: los personajes salen enteros, a su tamaño
// real de 48 puntos, y el movimiento avanza de medio en medio píxel.
function pincel(c,z=1) {
  c.imageSmoothingEnabled=false;c.textAlign='center';c.textBaseline='middle';
  function r(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(Math.round(x*z)/z,Math.round(y*z)/z,Math.round(w*z)/z,Math.round(h*z)/z);
  }
  function linea(x,y,u,v,color,k=1){
    // Une los puntos de una misma fila o columna en un solo rectángulo.
    const dx=u-x,dy=v-y,h=Math.abs(dx)>=Math.abs(dy),n=Math.max(1,Math.ceil(h?Math.abs(dx):Math.abs(dy)));
    const s=(h?dx:dy)/n,m=(h?dy:dx)/n;
    let desde=0,fila=0;
    for(let i=1;i<=n+1;i++){
      const f=i>n?NaN:Math.round(m*i);
      if(f===fila)continue;
      const a=(h?x:y)+Math.min(s*desde,s*(i-1)),l=Math.abs(s)*(i-1-desde)+k,b=(h?y:x)+fila;
      if(h)r(a,b,l,k,color);else r(b,a,k,l,color);
      desde=i;fila=f;
    }
  }
  function disco(x,y,t,color){
    if(t<0)return;
    const v=tramosDisco(Math.round(t*4)/4);
    for(let i=0;i<v.length;i+=4)r(x+v[i],y+v[i+1],v[i+2],v[i+3],color);
  }
  function aro(x,y,t,color,k=1){
    if(t<=0)return;
    const v=tramosAro(Math.round(t*2)/2);
    for(let i=0;i<v.length;i+=4)r(x+v[i],y+v[i+1],v[i+2]+k-1,v[i+3]+k-1,color);
  }
  function texto(s,x,y,col=blanco,t=9,max=305){
    c.font='900 '+t+'px system-ui,sans-serif';c.lineJoin='round';c.lineWidth=2.6;
    c.strokeStyle=tinta;c.fillStyle=col;
    c.strokeText(s,Math.round(x),Math.round(y),max);c.fillText(s,Math.round(x),Math.round(y),max);
  }
  function gema(x,y,col=oro,t=5){
    for(let i=-t;i<=t;i++){
      const a=t-Math.abs(i);r(x-a-1,y+i,3+a*2,1,tinta);r(x-a,y+i,1+a*2,1,i>1?'#ab4e59':col);
    }
    r(x-1,y-2,2,2,blanco);
  }
  function bola(x,y,t,col){
    disco(x,y,t+1,tinta);disco(x,y,t,col);r(x-t*.48,y-t*.48,Math.max(1,t*.54),Math.max(1,t*.4),blanco);
  }
  function pj(q,x=q.x,y=q.y,h=18,pose='idle',t=0,farol) {
    x=Math.round(x*z)/z;y=Math.round(y*z)/z;
    const s=Math.max(7,Math.round(h*.34));
    if(q.suelo==null){r(x-s,y+1,2*s+1,2,tinta);r(x-s+1,y+1,2*s-1,1,q.color);}
    if(q.racha>=5&&!pj.quieto){
      // Cinco seguidos: llamas de racha hasta el primer fallo.
      for(let i=0;i<6;i++){
        const u=(t*2.6+i*.37)%1,m=u<.5?3:2;
        r(x-s-1+i*(2*s/5)+Math.sin(t*9+i)*1.5,y-2-u*h*.75,m,m+1,u<.35?blanco:u<.65?oro:'#ff7a3d');
      }
    }
    // Al sumar da un brinco. Al perder, tiembla. Es dibujo, no física.
    if(!pj.quieto&&q.destello>0&&q.suelo==null){
      if(q.ultimoCambio>0)y-=Math.round(Math.sin(Math.min(1,(.38-q.destello)/.3)*Math.PI)*h*.18);
      else x+=Math.round(Math.sin(q.destello*70)*2);
    }
    if(G.FZ_PIXEL?.pintar){
      if(!farol||!G.FZ_PIXEL.luz3?.pozo(c,q,x,y,t,farol,pj.quieto)){
        c.save();G.FZ_PIXEL.pintar(c,q.pj,x,y,h,pose,t,q.mirar);c.restore();
      }
    }else{
      const k=h/18,u=(a,b,w,l,col)=>r(x+a*k,y+b*k,w*k,l*k,col);
      const orojo=pose==='perder'?tinta:q.color;
      u(-6,-14,12,13,tinta);u(-7,-13,14,7,tinta);u(-6,-13,12,6,orojo);
      u(-5,-16,3,4,orojo);u(2,-16,3,4,orojo);u(-4,-13,7,1,blanco);
      u(-4,-11,9,4,'#ffd4a9');u(-2,-11,1,2,tinta);u(3,-11,1,2,tinta);
      u(-5,-6,10,3,orojo);u(-2,-5,3,2,oro);u(-4,-2,3,2,q.borde);u(1,-2,3,2,q.borde);
    }
    if(q.suelo==null){r(x-4,y-h-5,9,4,tinta);r(x-3,y-h-4,7,2,q.color);r(x-1,y-h-2,3,1,q.color);}
  }
  function luz(x,y,col=blanco,t=3){
    r(x-t,y,t*2+1,1,col);r(x,y-t,1,2*t+1,col);
    if(t>=3)r(x-1,y-1,3,3,blanco);
  }
  function flecha(x,y,dx,dy,col=blanco){
    for(let i=0;i<5;i++){
      r(x+(2-i)*dx+i*dy,y+(2-i)*dy+i*dx,2,2,col);
      r(x+(2-i)*dx-i*dy,y+(2-i)*dy-i*dx,2,2,col);
    }
  }
  function arco(x,y,radio,proporcion,col){
    const n=Math.ceil(radio*3.2),m=Math.round(n*limitar(proporcion,0,1));
    for(let i=0;i<m;i++){
      const a=circulo*i/n;
      r(x+Math.sin(a)*radio,y-Math.cos(a)*radio,2,2,col);
    }
  }
  return {c,r,linea,disco,aro,texto,gema,bola,pj,luz,flecha,arco,get quieto(){return pj.quieto;},set quieto(v){pj.quieto=v;}};
}
function fondo(g,clima){
  const {r,disco,linea}=g, [alto,medio,bajo,f1,f2,f3]=paletas[clima];
  const grad=g.c.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,alto);grad.addColorStop(.45,medio);grad.addColorStop(1,bajo);r(0,0,W,H,grad);
  for(let i=0;i<77;i++){
    const x=i*53%W,y=i*i*39%147;r(x,y,1,1,'#ffecd586');
    if(i%12===0){r(x-2,y,5,1,blanco);r(x,y-2,1,5,blanco);}
  }
  const noche=clima==='cosmos'||clima==='noche';
  disco(237,45,35,'#fffcb322');disco(237,45,27,'#ffffc83a');disco(237,45,22,noche?'#afeefd':'#fff2ae');
  if(clima==='cosmos'){
    for(let i=0;i<39;i++)r(235-Math.abs(i-20)*.45,26+i,Math.max(1,Math.sin(i/39*Math.PI)*19),1,i%4?'#7a94ed':'#5f7ac6');
    for(let i=0;i<77;i++)r(i+199,55-i*.25+Math.sin(i/77*Math.PI)*4,2,3,oro);
    for(let i=0;i<8;i++){
      const x=20+i*42;
      for(let j=0;j<5;j++)r(x+j*6,H-10-i%3*3+j,10+j*7,2,'#ffc8ab33');
    }
    return;
  }
  for(let i=0;i<12;i++){
    const x=(i*87)%336,y=18+(13*i)%60;
    r(x,y,37,2,'#fff9d854');r(x+8,y-3,14,3,'#fff9d844');r(x+21,y+3,25,1,'#fff9d86b');
  }
  for(const [i,col] of [f1,f2,f3].entries())for(let x=0;x<W;x++){
    const h=76+i*33+Math.sin(x*.053+i)*11+Math.sin(x*.021+i)*19+Math.sin(x*.28);
    r(x,h,1,H,col);r(x,h,1,i?2:4,'#bcdce957');
  }
  if(clima==='noche'||clima==='puerto')for(let i=0;i<31;i++){
    const x=i*11,y=55+i*i%53;
    r(x,y,10,64,f2);r(x+2,y-3,4,3,f2);
    for(let j=0;j<9;j++)r(x+2+j%2*4,y+3+j*4,2,2,(j+i)%3?oro:'#53ced8');
  }
  for(let j=0;j<2;j++) {
    const x=j?282:35,y=j?79:67;
    r(x-9,y,19,64,f3);r(x,y-27,1,28,oro);
    for(let i=0;i<4;i++){
      const d=i*3+10;
      r(x-d+3,y+i*12,2*d-6,13,f3);
      for(let k=0;k<5;k++)r(x-d+k,y+i*12-k,2*(d-k)+1,1,f2);
      linea(x-d-2,y+i*12-2,x,y+i*12-5,oro);
      linea(x,y+i*12-5,x+d+2,y+i*12-2,oro);
      for(const z of [-5,0,5])r(x+z,y+3+i*12,2,4,'#ff9d6b');
    }
  }
  for(let i=0;i<69;i++)r(i*43%W,150+(i*37)%38,3+i%22,1,i%2?'#fcce9377':'#aaddff66');
  r(0,0,W,H,'#160e2a44');
}
// Capa guardada para lo que casi no cambia (baldosas, tierra de la mina). Una
// por clave en toda la sesión; quien la pide después la recibe en blanco.
const capas=new Map();
function capa(clave,A,w=W,h=H){
  if(typeof document==='undefined')return null;
  let v=capas.get(clave);
  if(!v){
    const cv=document.createElement('canvas'),c=cv.getContext?.('2d');
    if(!c)return null;
    capas.set(clave,v={cv,g:null,de:null});
  }
  if(v.de!==A){v.de=A;v.cv.width=w;v.cv.height=h;v.g=pincel(v.cv.getContext('2d'));v.nueva=true;}
  return v;
}
// Sello: una pieza fija (barril, farol, tejado) se pinta una vez y luego se
// estampa entera. Las claves son pocas y conocidas, nunca valores continuos.
const sellos=new Map();
function sello(g,clave,x,y,w,h,pinta){
  if(typeof document==='undefined'||!g.c.drawImage){pinta(g,x,y);return;}
  const a=w>>1,b=h>>1;
  let cv=sellos.get(clave);
  if(!cv){
    cv=document.createElement('canvas');cv.width=w;cv.height=h;
    pinta(pincel(cv.getContext('2d')),a,b);sellos.set(clave,cv);
  }
  g.c.drawImage(cv,Math.round(x*2)/2-a,Math.round(y*2)/2-b);
}
const R=G.FZ_ARCADE={capa,sello,lista,juego,simular,resultado,pincel,fondo,W,H,colores,oro,blanco,tinta,coral,aqua,limitar,dist,circulo};
})(K.games=K.games||{});
