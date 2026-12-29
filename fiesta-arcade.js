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
  const A={id,n,p,ficha,azar,rango,dado,t:0,sonar,fin:false,
    ai:()=>({}),paso:()=>{},pintar:()=>{},
    chispas(x,y,c,k=9) {
      for(let j=0;j<k&&confeti.length<74;j++){
        const a=circulo*j/k;
        confeti.push({x,y,c,dx:Math.cos(a)*(24+j*4),dy:Math.sin(a)*(32+j*3)-19,t:.38});
      }
    },
    // Cada impacto se registra una vez en el paso fijo. Los fotogramas pueden
    // omitirse o repetirse sin sortear nada ni cambiar la trayectoria siguiente.
    efecto(x,y,c,tipo='luz',radio=17){
      if(A.reducido||ecos.length>=16)return;
      ecos.push({x,y,c,tipo,radio,inicio:A.t});
    },
    sumar(q,v,x=q.x,y=q.y,fx=x,fy=y){
      if(!v)return;
      q.puntos+=v;
      A.jugada?.(q,v,fx,fy);
      q.ultimoCambio=v;
      q.destello=.38;
      if(rotulos.length<18)rotulos.push({x:limitar(x,16,W-16),y:limitar(y,26,H-9),s:(v>0?'+':'')+v,c:v>0?oro:coral,t:.68});
      A.chispas(x,y,v>0?q.color:coral);
      sonar(v>0?650+q.i*72:178);
    }
  };
  crear(A);
  function avanzar(dt,entradas,demostracion=false) {
    if(A.fin)return;
    A.t+=dt;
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
      const {x=0,y=0,a=false}=q.tecla;
      q.dx=limitar(x,-1,1);q.dy=limitar(y,-1,1);
      if(Math.abs(q.dx)>.1)q.mirar=Math.sign(q.dx);
      q.pulso=a&&!q.pulsado;q.pulsado=!!a;
      q.cd=Math.max(0,q.cd-dt);
      q.destello=Math.max(0,(q.destello||0)-dt);
    }
    A.paso(dt);
    for(let i=ecos.length-1;i>=0;i--)if(A.t-ecos[i].inicio>=.38)ecos.splice(i,1);
    for(let i=confeti.length-1;i>=0;i--){
      const k=confeti[i];k.t-=dt;k.x+=k.dx*dt;k.y+=k.dy*dt;k.dy+=175*dt;
      if(k.t<=0)confeti.splice(i,1);
    }
    for(let i=rotulos.length-1;i>=0;i--){
      const k=rotulos[i];k.t-=dt;k.y-=18*dt;
      if(k.t<=0)rotulos.splice(i,1);
    }
    if(A.t+1e-7>=ficha.segs)A.fin=true;
  }
  A.avanzar=avanzar;
  A.dibujar=(g)=>{
    if(!A.reducido)for(let i=0;i<22;i++){
      const a=A.t*(.67+i%4*.24)+i;
      const x=i*71%W+Math.sin(a)*14,y=i*57%H+Math.cos(a)*7;
      g.r(x,y,i%4?1:2,1,i%3?'#ffe8ae8a':'#a1fef480');
    }
    A.pintar(g);
    if(!A.reducido)for(const e of ecos){
      const u=(A.t-e.inicio)/.38,d=e.radio*(1-(1-u)**2),a=1-u;
      const {tipo,x,y,c}=e;
      if(tipo==='onda'||tipo==='agua'){
        for(let i=0;i<34;i++){
          const b=circulo*i/34;
          g.r(x+Math.cos(b)*d,y+Math.sin(b)*d*(tipo==='agua'?.45:1),2,1,a>.5?blanco:c);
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
    if(!A.reducido)for(const k of confeti)g.r(k.x,k.y,2,2,k.c);
    for(const k of rotulos)g.texto(k.s,k.x,k.y,k.c,10);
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
// Pincel en píxeles lógicos. Se dibuja el fondo una vez por partida.
function pincel(c) {
  c.imageSmoothingEnabled=false;c.textAlign='center';c.textBaseline='middle';
  function r(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function linea(x,y,u,v,color,k=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,k,k,color);
  }
  function disco(x,y,t,color){
    for(let i=-Math.floor(t);i<=t;i++){
      const a=Math.floor(Math.sqrt(t*t-i*i));
      r(x-a,y+i,2*a+1,1,color);
    }
  }
  function aro(x,y,t,color,k=1){
    const n=Math.ceil(7*t);
    for(let i=0;i<n;i++)r(x+t*Math.cos(i*circulo/n),y+t*Math.sin(i*circulo/n),k,k,color);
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
  function pj(q,x=q.x,y=q.y,h=18,pose='idle',t=0) {
    x=Math.round(x);y=Math.round(y);
    r(x-7,y+1,15,2,tinta);r(x-6,y+1,13,1,q.color);
    if(G.FZ_PIXEL?.pintar){
      c.save();G.FZ_PIXEL.pintar(c,q.pj,x,y,h,pose,t,q.mirar);c.restore();
    }else{
      const k=h/18,u=(a,b,w,l,col)=>r(x+a*k,y+b*k,w*k,l*k,col);
      const orojo=pose==='perder'?tinta:q.color;
      u(-6,-14,12,13,tinta);u(-7,-13,14,7,tinta);u(-6,-13,12,6,orojo);
      u(-5,-16,3,4,orojo);u(2,-16,3,4,orojo);u(-4,-13,7,1,blanco);
      u(-4,-11,9,4,'#ffd4a9');u(-2,-11,1,2,tinta);u(3,-11,1,2,tinta);
      u(-5,-6,10,3,orojo);u(-2,-5,3,2,oro);u(-4,-2,3,2,q.borde);u(1,-2,3,2,q.borde);
    }
    r(x-3,y-h-4,7,2,q.color);r(x-1,y-h-2,3,1,q.color);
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
    const n=Math.ceil(radio*4),m=Math.round(n*limitar(proporcion,0,1));
    for(let i=0;i<m;i++){
      const a=circulo*i/n;
      r(x+Math.sin(a)*radio,y-Math.cos(a)*radio,2,2,col);
    }
  }
  return {c,r,linea,disco,aro,texto,gema,bola,pj,luz,flecha,arco};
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
G.FZ_ARCADE={lista,juego,simular,resultado,pincel,fondo,W,H,colores,oro,blanco,tinta,coral,aqua,limitar,dist,circulo};
})(K.games=K.games||{});
