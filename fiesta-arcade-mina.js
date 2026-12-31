// Las minas de Tsuki. Campo simétrico en los dos ejes, movimiento por
// túneles, faroles de ámbar y un guardián de barro que sigue el ruido.
(function(R){
'use strict';
const {juego,tinta,oro,blanco,coral}=R;
const N=19,H=11,L=16,X=i=>16+(i%N)*L,Y=i=>14+Math.floor(i/N)*L;
function vecinos(i){
  const v=[];
  if(i%N)v.push(i-1);if(i%N<N-1)v.push(i+1);
  if(i>=N)v.push(i-N);if(i<N*(H-1))v.push(i+N);
  return v;
}
const pasos=Array.from({length:N*H},(_,i)=>vecinos(i));
const espejo=i=>i+N-1-2*(i%N);
// En Vetas las dos parejas comparten el eje vertical. Cada una mira
// hacia el centro. A igual distancia explorar en el mismo orden local.
const reflejados=pasos.map((_,i)=>pasos[espejo(i)].map(espejo));
function mina(A){
  const {p,n,id,dado}=A,duo=id==='veta',celdas=new Uint8Array(N*H).fill(1),sacos=[],joyas=new Set();
  const luna=id==='pozo',ambar=id==='ambar';
  const galeria=luna?{
    capas:['#457aaa','#395888','#333e66'],franja:['#5d9bb9','#4b74a8','#484f8b'],
    filo:'#97e9e6',lateral:'#35517f',sombra:'#20254c',cielo:'#171d42',bajo:'#252951'
  }:ambar?{
    capas:['#b87031','#a14b31','#672d42'],franja:['#df8e36','#c25624','#873643'],
    filo:'#ffd875',lateral:'#793336',sombra:'#4d2330',cielo:'#281431',bajo:'#361b37'
  }:{
    capas:['#916280','#754866','#5b345e'],franja:['#a2778e','#975473','#854764'],
    filo:'#ffc08b',lateral:'#613755',sombra:'#422044',cielo:'#201733',bajo:'#2d1f41'
  };
  const coloresEquipo=['#ff9684','#79f5d7'];
  const bases=n===2?[0,N*H-1]:[0,N*(H-1),N-1,N*H-1];
  // Con tres mineros no dejar sistemáticamente la esquina libre entre
  // los mismos rivales. La semilla decide qué salida queda sin usar.
  if(n===3)bases.splice(dado(4),1);
  // La gravedad da un acceso diferente a la cara inferior de los sacos.
  // Sortear arriba y abajo conserva los equipos y rota esa ventaja.
  if(dado(2))for(let i=0;i<bases.length;i++)bases[i]=N*(H-1)-Math.floor(bases[i]/N)*N+bases[i]%N;
  function colocar(q,i){q.pos=i;q.meta=i;q.t=0;q.x=X(i);q.y=Y(i);}
  function hueco(i){celdas[i]=0;}
  const duro=i=>celdas[i]===2;
  for(let y=0;y<H;y++){
    for(let x=0;x<N;x++){
      const i=y*N+x,a=Math.min(x,N-1-x),b=Math.min(y,H-1-y);
      if(!b||a===9||b===5||!a&&b<=2)hueco(i);
      else if((a===4||a===7)&&b===2||a===1&&b===4)celdas[i]=2;
      else if(a===2&&b===1||a===6&&b===3)sacos.push({i,y:Y(i),alerta:0});
      else if(a===3&&b===3||a===5&&b===1||a===8&&b===4||a===0&&b===3)joyas.add(i);
    }
  }
  const guardias=[{},{}];
  guardias.forEach((q,i)=>colocar(q,5*N+6+i*6));
  p.forEach((q,i)=>{colocar(q,bases[i]);q.escudo=2;});
  // Una sola cola acotada a 209 celdas sirve a las cuatro vagonetas y
  // a los dos guardianes. Buscar no anida consultas ni reserva por nodo.
  const vistos=new Uint8Array(N*H),cola=new Uint8Array(N*H),primero=new Uint8Array(N*H);
  function buscar(i,objetivo,camino,orden=pasos){
    vistos.fill(0);vistos[i]=1;cola[0]=i;
    let fin=1;
    for(let j=0;j<fin;j++){
      const u=cola[j];
      if(u!==i&&objetivo(u))return primero[u];
      for(const v of orden[u])if(!vistos[v]&&camino(v)){
        vistos[v]=1;primero[v]=u===i?v:primero[u];cola[fin++]=v;
      }
    }
    return i;
  }
  function mover(q,dt,v,dir){
    if(q.meta===q.pos){
      const destino=dir();
      if(destino===undefined||destino===q.pos)return;
      q.meta=destino;q.t=0;
    }
    q.t=Math.min(1,q.t+dt*v);
    q.x=X(q.pos)+(X(q.meta)-X(q.pos))*q.t;
    q.y=Y(q.pos)+(Y(q.meta)-Y(q.pos))*q.t;
    if(q.t===1)q.pos=q.meta;
  }
  const bloqueado=i=>duro(i)||sacos.some(b=>b.i===i&&!b.abierto);
  const peligro=i=>guardias.some(j=>!j.cd&&Math.abs(X(i)-j.x)+Math.abs(Y(i)-j.y)<20);
  A.ai=q=>{
    const a=q.meta,objetivos=new Set(),riesgo=q.escudo<=0&&!(q.magia>.6);
    if(farol.vivo)objetivos.add(farol.i);
    if(q.magia>1)for(const j of guardias)if(!j.cd)objetivos.add(j.pos);
    for(const s of sacos){
      if(s.abierto)objetivos.add(s.i);
      else if(!s.alerta&&!s.caida)objetivos.add(s.i+N);
    }
    const orden=duo&&q.i>=2?reflejados:pasos;
    const v=buscar(a,i=>objetivos.has(i)||joyas.has(i),i=>!bloqueado(i)&&(!riesgo||!peligro(i)),orden);
    const u=(v===a||riesgo&&peligro(a))?orden[a].find(i=>!bloqueado(i)&&!peligro(i)):v;
    return u==null?{}:{x:Math.sign(X(u)-X(a)),y:Math.sign(Y(u)-Y(a))};
  };
  function puntos(q,v){
    A.sumar(q,v);
    A.efecto(q.x,q.y,v===4?oro:'#b2ffff',v===4?'luz':'onda',v===4?25:14);
    if(duo){
      const socio=p[q.i^1];
      socio.puntos=q.puntos;socio.relevo=A.t;socio.origenX=q.x;socio.origenY=q.y;
      socio.valor=v;
      A.efecto(socio.x,socio.y,coloresEquipo[q.i>>1],'onda',15);
    }
  }
  // Farol mágico: con él los oni huyen de ti y atraparlos vale tres.
  const farol={i:5*N+9,t:9,vivo:false};
  A.farol=farol;
  function contacto(j,q){
    if(j.magia>0&&!j.cd){
      puntos(j,3);q.cd=4;
      if(luna)j.pico=A.t;
      A.son('perfecto',j);A.tiembla(3);A.chispas(q.x,q.y,'#8fd0ff',16);
    }else if(!q.cd)golpe(j);
  }
  function golpe(q){
    if(q.escudo>0||q.cd||q.magia>0)return;
    A.chispas(q.x,q.y,'#ff8458');A.efecto(q.x,q.y,'#ff5362','corte',20);A.son('golpe',q);A.tiembla(3.5);q.racha=0;
    q.cd=.86;q.escudo=2.35;
  }
  const cerca=(q,x,y)=>Math.abs(q.x-x)<10&&Math.abs(q.y-y)<10;
  function cobrar(x,y,v){
    const cercaDe=p.filter(q=>!q.cd&&cerca(q,x,y));
    if(!cercaDe.length)return false;
    // Un empate físico en el mismo paso da el mismo crédito a ambos.
    const equipos=new Set();
    for(const q of cercaDe){
      if(duo&&equipos.has(q.i>>1))continue;
      equipos.add(q.i>>1);puntos(q,v);
    }
    return true;
  }
  let recarga=7;
  const brote=new Float32Array(N*H).fill(-1);
  // Convertir el próximo destino en una sola orden, incluso si en la
  // cruceta se pulsan dos direcciones a la vez.
  function destino(q){
    const horizontal=Math.abs(q.dx)>Math.abs(q.dy);
    for(let i=0;i<2;i++){
      const d=(horizontal===(i===0))?(Math.abs(q.dx)>.3?Math.sign(q.dx):0):
        (Math.abs(q.dy)>.3?Math.sign(q.dy)*N:0);
      const u=q.meta+d;
      if(d&&pasos[q.meta].includes(u)&&!bloqueado(u))return u;
    }
  }
  function renueva(){
    const opciones=[];
    const pareja=duo?espejo:i=>celdas.length-1-i;
    for(let i=0;i<celdas.length;i++){
      if(celdas[i]!==1||bloqueado(i)||joyas.has(i))continue;
      const par=pareja(i);
      // En equipos, misma profundidad en ambas mitades aun cuando
      // la gravedad haya abierto un camino distinto en otra fila.
      if(i<par&&celdas[par]===1&&!bloqueado(par)&&!joyas.has(par))opciones.push(i);
    }
    const brotar=i=>{
      joyas.add(i);brote[i]=A.t;
      A.efecto(X(i),Y(i),'#8eefff','onda',15);
    };
    let nuevas=0;
    while(opciones.length&&nuevas<4){
      const i=opciones.splice(dado(opciones.length),1)[0];
      brotar(i);brotar(pareja(i));nuevas+=2;
    }
    if(nuevas<4&&(duo||!celdas.includes(1))){
      // Si ya no queda una pareja bajo tierra, colocar ambos cristales
      // en túneles abiertos en espejo sin aparecer sobre un jugador.
      const libre=i=>!celdas[i]&&!joyas.has(i)&&!sacos.some(s=>s.i===i)&&
        !p.some(q=>cerca(q,X(i),Y(i)));
      for(let i=0;i<celdas.length;i++)if(i<espejo(i)&&libre(i)&&libre(espejo(i)))opciones.push(i);
      while(opciones.length&&nuevas<4){
        const i=opciones.splice(dado(opciones.length),1)[0];
        brotar(i);brotar(espejo(i));nuevas+=2;
      }
    }else if(nuevas<4){
      for(let i=0;i<celdas.length;i++)if(celdas[i]===1&&!bloqueado(i)&&!joyas.has(i))opciones.push(i);
      for(;nuevas<4&&opciones.length;nuevas++)brotar(opciones.splice(dado(opciones.length),1)[0]);
    }
  }
  A.paso=dt=>{
    for(const q of p){
      q.escudo=Math.max(0,q.escudo-dt);q.magia=Math.max(0,(q.magia||0)-dt);
      if(q.cd)continue;
      q.atento=sacos.some(s=>s.alerta&&!s.abierto&&Math.abs(q.x-X(s.i))<10&&q.y>s.y&&q.y-s.y<37);
      // Una pulsación entre dos casillas se recuerda hasta llegar al
      // cruce, pero nunca inicia un segundo desplazamiento por sí sola.
      const d=destino(q);
      // Una contraorden cancela el giro pendiente, incluso si se suelta
      // antes de alcanzar la próxima celda.
      if(d===q.pos&&q.meta!==q.pos)q.giro=undefined;
      if(q.meta!==q.pos&&d!==undefined&&d!==q.pos&&
         Math.abs(d-q.meta)!==Math.abs(q.meta-q.pos))q.giro=d;
      mover(q,dt,q.magia>0?6.7:5.4,()=>{
        const siguiente=d??q.giro;q.giro=undefined;
        if(siguiente!==undefined&&!bloqueado(siguiente))return siguiente;
      });
      if(celdas[q.pos]===1){if(luna)q.pico=A.t;hueco(q.pos);A.chispas(q.x,q.y,'#d78951',3);A.son('cava',q,.9+q.pos%5*.05,.4);}
    }
    for(const i of joyas)if(!celdas[i]&&cobrar(X(i),Y(i),1))joyas.delete(i);
    if(!farol.vivo){
      if((farol.t-=dt)<=0){farol.vivo=true;A.son('viento');A.efecto(X(farol.i),Y(farol.i),oro,'onda',22);}
    }else{
      // Si llegan juntos, los dos se lo llevan.
      let tomado=false;
      for(const q of p)if(!q.cd&&cerca(q,X(farol.i),Y(farol.i))){
        q.magia=5.5;tomado=true;A.son('premio',q);A.efecto(q.x,q.y,oro,'luz',28);A.chispas(q.x,q.y,oro,16);
      }
      if(tomado){farol.vivo=false;farol.t=11;}
    }
    // Patrulla gemela cuando no hay rastro. Un único sorteo por paso
    // sin destino y todos los contactos después de decidir las dos rutas.
    let patrulla;
    for(const q of guardias){
      if(q.cd){q.cd=Math.max(0,q.cd-dt);continue;}
      mover(q,dt,2.1+A.t*.023,()=>{
        const op=i=>!celdas[i]&&!bloqueado(i);
        const orden=duo&&q===guardias[1]?reflejados:pasos;
        const i=buscar(q.pos,v=>p.some(j=>j.pos===v&&j.escudo<=0&&!(j.magia>0)),op,orden);
        if(i!==q.pos)return i;
        const libres=orden[q.pos].filter(op);
        if(!duo)return libres[dado(libres.length)];
        if(patrulla===undefined)patrulla=A.azar();
        return libres[Math.floor(patrulla*libres.length)];
      });
      if(!duo)for(const j of p)if(cerca(j,q.x,q.y))contacto(j,q);
    }
    if(duo)for(const q of guardias)if(!q.cd)for(const j of p)if(cerca(j,q.x,q.y))contacto(j,q);
    for(let j=sacos.length-1;j>=0;j--){
      const s=sacos[j],x=X(s.i);
      if(s.abierto){if(cobrar(x,s.y,4))sacos.splice(j,1);continue;}
      if(!s.caida){
        if(celdas[s.i+N])continue;
        s.alerta+=dt;
        if(s.alerta<.68)continue;
        hueco(s.i);s.caida=true;s.v=18;
      }
      s.v+=dt*320;s.y+=dt*s.v;
      if(s.y>=Y(s.i+N)){
        s.i+=N;
        if(s.i>=N*(H-1)||celdas[s.i+N]||bloqueado(s.i+N)){
          s.y=Y(s.i);s.abierto=true;A.chispas(x,s.y,oro);A.efecto(x,s.y,oro,'onda',20);A.tiembla(2.5);A.son('saco');
        }
      }
      for(const q of guardias)if(cerca(q,x,s.y))q.cd=3;
      for(const q of p)if(cerca(q,x,s.y))golpe(q);
    }
    // Con menos de cuatro tesoros a la vista, la veta siguiente se adelanta.
    if(recarga>1&&joyas.size+sacos.length<4)recarga=1;
    if((recarga-=dt)<=0){
      recarga+=7;renueva();
    }
  };
  // Soles con agujero cuadrado. Cada hilera deja el fondo visible en el
  // centro incluso durante la rotación, sin limpiar píxeles del escenario.
  function moneda(g,x,y,t){
    const {r}=g;
    const c=A.reducido?1:Math.cos(t*4),w=Math.round(2+Math.abs(c)*5),o=c<0?-1:1;
    R.sello(g,'sol'+w*o,x,y,24,24,(g,x,y)=>{
    const {r,disco}=g;
    disco(x,y,10,'#ffa81225');disco(x,y,8,'#ffc63646');
    for(let b=-7;b<=7;b++){
      const a=Math.round(w*Math.sqrt(1-b*b/55));
      const hueco=Math.abs(b)<2?Math.round(w*.31):0;
      for(const d of [-1,1]){
        const u=d>0?x+hueco:x-a-1;
        r(u,y+b,a+1-hueco,1,'#ad4718');
        r(u+(d<0?1:0),y+b,a-hueco,1,b<0?'#ffdf40':'#ffab1e');
      }
      if(Math.abs(b)>1)r(x-o*a,y+b,1,1,b<=3?'#fffec4':'#ffdc38');
    }
    if(w>=5){
      r(x-3,y-3,6,1,'#ad4a19');r(x-3,y+2,6,1,'#fffac1');
      for(const d of [-1,1]){r(x+4*d,y-1,1,3,'#c4640d');r(x-1,y+4*d,2,1,'#d58813');}
    }
    });
    if(!A.reducido&&Math.sin(t*7)>.25){r(x+3,y-9,1,5,blanco);r(x+1,y-7,5,1,blanco);}
  }
  function cristal(g,x,y){R.sello(g,'cristal',x,y,20,20,(g,x,y)=>{
    const {r,linea}=g;
    for(let i=-5;i<=6;i++){
      const ancho=i<-2?8+i:i<0?6:6-i;
      r(x-ancho-1,y+i,ancho*2+3,1,'#152538');
      r(x-ancho,y+i,ancho*2+1,1,i<-1?'#aaffee':'#0db9ce');
      r(x,y+i,ancho+1,1,i<-1?'#51ebfa':'#177fbb');
    }
    linea(x-5,y-1,x+4,y-1,'#57ffff');
    linea(x+2,y-4,x,y+4,'#6efaff');r(x-4,y-4,3,3,blanco);
  });}
  function saco(g,x,y){R.sello(g,'saco',x,y,22,22,(g,x,y)=>{
    const {r,disco,linea}=g;
    disco(x,y+1,7,'#38182c');disco(x,y+1,6,'#b54d29');
    disco(x-1,y,5,'#ffb44d');r(x-5,y-8,10,3,'#672638');
    r(x-4,y-8,8,2,'#ffe298');r(x-2,y-8,1,2,'#ac4b31');r(x+1,y-8,1,2,'#ac4b31');
    r(x-4,y-6,8,2,'#ef3d43');linea(x+2,y-5,x+6,y-2,'#ff5e55',2);
    r(x-6,y+4,12,2,'#d56c2b');r(x-4,y-2,1,3,'#ffeca0');
    disco(x+1,y,3,'#713429');disco(x+1,y,2,'#fff196');r(x,y-1,2,2,'#ac4a16');
  });}
  function oni(g,x,y,t,miedo=false){
    const pie=A.reducido?0:Math.round(Math.sin(10*t));
    R.sello(g,(miedo?'miedo':'oni')+pie,x,y,24,24,(g,x,y)=>{
    const {disco,r,linea}=g;
    for(const d of [-1,1]){r(x+4*d-2,y+3+d*pie,5,4,'#70224b');r(x+4*d-2,y+4+d*pie,4,2,'#ff8066');}
    disco(x,y,7,'#29102b');disco(x,y-1,6,miedo?'#3a55c9':'#cf264c');
    r(x-5,y-5,11,4,miedo?'#6fa4ff':'#ff5041');r(x-7,y-3,2,3,'#ff8466');r(x+6,y-3,2,3,'#ff8466');
    r(x-5,y-2,11,5,'#461839');r(x-2,y+3,5,1,'#ff8066');
    for(const d of [-1,1]){
      r(x+3*d-1,y-1,3,3,'#fffbe3');r(x+2*d,y,1,2,'#301335');
      linea(x+d,y-2,x+5*d,y-4,'#4d1532');
      linea(x+4*d,y-5,x+5*d,y-9,oro,2);r(x+3*d,y+3,1,2,blanco);
    }
    });
  }
  // La demostración a tamaño grande es independiente de la simulación
  // y reinicia su recorrido con el carrete cada siete segundos.
  A.leccion=g=>{
    const {r,c,texto,pj,linea}=g,t=A.reducido?4.9:A.t;
    r(0,0,320,188,'#17122d');
    for(let j=0;j<24;j++){
      const x=j*37%324;
      r(x,0,3,8+j%6*3,'#37264f');r(x+1,4+j%6*3,1,6,'#734165');
    }
    const paso=t<1.95?0:t<3.7?1:t<5.8?2:3;
    texto(['Cava bajo el saco','¡Apártate!','Atrapa la moneda','Esquiva a los oni'][paso],160,24,blanco,16);
    const grande=(fn,x,y)=>{c.save();c.translate(Math.round(x),Math.round(y));c.scale(2,2);fn(g,0,0,t);c.restore();};
    for(let i=0;i<2;i++){
      const x=17+280*i;r(x-2,40,6,83,'#77364a');r(x-2,40,2,83,'#e08152');
      r(x-7,46,16,23,'#812941');r(x-6,49,14,16,'#ff7144');r(x-3,50,6,14,'#ffe078');
    }
    r(29,114,262,5,'#8e4443');r(29,114,262,2,'#f29a54');
    for(let i=0;i<23;i++)r(31+i*11,117,5,5,'#532f45');
    const x=t<1.95?62+t*48:t<2.75?156-(t-1.95)*84:t<4?89:t<5.45?89+Math.min(1,(t-4)*.91)*67:156-(t-5.45)*66;
    if(paso===1){
      r(140,73,33,41,'#b01b4899');r(140,112,33,3,'#ff5157');
      for(let j=0;j<4;j++)linea(142+8*j,112,145+8*j,108,'#ffd478',2);
    }
    const q=p[0];pj(q,x,103,37,'idle',t);r(x-18,99,36,11,q.borde);r(x-18,99,36,5,q.color);
    for(const d of [-1,1])g.disco(x+d*10,111,4,oro);
    if(t<1.95){r(143,75,27,38,'#b2583a');r(143,75,27,5,'#ffc076');}
    if(t<3.7)grande(saco,156+(paso===1?Math.sin(t*33)*2:0),56+42*Math.max(0,(t-3.1)/.6)**2);
    else if(t<5)grande(moneda,156,91);
    else texto('+4',156,72,oro,20);
    if(paso===1){linea(143,91,115,91,oro,3);linea(115,91,122,84,oro,3);linea(115,91,122,98,oro,3);}
    if(paso===3)grande(oni,244-(t-5.8)*55,96);
    r(5,130,310,55,'#302049');r(5,130,310,1,'#92576b');
    grande(cristal,44,148);grande(moneda,155,148);grande(oni,266,149);
    texto('Cristal +1',44,174,'#8efff1',11);texto('Moneda +4',155,174,oro,11);texto('Te aturde',266,174,'#ff9a88',11);
  };
  A.pintar=g=>{
    const {r,disco,aro,linea,texto}=g;
    // La tierra vive en una capa guardada: solo se repinta la celda que cambió
    // y sus cuatro vecinas. En pantalla es una única copia por cuadro.
    const tierra=R.capa('mina',A);
    if(tierra){
      if(tierra.nueva){tierra.nueva=false;visto.fill(9);tierra.g.r(0,0,320,188,'#180f2b');}
      terreno(tierra.g);
      g.c.drawImage(tierra.cv,0,0);
    }else{visto.fill(9);r(0,0,320,188,'#180f2b');terreno(g);}
    vivo(g);
  };
  const visto=new Uint8Array(N*H).fill(9),sucio=new Uint8Array(N*H);
  function terreno(g){
    const {r,disco,linea}=g;
    let hay=false;
    for(let i=0;i<celdas.length;i++)if(visto[i]!==celdas[i]){
      visto[i]=celdas[i];sucio[i]=1;hay=true;
      for(const v of pasos[i])sucio[v]=1;
    }
    if(!hay)return;
    // Vetas, estratos y vigas de cedro. El dibujo de cada celda depende
    // de sus vecinos, de modo que sólo aparece ribete al abrir un túnel.
    for(let i=0;i<celdas.length;i++){
      if(!sucio[i])continue;
      sucio[i]=0;
      const x=X(i)-8,y=Y(i)-8,tono=i*31%7,estrato=Math.floor(i/N/4);
      if(celdas[i]===1){
        const suelo=galeria.capas[estrato],veta=galeria.franja[estrato];
        r(x,y,L,L,suelo);
        for(let a=0;a<3;a++){
          const px=(a*5+tono*7)%11,py=a*5+tono%3;
          r(x+px,y+py,4,2,veta);r(x+px+1,y+py+2,3,1,'#321a332e');
        }
        if(!celdas[i-N]){r(x,y,L,2,galeria.filo);r(x+2,y+2,9,1,veta);}
        if(!celdas[i+N]){r(x,y+13,L,3,galeria.sombra);r(x+3,y+12,6,1,galeria.lateral);}
        if(!celdas[i-1])r(x,y,1,L,galeria.filo);
        if(!celdas[i+1])r(x+14,y,2,L,galeria.lateral);
        if(ambar&&i%3===0){
          r(x+2+tono,y+6,2,3,'#ffbb5f8c');r(x+3+tono,y+7,3,1,'#ffd269a1');
        }
        if(luna&&i%4===0){
          linea(x+2,y+10,x+10,y+3,'#8feaef72');
          r(x+5,y+6,3,2,'#b5ffff62');
        }
      }else if(duro(i)){
        r(x,y,L,L,'#33264d');r(x+1,y+1,14,13,'#645688');r(x+2,y+1,11,3,'#b3add1');
        r(x+3,y+4,9,7,'#8f84ac');linea(x+2,y+9,x+10,y+2,'#c0b7d6');r(x+11,y+11,3,2,'#493762');
      }else{
        r(x,y,L,L,galeria.cielo);r(x,y+9,L,7,galeria.bajo);
        if(i%N&&i%N!==N-1&&!celdas[i-1]&&!celdas[i+1]){
          // Tablones y raíles sólo en galerías horizontales reales.
          r(x+4,y+10,3,6,galeria.lateral);r(x+12,y+10,3,6,galeria.lateral);
          r(x,y+11,16,1,'#a5869280');r(x,y+15,16,1,'#ad767d9c');
        }

        if(!celdas[i-1]&&!celdas[i+1]&&i%5===2){
          r(x+3,y,3,L,'#562c41');r(x,y,13,3,'#6c3844');
          linea(x+5,y+5,x+9,y+1,'#723845',2);
        }
        if(!celdas[i-N]&&celdas[i+N])r(x,y+14,L,1,galeria.lateral);
        if(i%7===2&&celdas[i+N]||i%9===3&&i<N){
          const col=luna?'#86deff':ambar?'#ffc34e':coloresEquipo[i%N<9?0:1];
          disco(x+8,y+7,7,col+'1e');disco(x+8,y+6,5,col+'35');
          r(x+8,y,1,4,'#915571');r(x+5,y+3,7,7,tinta);r(x+6,y+4,5,5,col);r(x+7,y+4,2,4,blanco);
        }
      }
    }
  }
  function vivo(g){
    const {r,disco,aro,linea,texto}=g;
    // Anticipación del pico y de la próxima recarga. No se revelan las
    // ubicaciones de cristales futuros antes de que se genere la nueva veta.
    for(const q of p)if(q.meta!==q.pos&&celdas[q.meta]===1&&q.t>.15){
      const x=X(q.meta),y=Y(q.meta);
      linea(x-2,y-6,x+2,y-1,galeria.sombra);
      if(q.t>.43)linea(x+2,y-1,x-3,y+6,galeria.sombra);
      if(q.t>.74)linea(x-1,y+2,x+6,y+4,galeria.sombra);
    }
    for(const i of joyas){
      const x=X(i),y=Y(i);cristal(g,x,y);
      if(A.t-brote[i]<.72)g.luz(x-4,y-4,blanco,4);
      if(ambar&&brote[i]>0&&A.t-brote[i]<2.1){
        const d=A.reducido?7:8-Math.min(2,(A.t-brote[i])*3);
        for(const s of [-1,1]){
          r(x+s*d,y-5,1,11,oro);r(x+s*d,y-6,-s*3,1,blanco);r(x+s*d,y+6,-s*3,1,blanco);
        }
      }
      if(!A.reducido&&Math.sin(A.t*4+i)>.8)r(x+4,y-5,2,2,blanco);
    }
    for(const s of sacos){
      const x=X(s.i)+(s.alerta&&!s.caida&&!A.reducido?Math.sign(Math.sin(A.t*34)):0),y=s.y;
      if(s.abierto)moneda(g,x,y,A.t+s.i);
      else{
        if(s.alerta&&!s.caida){
          for(let j=s.i+N;j<celdas.length&&!celdas[j];j+=N){
            r(x-6,Y(j)-7,13,15,'#ff35386a');
            g.flecha(x-1,Y(j)-1,0,1,'#ffb65a');
          }
          g.arco(x,y,9,1-s.alerta/.68,'#ffbd58');
          texto('!',x,y-12,'#fff07b',14);
        }else if(s.caida){
          for(let k=1;k<=3;k++)r(x+4*(k-2),y-10-k*3,1,5,'#ffd768bc');
        }
        saco(g,x,y);
      }
    }
    if(farol.vivo){
      const x=X(farol.i),y=Y(farol.i)+(A.reducido?0:Math.sin(A.t*5));
      disco(x,y,14+(A.reducido?0:Math.sin(A.t*6)*2),'#ffd24f38');
      R.sello(g,'farolmina',x,y,24,28,(g,x,y)=>{
        const {r,disco}=g;
        r(x-4,y-11,9,3,tinta);disco(x,y,9,tinta);disco(x,y,8,'#ffb52e');disco(x,y,6,oro);disco(x-2,y-2,3,blanco);
        r(x-7,y-3,15,1,'#c9641c');r(x-7,y+3,15,1,'#c9641c');r(x-3,y-10,7,2,'#c93a3a');r(x-3,y+8,7,3,'#c93a3a');
      });
      if(!A.reducido)for(let k=0;k<4;k++)g.luz(x+Math.cos(A.t*3+k*1.57)*13,y+Math.sin(A.t*3+k*1.57)*13,blanco,2);
    }
    const asustados=p.some(q=>q.magia>0);
    for(const q of guardias){
      if(q.cd){
        if(q.cd<1.2){
          g.arco(q.x,q.y,7,1-q.cd/1.2,'#ff8070');
          r(q.x-4,q.y-1,3,2,coral);r(q.x+2,q.y-1,3,2,coral);
        }
        continue;
      }
      if(luna&&p.some(j=>!j.escudo&&Math.hypot(q.x-j.x,q.y-j.y)<34)){
        disco(q.x,q.y,10,'#ff486545');texto('!',q.x,Math.max(7,q.y-12),coral,10);
        // El farol rojo delata el giro en la próxima bifurcación.
        if(q.meta!==q.pos){
          const x=X(q.meta),y=Y(q.meta);
          g.flecha(x,y,Math.sign(x-q.x),Math.sign(y-q.y),coral);
        }
      }
      oni(g,q.x+(asustados&&!A.reducido?Math.sign(Math.sin(A.t*40)):0),q.y+(A.reducido?0:Math.sin(A.t*8)),A.t,asustados);
      if(asustados)texto('+3',q.x,q.y-13,'#a9d6ff',9);
    }
    // El farol central ilumina la galería y viaja con quien lo recoge.
    const guia=luna&&p.find(j=>j.magia>0);
    const fuente=luna&&(guia?{x:guia.x+10,y:guia.y-15}:{x:X(farol.i),y:Y(farol.i)-10});
    if(fuente&&K.games.FZ_PIXEL?.luz3?.actores&&(guia||farol.vivo)){
      const x=guia?fuente.x:X(farol.i),y=guia?fuente.y:Y(farol.i);
      for(let k=4;k>0;k--)disco(x,y,8+7*k,'#ffc65310');
      if(guia){
        r(x-3,y-6,7,11,tinta);r(x-4,y-4,9,7,tinta);
        r(x-3,y-3,7,5,'#ff8945');r(x-2,y-3,5,5,oro);
        r(x-1,y-2,3,3,blanco);r(x,y+4,1,4,coral);
      }
    }
    for(const q of p){
      const {x,y,color,borde}=q;
      if(q.escudo>0)g.arco(x,y,10,Math.min(1,q.escudo/2),q.cd?coral:'#ffe399');
      if(duo){
        const equipo=q.i>>1;
        r(x-7,y+8,15,2,coloresEquipo[equipo]);
        if(A.t-q.relevo<.54){
          const u=(A.t-q.relevo)/.54;
          g.luz(x+7,y-5,coloresEquipo[equipo],4);
          if(!A.reducido){
            // El brillo se desplaza hacia el compañero, no es otra moneda.
            for(let k=0;k<4;k++){
              const v=Math.max(0,u-.055*k);
              const a=q.origenX+(x-q.origenX)*v,b=q.origenY+(y-q.origenY)*v;
              g.luz(a,b,k?coloresEquipo[equipo]:blanco,k?1:q.valor===4?4:2);
            }
          }
        }
      }
      if(q.magia>0){
        disco(x,y-6,17,q.magia<1.4&&Math.sin(A.t*20)>0?'#ffffff30':'#ffd24f55');
        g.arco(x,y-6,17,q.magia/5.5,oro);
      }
      if(q.giro!=null&&!q.cd){
        const dx=Math.sign(X(q.giro)-X(q.meta)),dy=Math.sign(Y(q.giro)-Y(q.meta));
        g.flecha(X(q.meta)+dx*6,Y(q.meta)+dy*6,dx,dy,blanco);
      }
      g.pj(q,x,y+3,24,q.cd?'perder':q.destello>0?'ganar':'idle',A.t,fuente);
      r(x-8,y+1,17,6,tinta);r(x-7,y+1,15,4,borde);r(x-7,y+1,15,2,color);
      for(const a of [-4,4]){disco(x+a,y+6,2,tinta);r(x+a-1,y+5,2,2,oro);}
      r(x-1,y+3,3,2,oro);r(x-6,y+3,2,1,blanco);r(x+5,y+3,2,1,blanco);
      if(q.meta!==q.pos&&!q.cd){
        const dx=Math.sign(X(q.meta)-x),dy=Math.sign(Y(q.meta)-y);
        if(celdas[q.meta]===1){
          const a=x+dx*9,b=y+dy*9;
          linea(a-dy*3,b+dx*3,a+dy*3,b-dx*3,blanco);
          linea(a-dx*4,b-dy*4,a,b,oro,2);
        }
        if(!A.reducido)r(x-10*dx,y+3-10*dy,2,2,galeria.filo);
      }
      if(q.cd){
        const t=A.reducido?0:A.t*7;
        for(const d of [-1,1])g.luz(x+d*6*Math.cos(t),y-8+d*2*Math.sin(t),oro,2);
      }
    }
    if(ambar){
      // Una barra ámbar en el ribete marca los siete segundos entre vetas.
      r(8,2,304,2,'#703349');r(8,2,304*(1-recarga/7),2,oro);
      if(recarga<1)g.luz(8+304*(1-recarga/7),2,blanco,2);
    }else if(duo){
      for(const i of [0,1]){
        r(3+160*i,2,154,2,coloresEquipo[i]);r(3+160*i,184,154,2,coloresEquipo[i]);
      }
    }else{
      for(let i=0;i<2;i++){
        const x=i?316:3;
        for(let j=0;j<3;j++)g.luz(x,32+56*j,'#79cced',2);
      }
    }
  };
  A.veta={sacos,celdas,joyas,guardias};
}
for(const [id,n,modo] of [['pozo','Pozo de luna','duelo'],['veta','Vetas gemelas','equipos'],['ambar','Ámbar bajo tierra','todos']]){
  const pista=id==='veta'?'Comparte los puntos con tu pareja.':id==='pozo'?'La flecha roja anuncia por dónde viene el oni.':'Al llenarse la barra, busca cristales enmarcados en oro.';
  juego(id,n,'Cava bajo el saco y apártate. Moneda +4 y cristal +1. Con el farol dorado puedes atrapar a los oni. '+pista,'Excavar','noche',32,mina,modo);
}
})(K.games.FZ_ARCADE);
