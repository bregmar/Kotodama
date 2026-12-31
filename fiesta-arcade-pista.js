// Pruebas de scroll y puestos de feria. Los calendarios de obstáculos
// comparten la semilla, orden y ritmo para todas las calles de una prueba.
(function(R){
'use strict';
const {juego,W,H,oro,blanco,tinta,coral,aqua,limitar:L,circulo}=R;
const acerca=(v,m,k)=>v+L(m-v,-k,k);
function calle(A) {
  const {p,id,dado,rango}=A,h=H/A.n, base=h-8;
  const alto=id==='cometas',tren=id==='estacion',buceo=id==='perlas',velas=id==='velas',
    pistas=id==='bici',tunel=id==='tunel',saltos=id==='tejas',comida=id==='merienda';
  const patron=Array.from({length:49},(_,i)=>({
    x:184+i*(tren?207:velas?133:alto?103:saltoLargo()),nivel:dado(3),escaso:i%4===3,malo:dado(3)===0
  }));
  // Desplazamiento fijo para evitar que dos vallas queden juntas al final.
  function saltoLargo(){return tunel?101:buceo?117:85;}
  if(saltos)for(let k=1;k<patron.length;k++){
    const b=patron[k];b.x=patron[k-1].x+(b.escaso?139:81);
  }
  if(comida){
    // Dos cruces por bandeja de seis bocados. Hay un arroz de descanso
    // entre dos saltos, también al pasar a la siguiente bandeja.
    for(let i=0;i<patron.length;i+=6){
      const a=1+dado(2),b=a+2+dado(4-a);
      for(let k=0;k<6&&i+k<patron.length;k++)patron[i+k].malo=k===a||k===b;
    }
  }
  // A igual presión, cubrir la misma fracción del carril en modo dúo
  // y a cuatro. Dejar sitio para las alas y el casco en los extremos.
  const escala=base/50,via=nivel=>base*(.23+nivel*.3),y=b=>via(b.nivel);
  const margenAro=Math.max(11,h*.2),centroAro=Math.max(4,base*.08);
  const margenPerla=Math.max(10,h*.2);
  const distancia=(q,b)=>b.x-q.x-q.total;
  const frenada=v=>v*v/340;
  const maximo=()=>tren?108:96+A.t*1.1;
  for(const q of p){
    q.x=48;q.suelo=q.i*h;q.alt=buceo?9:alto||pistas?via(1):base;q.y=q.suelo+q.alt;
    q.vy=0;q.vel=0;q.via=1;q.total=0;q.ultimo=0;
  }
  function siguiente(q){return patron.find(b=>b.x>q.total+q.x-4);}
  A.ai=q=>{
    const b=tren?patron[q.ultimo]:siguiente(q);
    if(!b)return {};
    const d=b.x-q.x-q.total;
    if(saltos)return {a:d<rango(23,46)||q.alt<base&&q.doble&&q.vy<0};
    if(tren){
      // Mantiene la misma decisión de frenado que se anuncia en pantalla.
      // Si se queda antes del andén, volver a aproximarse en vez
      // de repetir pulsos de freno hasta agotar el reloj.
      if(q.frenando===b&&q.vel<1&&d>23)q.frenando=null;
      if(q.frenando!==b&&d<frenada(q.vel)+rango(4,20))q.frenando=b;
      return {a:q.frenando===b&&q.vel>1};
    }
    if(velas)return {a:q.vel<75+q.nivel*9};
    if(alto)return {a:y(b)<q.alt+q.vy*.19+rango(-7,7)*escala};
    if(pistas){
      // La CPU ve la barrera con antelación, pero decide una sola vez.
      if(q.pensado!==b){q.pensado=b;q.reaccion=rango(13,44)+q.nivel*4;}
      return {y:d<q.reaccion&&q.via===b.nivel?(q.via===2?-1:1):0};
    }
    if(buceo)return {a:d<79&&q.alt+.17*q.vy<y(b)+rango(-4,4)*escala};
    if(comida)return {a:d<27&&b.malo};
    return {a:d<rango(16,52)&&(!tunel||b.nivel!==0)};
  };
  const premio=(q,v)=>{
    const alt=L(q.alt,10,base);
    A.sumar(q,v,q.x+25,q.suelo+L(alt-12,21,h-14),q.x,q.suelo+alt);q.rebote=v>0?.21:.46;
    A.efecto(q.x,q.suelo+alt,v<0?coral:v>1?oro:q.color,buceo||velas?'agua':v<0?'corte':'luz',v>1?16:12);
    if(v<0)A.tiembla(p.length>2?1.5:2.5);else A.bono(q,q.x+25,q.suelo+L(alt-12,21,h-14));
  };
  A.paso=dt=>{
    for(const q of p){
      q.rebote=(q.rebote||0)-dt;
      const b=patron[q.ultimo];
      if(!b)continue;
      if(velas){
        q.vel=L(q.vel+dt*(q.pulsado?116:-91),0,151);
        if(q.vel>131){q.vel=0;q.cd=.6;premio(q,-1);}
        if(q.cd)q.vel=0;
      }else if(tren){
        if(q.pulso&&q.vel>40)A.son('freno',q,1,.7);
        q.vel=acerca(q.vel,q.pulsado?0:maximo(),dt*(q.pulsado?170:123));
        if(q.vel<1&&q.pulsado){
          const d=b.x-q.total-q.x;
          if(Math.abs(d)<=23){
            premio(q,Math.abs(d)<9?3:1);q.ultimo++;q.cd=.8;
          }
        }
      }else q.vel=maximo();
      q.total+=q.vel*dt;
      if(saltos||tunel||comida){
        // Recordar un toque al aterrizar. Mantener para el salto alto
        // nunca debe disparar el próximo salto sin una segunda pulsación.
        q.salto=q.pulso ? .115 : Math.max(0,(q.salto||0)-dt);
        if(q.salto&&q.alt>=base&&!q.cd){
          q.salto=0;q.vy=-122;q.cd=.52;
          q.doble=saltos&&b.escaso;q.despegue=q.total;A.son(q.doble?'saltazo':'salto',q);
          A.chispas(q.x-4,q.suelo+base,'#f3dfc4',4);
        }
        // El salto alto requiere sostener el botón durante el ascenso.
        if(saltos&&q.vy<0&&q.pulsado)q.vy-=dt*61;
        q.vy+=dt*352;
        q.alt=L(q.alt+dt*q.vy,5,base);
        if(q.alt>=base){
          if(q.vy>70){q.aterriza=A.t;A.son('cae',q,1,.6);A.chispas(q.x,q.suelo+base,'#f3dfc4',4);}
          q.vy=0;
        }
      }else if(alto||buceo){
        const f=buceo?-1:1;
        if(q.pulso)A.son(buceo?'burbuja':'viento',q,1,.45);
        q.vy=acerca(q.vy,(q.pulsado?-62:49)*f*escala,dt*185*escala);
        q.alt=L(q.alt+q.vy*dt,9,base-2);
        if(q.alt>=base-2||q.alt<=9)q.vy=0;
      }else if(pistas){
        // Una inclinación breve da un paso. Mantener recorre los tres
        // carriles, sin perder el primer toque al invertir la palanca.
        const dir=Math.abs(q.dy)>.45?Math.sign(q.dy):0;
        if(dir&&(!q.cd||dir!==q.dir)){
          q.via=L(q.via+dir,0,2);q.cd=.36;A.son('pasa',q,1,.5);
        }
        q.dir=dir;
        q.alt=acerca(q.alt,via(q.via),base*4.4*dt);
      }
      q.y=q.suelo+q.alt;
      q.atento=velas?q.vel>105:tren?Math.abs(distancia(q,b)-frenada(q.vel))<27:
        distancia(q,b)<46&&(pistas?q.via===b.nivel:comida?b.malo:true);
      if(patron[q.ultimo]!==b)continue;
      if(tren){
        if(q.total+q.x>b.x+23){premio(q,-1);q.ultimo++;}
      }else if(q.total+q.x>=b.x){
        const margen=Math.abs(q.alt-y(b));
        let v=1;
        if(alto)v=margen<centroAro?3:margen<margenAro?1:-1;
        if(buceo)v=margen<margenPerla?b.escaso?3:1:0;
        if(saltos||tunel)v=(tunel&&b.nivel===0?q.alt>base-10:q.alt<base-(saltos&&b.escaso?20:9))?2:-1;
        if(comida)v=q.alt>=base-10?b.malo?-2:2:0;
        if(pistas)v=margen>base*.16?(Math.abs(q.alt-via(1))<base*.14?2:1):-1;
        if(velas)v=q.vel>105?3:q.vel>85?2:1;
        if(v)premio(q,v);
        else if(comida&&b.malo){A.efecto(q.x,q.suelo+base,blanco,'hojas',10);q.esquivo=A.t;}
        else if(buceo){q.escapo=A.t;q.fondo=y(b);q.racha=0;}
        q.ultimo++;
      }
    }
  };
  function trenDibujo(g,q,x,y){
    const {r,disco,luz}=g;
    // El morro está alineado con la flecha al detenerse.
    r(x-33,y-8,31,14,tinta);r(x-31,y-7,27,11,blanco);
    for(let k=0;k<5;k++){
      r(x-6+k,y-7+k,2,11-k,blanco);r(x-5+k,y-8+k,1,1,tinta);
    }
    for(let j=0;j<3;j++){
      r(x-29+j*6,y-5,5,4,'#274578');r(x-28+j*6,y-5,2,2,aqua);
    }
    r(x-10,y-6,4,5,'#234270');r(x-8,y-4,4,3,'#234270');
    r(x-32,y+1,30,2,q.color);r(x-31,y+4,27,1,'#887193');
    for(let j=0;j<3;j++)disco(x-26+9*j,y+5,2,tinta);
    r(x-2,y-1,2,2,oro);
    if(q.pulsado){r(x-32,y-5,3,6,coral);luz(x-32,y-2,coral,2);}
    if(q.vel>42&&!A.reducido)r(x-42,y+1,8,1,'#c2f8ffbc');
  }
  function barril(g,x,y,alto){R.sello(g,'barril'+alto,x,y,20,18,(g,x,y)=>{
    const {r}=g;
    r(x-6,y-5,13,11,tinta);r(x-5,y-4,11,9,alto?'#ac5025':'#a22f33');
    for(const d of [-3,0,3])r(x+d,y-3,1,7,alto?'#e5822e':'#fb7851');
    for(const d of [-4,3]){r(x-5,y+d,11,2,'#c2732b');r(x-5,y+d,11,1,oro);r(x-3,y+d,2,1,blanco);}
  });}
  function arroz(g,x,y,malo){R.sello(g,'arroz'+malo,x,y,24,24,(g,x,y)=>{
    const {r,disco,linea}=g;
    if(malo){
      disco(x,y,8,tinta);disco(x,y,7,'#c31f51');r(x-4,y-5,8,2,coral);
      linea(x-4,y-4,x+3,y+3,blanco,2);linea(x-4,y+3,x+3,y-4,blanco,2);
    }else{
      for(let i=0;i<12;i++){
        const a=Math.min(7,2+(i*.65|0));
        r(x-a-1,y-7+i,3+2*a,1,tinta);r(x-a,y-7+i,1+2*a,1,i>8?'#f0bc8b':blanco);
      }
      r(x-7,y+5,15,1,tinta);r(x-3,y,7,5,'#12353e');r(x-2,y+1,1,4,'#28735d');
      r(x-2,y-5,3,1,'#d6ac91');r(x+3,y-2,2,1,'#d6ac91');
    }
  });}
  function cometa(g,q,t){
    const {r,linea}=g,{x,y}=q;
    for(let j=0;j<2;j++){
      const color=j?oro:q.color;
      for(let k=0;k<25;k++){
        const v=(j?-1:1)*(1+k*.13);
        r(x-4-k,y+Math.sin(t*9-k*.33)*v,1,2,color);
      }
    }
    for(let k=-7;k<=7;k++){
      const d=7-Math.abs(k);
      r(x-d-1,y+k,3+d*2,1,tinta);r(x-d,y+k,1+d*2,1,k<0?q.color:q.borde);
      r(x,y+k,1,1,oro);
    }
    linea(x-6,y,x+6,y,oro);
    r(x-2,y-3,2,2,blanco);r(x+2,y-3,2,2,blanco);
  }
  A.pintar=g=>{
    const {r,disco,linea,aro,luz,flecha}=g,t=A.reducido?0:A.t,alto1=p.length>2?22:33;
    // El paisaje corre detrás de cada calle, más lento que el camino. La tira
    // lleva el telón y su reflejo, así empalma consigo misma sin costura.
    let tira=null;
    if(A.telon&&!A.reducido&&typeof document!=='undefined'){
      tira=A.telon.tira;
      if(!tira){
        tira=A.telon.tira=document.createElement('canvas');tira.width=W*2;tira.height=H;
        const c=tira.getContext('2d',{alpha:false});
        c.drawImage(A.telon,0,0);c.translate(W*2,0);c.scale(-1,1);c.drawImage(A.telon,0,0);
      }
    }
    for(const q of p){
      const z=q.suelo,suelo=z+base,u=q.x,v=q.y,b=patron[q.ultimo];
      g.c.save();g.c.beginPath();g.c.rect(0,z,W,h);g.c.clip();
      if(tira){
        const o=Math.floor(q.total*.3*2)/2%(W*2);
        g.c.drawImage(tira,-o,0);
        if(o>W)g.c.drawImage(tira,W*2-o,0);
      }
      r(0,z,W,h,'#10163042');r(0,z,4,h,q.color);r(4,z+h-2,W,2,tinta);
      if(pistas){
        for(let k=0;k<3;k++){
          const a=z+base*(.23+k*.3);
          r(4,a-5,W,11,k===1?'#33274ecd':'#111633bd');
          for(let j=0;j<19;j++)r(j*18-q.total%18,a+5,10,1,k===1?oro:'#dbdbe099');
          if(k===1)for(let j=0;j<4;j++)flecha(j*92-q.total%92,a,1,0,'#fddd755e');
        }
      }else if(!alto){
        if(buceo||velas){
          const top=buceo?z+5:suelo;
          r(0,top,W,h-(top-z),'#116fab5e');
          for(let i=0;i<23;i++)r(i*15-q.total%15,top-2+Math.sin(t*4+i)*1.6,13,2,'#98f9faaf');
          if(buceo)for(let i=0;i<11;i++){
            const a=(q.total*.09+i*7)%base;
            aro((i*31+W-q.total*.13%W)%W,suelo-a,1+i%2,'#aaf3ff96');
          }
        }else{
          r(0,suelo+5,W,3,tinta);
          for(let k=0;k<33;k++){
            const x=k*10-q.total%10;
            r(x,suelo+5,8,1,q.color);
            if(saltos){
              r(x,suelo,9,5,'#332544');r(x,suelo,9,1,'#ad5878');r(x,suelo,2,4,'#ec9a74');
            }
          }
          if(tren){
            r(0,suelo+5,W,1,blanco);
            for(let k=0;k<18;k++)r((k*23+W-q.total*.2%W)%W,z+(k*13+t*7)%h,k%2+1,1,'#fdfbef9e');
          }
        }
      }
      for(let k=q.ultimo;k<patron.length;k++){
        const o=patron[k],x=o.x-q.total,cy=z+y(o);
        if(x>350)break;
        if(alto){
          const d=margenAro;
          for(const i of [-1,1]){
            const desde=i<0?z:cy+d,largo=i<0?cy-d-z:h+z-cy-d;
            if(largo>0){
              r(x-3,desde,7,largo,'#8f2949');r(x-2,desde,2,largo,'#fc6356');
            }
            r(x-6,cy+i*d-2,13,4,tinta);r(x-5,cy+i*d-1,11,2,oro);
          }
          // El oro del centro da tres puntos. El hueco es transitable entero.
          r(x-3,cy-centroAro,7,centroAro*2,'#ffce648c');luz(x,cy,oro,3);
          if(o===b&&x-u<87){
            const col=Math.abs(v-cy)<centroAro?oro:Math.abs(v-cy)<d?aqua:blanco;
            for(let k=13;k<x-u-5;k+=6)r(u+k,cy,3,1,col);
            // Carpas de viento. Los dos nudos señalan la franja dorada.
            for(const s of [-1,1])r(x+5,cy+s*centroAro,3,1,col);
          }
        }else if(pistas){
          r(x-7,cy-5,15,11,tinta);r(x-6,cy-4,13,8,'#d9264c');r(x-5,cy-3,11,2,coral);
          r(x-5,cy-1,11,2,blanco);r(x-7,cy+3,3,2,oro);r(x+5,cy+3,3,2,oro);
          if(o.nivel!==1)g.gema(x,z+via(1),oro,3);
          if(x-u<47&&q.via===o.nivel){
            if(q.via>0)flecha(x-9,cy-base*.3,0,-1,aqua);
            if(q.via<2)flecha(x-9,cy+base*.3,0,1,aqua);
          }
        }else if(tren){
          r(x-23,suelo-15,46,21,'#ffdb6448');r(x-9,suelo-15,18,21,'#ffc33fa8');
          for(const i of [-23,22])r(x+i,suelo-15,2,21,'#faf2b9');
          r(x,suelo-20,2,26,oro);r(x-23,suelo+4,46,2,oro);
          r(x-28,suelo-19,56,5,tinta);r(x-27,suelo-19,54,2,coral);
          r(x-8,suelo-24,17,11,tinta);g.texto('+3',x,suelo-19,oro,8);
        }else if(buceo){
          const d=o.escaso?6:4;
          // Valvas festoneadas y una horquilla que muestra el área real.
          if(o===b){
            const col=Math.abs(v-cy)<margenPerla?aqua:blanco;
            for(const s of [-1,1]){
              r(x-9,cy+s*margenPerla,6,1,col);
              r(x-9,cy+s*margenPerla,1,-s*4,col);
            }
          }
          for(let i=-7;i<=7;i++){
            const largo=(8-Math.abs(i))*.65;
            r(x+i,cy+3,1,largo+1,tinta);r(x+i,cy+3,1,largo,i%3?'#a14f88':'#ef90a2');
          }
          r(x-6,cy+3,13,1,'#ffbee5');
          g.bola(x,cy,d,o.escaso?oro:'#c4f2ff');
          if(o.escaso){aro(x,cy,8,'#ffc76da0');luz(x+4,cy-5,blanco,2);}
        }else if(comida){
          const y=suelo-3;
          r(x-10,suelo+4,21,2,tinta);r(x-9,suelo+4,19,1,oro);
          arroz(g,x,y,o.malo);
          if(x-u>22&&x-u<97)g.texto(o.malo?'Salta':'+2',x,y-15,o.malo?coral:oro,9);
        }
        else if(velas){
          r(x-1,suelo-16,2,20,blanco);
          for(let i=0;i<10;i++)r(x-10+i,suelo-15-i*.21,1,7,oro);
          r(x-4,suelo,9,4,'#cd3d53');r(x-3,suelo,7,1,blanco);
        }else if(tunel&&o.nivel===0){
          r(x-8,z,17,base-15,'#2a173b');r(x-5,z,11,base-21,'#63324c');
          for(let j=z+3;j<suelo-24;j+=9)r(x-4,j,7,2,'#ce6a4b');
          r(x-10,suelo-23,21,8,'#b3254d');r(x-10,suelo-17,21,2,coral);
          flecha(x-1,suelo-20,0,1,blanco);
          if(x-u>13&&x-u<76)g.texto('Pasa',x,suelo-31,aqua,9);
        }else{
          if(saltos&&o.escaso){
            barril(g,x,suelo-15,true);
            if(x-u>14&&x-u<111)g.texto('Mantén',x,suelo-29,oro,9);
          }
          barril(g,x,suelo-4,false);
          if(tunel&&x-u>13&&x-u<76)g.texto('Salta',x,suelo-19,oro,9);
        }
      }
      if(tren){
        trenDibujo(g,q,u,v);
        const fin=u+frenada(q.vel);
        const d=Math.abs((b?.x??Infinity)-q.total-fin);
        const color=d<9?oro:d<=23?aqua:blanco;
        r(fin-1,suelo-12,2,15,color);
        for(let j=0;j<4;j++)r(fin-4+j,suelo-17+j,9-2*j,1,color);
        if(q.cd){
          // El andén pasa, la huella del frenado queda bajo la locomotora.
          const x=patron[q.ultimo-1].x-q.total;
          r(x-23,suelo+3,46,2,aqua);r(x-9,suelo+3,18,2,oro);
          g.texto(q.pulsado?'Suelta':q.ultimoCambio===3?'¡Centro!':'Parada',u+9,z+9,oro,9);
        }else if(q.vel>2&&d<=23)g.texto(q.pulsado?'Mantén':'¡Frena!',u+6,z+9,color,9);
        else if(q.pulsado&&q.vel<=1&&d>23)g.texto('Suelta',u-3,z+9,aqua,9);
        if(q.pulsado&&q.vel>30&&!A.reducido)for(let i=0;i<3;i++)luz(u-18-i*5,v+3-(t*17+i)%5,oro,2);
      }else if(velas){
        const pos=90,hincha=q.vel/131;
        if(!A.reducido&&q.vel>85)for(const lado of [-1,1])for(let j=0;j<6;j++){
          const d=(t*56+j*4)%24;
          r(u+13-d,v-1-lado*d*.22,3,1,q.vel>105?oro:blanco);
        }
        r(u-14,v-1,29,5,q.borde);r(u-15,v-2,31,3,q.color);r(u-12,v-1,25,1,blanco);
        r(u-8,v+4,16,1,tinta);r(u,v-20,1,19,blanco);
        for(let k=0;k<16;k++){
          const curva=hincha*4*Math.sin(k*.2);
          r(u+1,v-19+k,k*.64+curva,1,k%6?blanco:q.color);
          r(u-1-k*.48-curva,v-16+k,k*.46+curva,1,k%5?q.color:oro);
          r(u+1+k*.64+curva,v-19+k,1,1,q.vel>116?coral:oro);
        }
        if(!A.reducido)for(let k=0;k<4;k++)r(u-16-(q.total*.32+5*k)%19,v+k%3,6,1,blanco);
        // La aguja, las tres franjas y el aviso rojo se calculan en la misma
        // escala que la velocidad física. El motor corta al pasar de 131.
        r(pos-2,z+5,155,8,tinta);r(pos,z+6,85,6,'#4688b1');r(pos+85,z+6,20,6,aqua);
        r(pos+105,z+6,26,6,oro);r(pos+131,z+6,20,6,coral);
        r(pos+q.vel-2,z+3,5,13,tinta);r(pos+q.vel-1,z+3,3,12,blanco);
        if(q.cd)r(pos,z+6,151*(1-q.cd/.6),6,aqua);
        g.texto(q.cd?'Repara':q.vel>116?'¡Suelta!':q.vel>105?'+3':q.vel>85?'+2':'+1',268,z+9,q.cd||q.vel>116?coral:oro,9);
      }else if(alto){
        cometa(g,q,t);
        if(b&&distancia(q,b)<61&&Math.abs(q.alt-y(b))>=margenAro){
          const dy=Math.sign(y(b)-q.alt);
          flecha(u+12,L(v+dy*5,z+6,z+h-6),0,dy,blanco);
        }
      }else{
        if((saltos||tunel||comida)&&b&&q.alt===base&&b.x-q.total-u<48){
          if(tunel&&b.nivel===0||comida&&!b.malo)flecha(u+12,v-8,1,0,aqua);
          else{
            flecha(u+11,v-18,0,-1,oro);
            if(saltos&&b.escaso)flecha(u+11,v-24,0,-1,oro);
          }
        }
        if(saltos&&q.alt<base){
          const longitud=L(q.total-q.despegue,0,37);
          r(u-6,suelo,13,2,tinta);
          if(!A.reducido)for(let k=1;k<=3;k++)r(u-longitud*.22*k,v-3+k*2,4,1,q.doble?oro:aqua);
        }
        if(comida&&A.t-q.esquivo<.33)g.texto('¡Bien!',u+31,z+10,aqua,9);
        const agacha=tunel&&b&&b.nivel===0&&distancia(q,b)<22&&q.alt>=base;
        const pies=buceo||pistas?L(v+6,z+14,z+h-5):v+(saltos||agacha?0:3);
        const pose=q.rebote>0&&q.ultimoCambio<0?'perder':buceo?'idle':pistas||q.alt>=base?'correr':'saltar';
        g.pj(q,u,pies,agacha?alto1*.6:pistas?24:alto1+2,pose,t);
        if(pistas){
          const cy=pies-1;
          for(const j of [-1,1]){
            disco(u+6*j,cy,4,tinta);aro(u+6*j,cy,3,blanco);
            const a=A.reducido?0:q.total*.23;
            linea(u+6*j,cy,u+6*j+Math.cos(a)*3,cy+Math.sin(a)*3,oro);
          }
          if(Math.abs(q.alt-via(1))<base*.14)r(u-11,cy+4,23,1,oro);
          linea(u-6,cy,u,cy-4,q.color,2);linea(u,cy-4,u+6,cy,q.color,2);r(u-5,cy,9,1,oro);
        }
        if(buceo){
          if(A.t-q.escapo<.42)flecha(u+14,v,0,Math.sign(q.fondo-q.alt),aqua);
          aro(u,v,9,'#a8f7ff80');
          if(!A.reducido)for(let k=0;k<3;k++)aro(u-6-k*5,v-(t*13+k*5)%14,1+k%2,blanco);
        }
      }
      if(q.rebote>0&&!A.reducido)aro(u,v,10,q.ultimoCambio<0?coral:q.color);
      // Estela de aciertos y siguiente zona de contacto por carril.
      r(5,z+3,19,19,tinta);r(5,z+3,2,19,q.color);
      g.texto('J'+(q.i+1),15,z+10,q.color);
      for(let j=0;j<3;j++)r(9+j*5,z+17,4,2,j<(q.racha||0)?oro:q.borde);
      if(b&&!tren&&!velas&&distancia(q,b)>9&&distancia(q,b)<85){
        const dx=distancia(q,b);
        const c=pistas||comida&&b.malo||tunel&&b.nivel!==0||saltos?coral:oro;
        const marca=alto||buceo?z+y(b):pistas?z+via(b.nivel):suelo;
        const x=u+dx;
        r(x-6,marca+5,13,2,tinta);r(x-5,marca+5,11,1,c);
        if(alto||buceo||pistas)r(u+11,marca,4,1,c);
      }
      g.c.restore();
    }
  };
}
juego('tejas','Azoteas de Kioto','Salta cuando el barril esté cerca. Si hay dos apilados, mantén para saltar más alto.','Salta','alba',21,calle);
juego('tunel','Gruta de ámbar','Salta los barriles. Bajo el techo rojo pasa sin saltar. Suelta entre obstáculos.','Salta','noche',23,calle);
juego('cometas','Ronda de cometas','Mantén para subir y suelta para bajar. Pasa por el hueco. El centro dorado vale tres.','Sube','alba',23,calle);
juego('perlas','Perlas de Ise','Mantén para bucear y suelta para subir. Las perlas doradas valen tres puntos.','Bucea','jade',25,calle);
juego('estacion','Paradas del valle','Frena al entrar la flecha en la estación. Mantén hasta parar y suelta para arrancar. Centro +3.','Frena','nieve',26,calle);
juego('velas','Regata del estrecho','Mantén para acelerar. Suelta antes de entrar en rojo. Cruzar rápido vale hasta tres.','Acelera','puerto',24,calle);
juego('bici','Tres carriles','Sube o baja para esquivar la barrera. Pasa por la gema en el carril central para ganar el doble.','Sube o baja','bosque',21,calle);
juego('merienda','Arroz en ruta','Corre sobre los bocados de arroz. Salta solo las cruces rojas para evitar perder dos puntos.','Salta','bosque',23,calle);

function feria(A){
  const {p,n,id,dado,rango,azar}=A,w=W/n;
  const seta=id==='setas',arco=id==='arco',torre=id==='torre',banco=id==='bancos',
    caida=id==='cesta',eco=id==='eco',faros=id==='faros',martillo=id==='campanas',
    tambor=id==='pulso',ninja=id==='espejos',color=id==='fuegos',guia=id==='sendas';
  const seq=Array.from({length:96},()=>({c:dado(3),b:dado(3),s:azar()<.5?-1:1}));
  if(banco)for(let i=0;i<seq.length;i++)seq[i].b=i%4===3||i%7===5?0:1;
  const centro=q=>w*(q.i+.5);
  for(const q of p){
    q.x=centro(q);q.y=151;q.serie=0;q.s=0;q.pos=0;q.direccion=0;q.ya=false;q.bloques=[];
    q.base=0;q.ancho=44;q.contador=banco?1:0;
  }
  // La primera señal conserva el ritmo de aprendizaje. Repartir el resto
  // en tandas completas evita abrir una última diana imposible de alcanzar.
  // Cada tanda es un poco más corta que la anterior: empieza fácil y termina
  // a toda prisa. La suma se ajusta para que la última acabe con el reloj.
  const inicios=[0],corta=martillo?1.45:seta?1.3:banco?1.2:1.08;
  for(let d=1.75;inicios[inicios.length-1]+d<=A.ficha.segs;d=Math.max(corta,d*.95))inicios.push(inicios[inicios.length-1]+d);
  const tandas=inicios.length-1,ajuste=A.ficha.segs/inicios[tandas];
  for(let i=0;i<=tandas;i++)inicios[i]*=ajuste;
  A.tandas=inicios;
  let tanda=0;
  const reloj=()=>{
    if(A.t<inicios[tanda])tanda=0;
    while(tanda<tandas-1&&A.t>=inicios[tanda+1])tanda++;
    return tanda+Math.min(1-1e-7,(A.t-inicios[tanda])/(inicios[tanda+1]-inicios[tanda]));
  };
  const paso=()=>Math.floor(reloj());
  const fase=()=>reloj()%1;
  // En dúo, duplicar el ancho de pantalla no debe duplicar la
  // velocidad de la diana ni empujar el extremo de una viga al vecino.
  const vuelo=Math.min(w*.5-18,36);
  const onda=()=>Math.sin(A.t*3.4)*vuelo;
  const metas=arco?Math.min(w*.28,31):w*.28;
  const meta=q=>(seq[q.s].c-1)*metas;
  const lado=q=>q.dx<-.36?-1:q.dx>.36?1:color&&q.dy<-.38?0:null;
  const correcto=q=>ninja?-seq[q.s].s:guia?seq[q.s].s:seq[q.s].c-1;
  const giro=()=>Math.sin(A.t*3.45)*Math.min(w*.5-12,38);
  function apoyo(q,x){
    const izq=Math.max(x-17,q.base-q.ancho/2),der=Math.min(x+17,q.base+q.ancho/2);
    return der-izq;
  }
  const cont=(q,val)=>{
    // Congelar el punto de impacto antes de que cambie el objetivo. La
    // diana anterior sólo se usa para animar el vuelo de la flecha.
    const dx=arco?giro():seta||caida?q.pos:torre?q.base:guia?q.eleccion*19:color?q.eleccion*23:ninja?q.eleccion*34:0;
    const y=arco?48:seta?97:caida?140:torre?151-q.bloques.length*11:martillo?46:color?90:ninja?78:72;
    q.accion={t:A.t,dx,objetivo:meta(q),nivel:q.contador,fase:fase()};
    const tono=val<0?coral:val>=3?oro:aqua;
    A.efecto(q.x+dx,y,tono,tambor||eco?'onda':seta||torre?'hojas':color?'corte':'luz',val>=3?25:16);
    q.serie=val>0?q.serie+1:0;
    A.sumar(q,val,q.x+21,150,q.x+dx,y);q.cd=val>0?.27:.53;
    if(val<0)A.tiembla(torre||banco?3:1.5);else A.bono(q,q.x,Math.max(40,y));
  };
  const listo=()=>fase()>.42;
  A.ai=q=>{
    const b=seq[q.s];
    if(caida)return {x:(b.c-1)*w*.28-q.pos+rango(-10,10)};
    if(seta)return {x:L((meta(q)-q.pos)*.3,-1,1),a:fase()>.46&&Math.abs(meta(q)-q.pos)<11};
    if(guia)return {x:fase()>.55?seq[q.s].s:0};
    if(torre)return {a:!q.pulsado&&apoyo(q,onda())>Math.min(24,q.ancho*.77)};
    if(arco)return {a:!q.pulsado&&Math.abs(giro()-meta(q))<10};
    if(tambor)return {a:fase()>.54&&fase()<.84};
    if(eco)return {a:fase()>.47&&fase()<.66};
    if(banco){
      if(q.numero!==q.s){
        q.numero=q.s;
        q.apuesta=azar()<.45?3:4;
        q.reaccion=rango(.19,1.13)-q.nivel*.06;
      }
      return {a:(q.contador>=q.apuesta||b.b===0)&&q.contador>0&&fase()>q.reaccion};
    }
    if(faros)return {a:listo()&&b.c!==0&&fase()>rango(.38,.67)};
    if(martillo)return {a:fase()<.6};
    if(color||ninja){
      const d=correcto(q),acierto=azar()>.23-q.nivel*.08;
      return fase()>.28?{x:acierto?d:-d,y:d===0?-1:0}:{};
    }
    return {};
  };
  // Una de cada seis tandas es dorada: ese acierto vale el doble.
  const esDorada=()=>!torre&&!arco&&paso()%6===5;
  A.paso=dt=>{
    const antes=A.dorada;
    A.dorada=esDorada();
    if(A.dorada&&!antes)A.son('racha',null,.84,.6);
    for(const q of p){
      const f=fase();
      q.atento=torre?apoyo(q,onda())>=24:arco?Math.abs(giro()-meta(q))<13:
        !q.ya&&(caida?f>.65:seta?f>.25:faros?f>.3:martillo?q.contador>.58:
        tambor?f>.44&&f<.88:eco?f>.36&&f<.64:banco?seq[q.s].b===0:
        guia?f<.32:f<.38||!!q.direccion);
      // El reloj común marca las tandas. La animación de una elección
      // tardía no debe tapar la siguiente señal ni bloquear el primer toque.
      if(torre||arco){
        // Un toque hasta 83 ms antes de recuperar el arco o la viga
        // cuenta al quedar libre. Mantener no dispara una segunda vez.
        if(q.cd>0){if(q.pulso&&q.cd<=.084)q.preparado=true;continue;}
        if(q.preparado){q.pulso=true;q.preparado=false;}
      }
      if(torre){
        if(!q.pulso)continue;
        const x=onda(),ancho=apoyo(q,x),izq=Math.max(x-17,q.base-q.ancho/2);
        if(ancho<6){
          q.ruina=q.bloques;q.caida=A.t;q.plantas=0;
          q.ancho=44;q.base=0;q.bloques=[];cont(q,-1);
        }
        else{
          // Casi perfecta: la viga encaja, vale tres y ensancha la torre.
          const clavada=Math.abs(x-q.base)<3.5&&q.bloques.length>0;
          q.base=izq+ancho*.5;q.ancho=Math.max(15,ancho);
          if(clavada){q.ancho=Math.min(44,q.ancho+7);q.clavo=A.t;}
          // Mostrar la altura real aunque se desplacen los pisos
          // inferiores al superar las diez plantas visibles.
          q.plantas=(q.plantas||0)+1;
          q.bloques.push([q.base,q.ancho]);if(q.bloques.length>10)q.bloques.shift();
          cont(q,clavada?3:q.ancho>=30?2:1);
        }
        continue;
      }
      if(arco){
        if(!q.pulso)continue;
        const e=Math.abs(giro()-meta(q));
        cont(q,e<5?3:e<13?1:-1);q.s=(q.s+1)%seq.length;
        continue;
      }
      if(q.s!==paso()){
        if(banco&&q.contador>0&&seq[q.s].b===0){
          q.perdidas=q.contador;q.rayo=A.t;q.contador=0;q.serie=q.racha=0;
          A.efecto(q.x,88,coral,'corte',28);A.tiembla(3);A.son('rayo',q);
        }
        q.s=paso();q.ya=false;q.cd=0;
        if(guia||ninja||color)q.direccion=lado(q)!==null?1:0;

        if(martillo){q.contador=0;q.cargando=false;}
        if(banco&&seq[q.s].b!==0)q.contador++;
      }
      if(q.ya){
        if(lado(q)===null)q.direccion=0;
        continue;
      }
      const b=seq[q.s];
      if(seta){
        q.pos=L(q.pos+q.dx*98*dt,-w*.4,w*.4);
        if(q.pulso){
          const e=Math.abs(q.pos-meta(q));
          const ok=fase()>.38&&e<15;
          cont(q,ok?(fase()<.68?3:1):-1);q.ya=true;
        }
      }else if(caida){
        q.pos=L(q.pos+dt*q.dx*100,12-w/2,w/2-12);
        if(fase()>.88){
          q.ya=true;
          const error=Math.abs(q.pos-meta(q));
          q.centro=error<4;q.perdio=error>=16;
          if(!q.perdio)cont(q,(b.b===2?3:1)+(q.centro?1:0));
          else {q.serie=q.racha=0;q.fallo=A.t;A.son('mal',q,1,.5);}
        }
      }else if(faros||tambor||eco){
        if(q.pulso){
          q.ya=true;
          if(faros)cont(q,b.c!==0&&listo()?(fase()<.58?3:1):-1);
          if(tambor)cont(q,Math.abs(fase()-.68)<.08?3:Math.abs(fase()-.68)<.2?1:-1);
          if(eco)cont(q,fase()<.45||fase()>.64?-1:fase()<=.55?3:1);
        }
      }else if(martillo){
        if(q.pulso)q.cargando=true;
        if(q.cargando&&q.pulsado)q.contador+=dt;
        if(q.cargando&&!q.pulsado){
          const d=Math.abs(q.contador-.94);
          cont(q,d<.11?3:d<.28?1:-1);q.ya=true;q.contador=0;
        }
        if(!q.pulsado)q.cargando=false;
      }else if(banco){
        if(q.pulso&&q.contador>0){
          // Cerrar al caer el rayo es más arriesgado que guardar pronto.
          q.valiente=b.b===0&&fase()>=.73;
          cont(q,q.contador+(q.contador>=3?2:0)+(q.valiente?1:0));
          q.contador=0;q.ya=true;
        }
      }else if(color||guia||ninja){
        const elegido=lado(q);
        if(elegido===null)q.direccion=0;
        // No aceptar una dirección memorizada antes de la señal.
        if(fase()<(guia?.5:.22)&&elegido!=null)q.direccion=1;
        if(fase()>=(guia ? .5 : .22)&&elegido!=null&&!q.direccion){
          const rapidez=guia&&fase()<.66;
          q.direccion=1;q.eleccion=elegido;q.ya=true;cont(q,elegido===correcto(q)?(rapidez?3:2):-1);
        }
      }
    }
  };
  // Utilería del matsuri. Los márgenes del dibujo se ajustan al puesto
  // más pequeño (80 píxeles) y el alto de los indicadores no varía con n.
  function tejado(g,x,y,d){R.sello(g,'tejado'+d,x,y,d*2+4,30,(g,x,y)=>{
    const {r}=g;
    for(let i=-d;i<=d;i++){
      const a=Math.floor(7*(1-Math.abs(i)/d)**2)+(Math.abs(i)>d-3?2:0);
      r(x+i,y-a,1,a+4,'#2a1c38');r(x+i,y-a,1,1,oro);
      if(i%3===0)r(x+i,y-a+1,1,a+1,'#5d3656');
    }
    r(x-d+1,y+2,2*d-1,2,'#d04039');r(x-d+4,y+3,2*d-7,1,'#ff945a');
  });}
  function viga(g,x,y,d,c,claro){
    const {r}=g,k=Math.round(x-d/2);
    d=Math.round(d);
    r(k,y,d,11,'#311731');r(k+1,y+1,d-2,8,c);
    r(k+2,y+1,d-4,2,claro);r(k+3,y+7,d-6,1,'#5124407a');
    r(k+4,y+5,d*.35,1,'#fff4cc46');
    for(const j of [k+2,k+d-5]){
      r(j,y+3,3,5,'#744041');r(j,y+3,2,3,oro);r(j,y+3,1,1,blanco);
    }
  }
  function torreDibujo(g,q,x){
    const {r,linea}=g;
    g.pj(q,x-w/2+13,178,22,A.t-q.caida<.6?'perder':q.destello>0?'ganar':'idle',A.reducido?0:A.t);
    viga(g,x,157,46,'#914737','#f2a255');
    q.bloques.forEach(([pos,a],i)=>{
      const y=146-i*11;
      viga(g,x+pos,y,a,i%2?q.borde:q.color,i%2?q.color:blanco);
    });
    if(q.plantas)g.texto(q.plantas,x+23,170,oro,9,22);
    if(!A.reducido&&A.t-q.caida<.42){
      const u=(A.t-q.caida)/.42;
      q.ruina.forEach(([pos,a],i)=>{
        const h=146-i*11+u*u*133;
        if(h<151)viga(g,x+pos+(i%2?-1:1)*u*23,h,a,q.borde,coral);
      });
    }
    const z=x+onda(),alto=135-q.bloques.length*11;
    const a=Math.max(z-17,x+q.base-q.ancho/2),ancho=apoyo(q,z-x);
    const bien=ancho>=6;
    const col=ancho>=30?oro:bien?aqua:coral;
    for(const k of [-11,11])linea(z+k,alto,z+k,alto-9,'#ffc880');
    viga(g,z,alto,34,'#dd7335',oro);
    // Marca el ancho que quedaría apoyado. La falta de apoyo enrojece la viga.
    if(bien)r(a,alto+10,ancho,2,col);else r(z-15,alto+9,30,2,coral);
    const bloqueada=q.cd>0;
    if(q.bloques.length<9)g.texto(bloqueada?q.serie?A.t-q.clavo<.4?'¡Perfecta!':'¡Firme!':'Reconstruye':bien?ancho>=30?'¡Doble!':'Suelta':'Alinea',x,31,bloqueada?blanco:col,9,w-7);
    if(bloqueada)r(x-11,175,22*(1-q.cd/(q.serie ? .27:.53)),2,oro);
    else g.flecha(z,alto+4,0,1,bien?blanco:coral);
    if(q.ultimoCambio<0&&q.destello>0&&!A.reducido){
      const t=(.38-q.destello)/.38;
      for(let j=0;j<5;j++)r(x+(j-2)*t*15,154-31*t*(1-t)*(j+1),5,4,q.color);
    }
  }
  function cestaDibujo(g,q,x,b){
    const {r,linea,luz,disco}=g,z=x+q.pos,v=x+meta(q);
    const d=Math.abs(v-z),col=b.b===2?oro:blanco;
    if(!q.ya){
      const y=30+fase()*125;
      for(let k=131;k>y+7;k-=7)r(v,k,1,3,col+'8e');
      if(b.b===2){g.aro(v,y,9,'#ffd7738c');luz(v-5,y-5,blanco,2);}
      g.gema(v,y,col,6);
      if(fase()<.48)g.texto(b.b===2?'+3':'+1',v,y-13,col,9);
    }else if(q.perdio){
      const u=A.reducido?1:L((A.t-q.fallo)*5,0,1);
      g.gema(v,140+u*39,col,5);
      g.texto('Se escapó',x,105,coral,9,w-4);
    }else if(q.centro)g.texto('¡Centro!',x,105,oro,10);
    const y=141+(q.destello>0&&!A.reducido?Math.sin((.38-q.destello)*13)*3:0);
    for(let j=0;j<13;j++){
      const a=12-Math.floor(j/4);
      r(z-a-1,y+j,2*a+3,1,tinta);r(z-a,y+j,2*a+1,1,j%3?'#c87938':'#8b4334');
    }
    for(let k=-2;k<=2;k++)linea(z+k*5,y+1,z+k*4,y+10,oro);
    r(z-14,y-1,29,4,q.borde);r(z-13,y-1,27,2,q.color);r(z-4,y-2,8,3,d<4?oro:d<16?aqua:blanco);
    if(d<4&&!q.ya){luz(z-13,y-3,aqua,2);luz(z+13,y-3,aqua,2);}
    g.pj(q,z,179,22,A.t-q.fallo<.35?'perder':q.destello>0?'ganar':'idle',A.t);
  }
  function arcoDibujo(g,q,x,t){
    const {r,disco,aro,linea}=g;
    const tiro=q.cd>0,v=x+(tiro?q.accion.objetivo:meta(q)),z=x+(tiro?q.accion.dx:giro());
    const e=Math.abs(z-v);
    for(const d of [-1,1])linea(v,50,v+d*10,76,'#59304d',3);
    disco(v,48,15,tinta);disco(v,48,14,'#a6373c');disco(v,48,12,'#f6524d');
    disco(v,48,9,blanco);disco(v,48,6,'#913644');disco(v,48,4,oro);
    r(v-12,77,26,2,'#30426a');
    if(!tiro){
      const col=e<5?oro:e<13?aqua:q.color;
      for(let k=0;k<10;k++)r(x+(z-x)*k*.1,130-8*k,1,3,'#fff4baac');
      aro(z,48,8,tinta,2);aro(z,48,8,col);
      r(z-3,48,7,1,col);r(z,45,1,7,col);
      g.flecha(z,34,Math.sign(Math.cos(A.t*3.45)),0,col);
      if(e<5)g.texto('¡Centro!',x,91,oro,10);
    }else if(t>=.15){
      g.texto(q.serie?q.ultimoCambio===3?'¡Diana!':'¡Bien!':z<v?'Izquierda':'Derecha',x,90,q.serie?oro:coral,9,w-4);
      if(!A.reducido)aro(z,48,4+Math.min(11,(t-.15)*75),q.serie?oro:coral);
    }
    // El arco se relaja al disparar y la flecha permanece clavada en
    // el punto exacto de la decisión hasta que aparece la próxima diana.
    for(let i=-15;i<=15;i++)r(x+i,121-8*Math.cos(i*.106),1,3,Math.abs(i)>12?oro:'#6c353d');
    const k=tiro?(A.reducido?1:Math.min(1,t/.15)):0;
    for(const d of [-15,15])linea(x+d,121,x,129-k*8,blanco);
    const px=x+(z-x)*k,py=111-63*k;
    linea(px,py,px-(z-x)*.13,py+13,oro,2);g.flecha(px,py,0,-1,tiro&&q.serie?oro:blanco);
  }
  function hongo(g,q,x,t){
    const {r,disco,linea}=g;
    const v=x+meta(q),z=x+q.pos,a=q.ya&&t<.38&&!A.reducido?Math.sin(t/.38*Math.PI):0;
    const sale=fase()>.38,acierto=q.ya&&q.serie>0;
    for(const pos of [-1,0,1]){
      const h=x+pos*w*.28;
      r(h-17,113,35,7,'#392143');r(h-14,111,29,3,'#6cb759');r(h-10,111,21,2,'#223c4b');
      for(const i of [-13,13])linea(h+i,112,h+i*1.3,107,'#98d362',2);
    }
    if(!sale){
      disco(v,106,5,'#13467c');disco(v,105,4,aqua);g.luz(v-2,103,blanco,2);
    }else{
      const y=97+(acierto?7*a:0);
      r(v-7,y,15,14,tinta);r(v-6,y,13,13,'#ffc175');r(v-5,y,8,11,blanco);
      for(const j of [-3,3])r(v+j,y+5,2,3,tinta);
      for(let k=0;k<13;k++){
        const d=Math.round(Math.sqrt(1-(12-k)**2/150)*14);
        r(v-d-1,y-12+k,2*d+3,1,tinta);r(v-d,y-12+k,2*d+1,1,k<9?'#f4464b':'#a52641');
      }
      disco(v-5,y-6,3,blanco);disco(v+6,y-5,2,blanco);r(v-12,y+1,25,2,tinta);
    }
    const y=63+20*a;
    r(z-3,y-26,7,31,'#53253f');r(z-1,y-25,3,30,oro);r(z-15,y,31,16,tinta);
    r(z-14,y+1,29,13,q.borde);r(z-13,y+2,27,7,q.color);
    for(const d of [-11,10])r(z+d,y+2,3,12,oro);
    if(!q.ya){
      const alineado=Math.abs(v-z)<15;
      for(const d of [-1,1])r(z+d*14,85,2,24,alineado?aqua:'#ffce8485');
      if(sale&&alineado)g.luz(z,y+6,blanco,3);
      if(sale&&fase()<.68)r(v-14,116,28*(.68-fase())/.30,2,oro);
    }
    g.texto(q.ya?q.serie?'¡Bien!':'Otra vez':sale&&Math.abs(v-z)<15?'¡Golpea!':'Apunta',x,30,sale?oro:aqua,10);
  }
  function farol(g,q,x,b){
    const {r,disco,linea,luz}=g;
    const rojo=listo()&&b.c===0,tono=!listo()?'#623860':rojo?'#da2547':'#ffae35';
    if(listo())disco(x,68,31,rojo?'#ff405e33':'#ffcb383b');
    R.sello(g,'farol'+tono,x,60,60,80,(g,x,c)=>{
    const {r}=g,y0=c-60;
    r(x-1,23+y0,3,24,oro);r(x-10,35+y0,21,8,tinta);r(x-8,36+y0,17,2,oro);
    for(let j=-23;j<=23;j++){
      const d=Math.round(Math.sqrt(1-j*j/640)*22),y=66+j+y0;
      r(x-d-2,y,2*d+5,1,tinta);r(x-d,y,2*d+1,1,tono);
      r(x-d+4,y,4,1,'#fffba453');r(x+d-4,y,4,1,'#5c13285d');
      if(j%5===0)r(x-d,y,2*d+1,1,'#6a203944');
    }
    r(x-11,90+y0,23,5,tinta);r(x-9,91+y0,19,2,oro);r(x-1,95+y0,3,5,'#ed523f');
    });
    if(rojo){
      linea(x-8,57,x+6,73,blanco,4);linea(x+6,57,x-8,73,blanco,4);
    }else if(listo()){
      g.gema(x,66,aqua,11);luz(x+7,59,blanco,3);
    }else g.texto('…',x,64,blanco,14);
    if(!q.ya){
      const acierta=listo()&&!rojo;
      g.texto(acierta?'¡Ahora!':rojo?'No pulses':'Espera',x,108,rojo?coral:blanco,10);
      if(acierta&&fase()<.58)for(const s of [-1,1])luz(x+27*s,67,oro,4);
    }
  }
  function campana(g,q,x,t){
    const {r,disco,linea}=g;
    const a=t<.27&&!A.reducido?Math.sin(t/.27*Math.PI)*4:0;
    const nivel=q.ya?q.accion.nivel:q.contador;
    const d=Math.abs(nivel-.94),h=L(nivel*62,0,83);
    // Bandas lineales. El centro está a 0,94 s y el margen de tres puntos
    // mide exactamente 0,11 s a ambos lados del centro.
    r(x-9,31,19,83,tinta);r(x-7,112-h,15,h,d<.11?oro:q.color);
    r(x-9,112-(.94+.28)*62,19,2*.28*62,'#89e8bc69');
    r(x-12,112-(.94+.11)*62,25,2*.11*62,'#ffdc62a5');
    r(x-13,112-.94*62,27,1,oro);r(x-11,112-h,23,2,blanco);
    for(const i of [-1,1]){
      const z=x+i*18;
      r(z-2,30,5,85,'#51243d');r(z-1,31,2,81,'#f37345');
      for(const k of [38,50,62,74,86,98])r(z-1,k,3,1,oro);
    }
    tejado(g,x,25,25);
    disco(x+a,31,6,'#8d5637');r(x+a-7,32,15,7,'#c78146');
    r(x+a-8,38,17,3,'#674033');r(x+a-8,38,17,1,oro);r(x+a-3,29,2,6,blanco);
    if(q.cargando){
      // Indica si aún hay tiempo de alcanzar la banda antes del corte.
      const resta=(1-fase())*(inicios[tanda+1]-inicios[tanda]);
      if(nivel+resta<.66){
        g.texto('Sin tiempo',x,129,coral,9,w-6);return;
      }
    }
    if(!q.ya)g.texto(!q.cargando?q.pulsado?'Suelta':'Mantén':d<.11?'¡Suelta!':nivel>.94?'Pasaste':'Carga',x,129,d<.11?oro:blanco,9);
  }
  function taiko(g,q,x,t){
    const {r,disco,linea,aro}=g;
    const a=t<.32&&!A.reducido?Math.sin(t/.32*Math.PI):0;
    const y=68+2*a;
    disco(x,y+5,22,tinta);disco(x,y+4,20,'#841837');
    disco(x,y,21,'#3c1938');disco(x,y,20,blanco);disco(x,y,17,'#ed3c44');disco(x,y-2,14,'#f35b48');
    for(let k=0;k<12;k++){
      const b=k*circulo/12;
      disco(x+Math.cos(b)*18,y+Math.sin(b)*18,1,'#482536');
    }
    for(let k=0;k<3;k++){
      const b=k*circulo/3;
      disco(x+Math.cos(b)*7,y+Math.sin(b)*7,4,'#ae2642');
      linea(x+Math.cos(b)*8,y+Math.sin(b)*8,x+Math.cos(b-.9)*10,y+Math.sin(b-.9)*10,'#ae2642',2);
    }
    for(const i of [-1,1])linea(x+23*i,100,x+(26-17*a)*i,77-8*a,oro,3);
    if(!q.ya){
      const d=Math.abs(fase()-.68);
      aro(x,y,37-fase()*25,d<.08?oro:d<.2?aqua:'#ffc751',2);
      if(d<.08)g.texto('¡Ya!',x,107,oro,10);
    }else{
      g.texto(q.serie?q.ultimoCambio===3?'¡Al ritmo!':'¡Bien!':q.accion.fase<.68?'Pronto':'Tarde',x,108,q.serie?oro:coral,9);
      if(q.serie&&!A.reducido&&t<.26)aro(x,y,22+t*40,q.ultimoCambio===3?oro:aqua);
    }
  }
  function ecos(g,q,x){
    const {r,disco,aro}=g;
    const f=fase(),y=95-40*Math.abs(Math.sin(circulo*f)),v=f<.45?coral:aqua;
    if(q.ya)g.texto(q.serie?'¡Eco!':q.accion.fase<.45?'Muy pronto':'Muy tarde',x,33,q.serie?oro:coral,12);
    else g.texto(f<.24?'Mira':f<.45?'Espera':f<=.64?'¡Tú!':'Siguiente',x,33,f>=.45&&f<=.64?aqua:blanco,12);
    for(let i=0;i<2;i++){
      const z=x+26*(i?1:-1),col=i?aqua:coral;
      disco(z,69,11,tinta);aro(z,69,10,col);g.texto(i?'2':'1',z,69,col,12);
      if(f>=(i?.45:0)&&f<(i?.64:.45))aro(z,69,13,col);
    }
    r(x-21,99,43,4,'#995585');r(x-21,99,43,2,v);
    if(!A.reducido)for(let j=1;j<=3;j++)disco(x,95-40*Math.abs(Math.sin(circulo*(f-.015*j))),6-j,v+'63');
    g.bola(x,y,7,v);
  }
  function cosecha(g,q,x,b){
    const {r,linea,disco}=g,riesgo=b.b===0;
    if(riesgo||A.t-q.rayo<.4){
      for(const d of [-22,22]){
        linea(x+d,34,x+d-5,52,oro,3);linea(x+d-5,52,x+d+5,52,oro,3);linea(x+d+5,52,x+d-3,71,oro,3);
      }
    }
    const bonus=riesgo&&fase()>=.73&&!q.ya&&q.contador;
    g.texto(bonus?'¡Ahora +1!':riesgo?'¡Rayo!':'Cosecha',x,32,bonus?oro:riesgo?coral:aqua,11);
    r(x-22,81,45,19,'#532538');r(x-20,82,41,15,'#b96034');
    for(const k of [83,92]){r(x-22,k,45,4,'#79333c');r(x-19,k,39,2,oro);}
    for(let k=0;k<Math.min(q.contador,5);k++)g.gema(x+(k-(Math.min(q.contador,5)-1)*.5)*8,76-Math.sin(k)*3,riesgo?coral:oro,6);
    disco(x,85,11,tinta);g.texto(q.contador,x,85,blanco,14);
    if(!q.ya&&q.contador){
      const total=q.contador+(q.contador>=3?2:0)+(bonus?1:0);
      g.texto('Cobras '+total,x,52,bonus?oro:blanco,9,w-6);
    }
    if(A.t-q.rayo<.6)g.texto('Perdiste '+q.perdidas,x,110,coral,8);
    else if(!q.ya&&riesgo&&q.contador)g.texto('¡Guarda!',x,110,coral,9);
    else if(!q.ya&&q.contador>=3)g.texto('Extra +2',x,110,oro,9);
  }
  function puertas(g,q,x,b,t){
    const {r}=g;
    for(const s of [-1,1]){
      const z=x+19*s,correcta=b.s===s;
      const ver=correcta&&(fase()<.32||q.ya);
      const apertura=ver?(A.reducido?1:L(q.ya?t*7:1,0,1)):0;
      r(z-14,44,29,48,tinta);r(z-12,46,25,43,'#411d3c');
      for(const d of [-1,1]){
        const a=12-Math.round(apertura*9);
        r(z+d*12,46,-d*a,43,'#af3835');
        r(z+d*11,46,-d,42,'#f77547');
        r(z+d*12,68,-d*a,2,'#793447');r(z+d*12,48,-d*a,2,'#793447');
      }
      tejado(g,z,40,16);
      if(ver)g.gema(z,66,oro,7);else {r(z-3,64,7,4,tinta);r(z-2,64,4,2,oro);}
      if(q.ya&&q.eleccion===s){
        r(z-13,90,26,3,q.serie?aqua:coral);
        g.flecha(z,98,0,-1,q.serie?aqua:coral);
      }
      if(q.ya&&correcta&&!q.serie)g.luz(z,55,oro,4);
    }
    if(!q.ya)g.texto(fase()<.32?'Mira':fase()<.5?'Recuerda':q.direccion?'Centra':'¡Elige!',x,104,blanco,10);
  }
  function senal(g,q,x,t){
    const {r,linea,aro,disco,flecha}=g;
    const d=correcto(q);
    if(color){
      const tonos=[coral,aqua,oro],numeros=['I','II','III'];
      g.bola(x,50,16,tonos[d+1]);g.texto(numeros[d+1],x,50,blanco,12);
      for(let j=0;j<3;j++){
        const z=x+(j-1)*23;
        g.bola(z,90,9,tonos[j]);g.texto(numeros[j],z,90,blanco,8);
        flecha(z-1,74,j-1,j===1?-1:0,blanco);
        if(q.ya&&q.eleccion===j-1)aro(z,90,11,q.serie?aqua:coral);
        if(q.ya&&!q.serie&&j===d+1){aro(z,90,11,oro);g.luz(z,76,oro,3);}
      }
      if(q.ya&&q.serie&&!A.reducido&&t<.6){
        for(let i=0;i<13;i++){
          const a=circulo*i/13,u=t/.6,l=u*(2-u)*31;
          const dx=Math.cos(a)*l,dy=Math.sin(a)*l;
          linea(x+dx*.77,50+dy*.77+7*u,x+dx,50+dy+7*u,tonos[i%3],2);
        }
      }
    }else{
      // El zorro mira hacia la señal que hay que invertir.
      const v=-d;
      for(const i of [-1,1]){
        for(let k=0;k<13;k++)r(x+(14-k*.25)*i-k*.54,24+k,k+2,1,k<5?tinta:coral);
      }
      disco(x,43,17,tinta);disco(x,43,15,'#f36d38');
      for(const s of [-1,1]){
        disco(x+9*s,46,8,blanco);r(x+s*7-2,40,5,5,tinta);r(x+s*7-1+v,41,2,2,blanco);
        r(x+s*10-2,46,5,2,coral);
      }
      r(x-2,48,5,3,tinta);
      linea(x-20*v,77,x+18*v,77,oro,4);
      linea(x+7*v,66,x+18*v,77,oro,4);linea(x+7*v,88,x+18*v,77,oro,4);
      if(q.ya)for(const k of [30,37])flecha(x+k*q.eleccion,78,q.eleccion,0,q.serie?aqua:coral);
      if(!q.ya)g.texto('Al revés',x,100,coral,10);
      else{
        // El reflejo se descubre después de elegir, nunca antes.
        linea(x+17*v,95,x-17*v,95,aqua,2);
        flecha(x-17*v,95,-v,0,aqua);
      }
    }
    if(!q.ya&&(fase()<.22||q.direccion))g.texto(q.direccion?'Centra':'Mira',x,color?109:129,blanco,9);
  }
  A.pintar=g=>{
    const {r,texto}=g;
    for(const q of p){
      const x=q.x,y=q.y,b=seq[q.s],izq=q.i*w;
      const t=q.accion?A.t-q.accion.t:10;
      const bien=q.ultimoCambio>0;
      g.c.save();g.c.beginPath();g.c.rect(izq,0,w,H);g.c.clip();
      r(izq+2,4,w-4,H-7,'#17103456');r(izq+3,H-7,w-6,3,q.color);
      r(x-14,5,28,16,tinta);r(x-12,6,24,1,q.color);
      texto('J'+(q.i+1),x,14,q.color,10);
      // La insignia cuenta los cinco aciertos del bono, sin ocupar la diana.
      for(let j=0;j<5;j++)r(x-12+5*j,22,4,2,j<((q.racha||0)-1)%5+1?oro:q.borde);
      if((arco||torre)&&q.cd>0){
        const listo=L(1-q.cd/(q.ultimoCambio>0?.27:.53),0,1);
        r(x-13,25,26,2,tinta);r(x-13,25,26*listo,2,q.preparado?oro:aqua);
      }
      if(A.dorada){
        const c=A.reducido||Math.sin(A.t*10)>0?oro:'#ffae35';
        r(izq+2,4,w-4,2,c);r(izq+2,4,2,H-8,c);r(izq+w-4,4,2,H-8,c);
        r(x+15,5,22,16,tinta);texto('×2',x+26,13,oro,12);
      }
      if(torre)torreDibujo(g,q,x);
      else if(caida)cestaDibujo(g,q,x,b);
      else{
        if(arco)arcoDibujo(g,q,x,t);
        else if(seta)hongo(g,q,x,t);
        else if(faros)farol(g,q,x,b);
        else if(tambor)taiko(g,q,x,t);
        else if(eco)ecos(g,q,x);
        else if(martillo)campana(g,q,x,t);
        else if(banco)cosecha(g,q,x,b);
        else if(guia)puertas(g,q,x,b,t);
        else senal(g,q,x,t);
        const reaccion=t<.52?(bien?'ganar':'perder'):'idle';
        g.pj(q,x,180,49,reaccion,A.t);
        if(!arco&&!seta){
          const d=w*.72,z=x-d/2;
          r(z-1,118,d+2,6,tinta);r(z,119,d*fase(),4,q.color);
          if(!q.ya){
            const margen=banco&&b.b===0&&q.contador?[.73,1]:tambor?[.6,.76]:eco?[.45,.55]:guia?[.5,.66]:faros&&listo()&&b.c!==0?[.42,.58]:null;
            if(margen)r(z+d*margen[0],119,d*(margen[1]-margen[0]),4,oro);
          }
          if(q.ya&&!tambor){
            const aviso=banco&&q.valiente?'¡Rayo +1!':q.serie?bien&&q.ultimoCambio>=3?'¡Perfecto!':'¡Bien!':'Otra vez';
            texto(aviso,x,martillo?129:108,q.serie?aqua:coral,9,w-10);
          }
        }
      }
      g.c.restore();
    }
  };
}
juego('cesta','Cestas flotantes','Mueve tu cesta bajo cada gema. Dorada vale tres y blanca uno. En el centro ganas uno extra.','Mueve la cesta','puerto',23,feria);
juego('torre','La torre de cedro','Suelta la viga sobre tu torre. Si la clavas en el centro vale tres y la torre se ensancha.','Suelta','bosque',24,feria);
juego('arco','Arco del santuario','La mira cruza la diana. Dispara cuando llegue al centro dorado para ganar tres puntos.','Dispara','nieve',22,feria);
juego('setas','Sombreros rojos','Mueve el mazo sobre el brote azul y pulsa cuando la seta se abra. La rapidez suma.','Golpea','bosque',22,feria,'duelo');
juego('faros','Vigías del puerto','Pulsa solo al ver la gema en el farol. Si hay una cruz o está apagado, espera. La rapidez suma.','Enciende','puerto',22,feria);
juego('campanas','Fuerza de bronce','Mantén para subir el nivel y suelta en el centro dorado. Un intento por tanda.','Carga','alba',24,feria);
juego('pulso','Gran tambor del río','Cuando el aro dorado coincida con el tambor, toca una vez. El golpe exacto vale tres.','Toca','noche',23,feria);
juego('fuegos','Código del cielo','Elige la esfera indicada. Izquierda para I, arriba para II, derecha para III. Centra la palanca entre señales.','Elige','noche',24,feria);
juego('espejos','El espejo del zorro','Mueve la palanca al lado contrario de la flecha. Vuelve al centro antes de la siguiente señal.','Invierte','alba',21,feria,'duelo');
juego('bancos','La cosecha y el rayo','Guarda antes de que termine el aviso rojo. Tres gemas juntas o más dan +2. En la franja dorada del rayo ganas +1.','Guarda','jade',25,feria);
juego('eco','Dos ecos','Respeta el primer salto rojo. Toca al empezar el segundo salto, justo cuando aparece «¡Tú!».','Responde','cosmos',21,feria,'duelo');
juego('sendas','Mensajes del monte','Recuerda en qué puerta apareció la gema. Cuando leas «¡Elige!», señala izquierda o derecha.','Sigue','bosque',21,feria);
})(K.games.FZ_ARCADE);
