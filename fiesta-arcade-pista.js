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
  if(comida)for(let i=0;i<patron.length;i++)patron[i].malo=i%5===3||i%5===1;
  const y=b=>base*(.23+b.nivel*.3);
  const maximo=()=>tren?108:96+A.t*.7;
  for(const q of p){
    q.x=48;q.suelo=q.i*h;q.y=q.suelo+base;q.alt=buceo?9:alto||pistas?base*.56:base;
    q.vy=0;q.vel=0;q.via=1;q.total=0;q.ultimo=0;
  }
  function siguiente(q){return patron.find(b=>b.x>q.total+q.x-4);}
  A.ai=q=>{
    const b=siguiente(q);
    if(!b)return {};
    const d=b.x-q.x-q.total;
    if(saltos)return {a:d<rango(23,46)||q.alt<base&&b.escaso};
    if(tren){
      // Mantiene la misma decisión de frenado que se anuncia en pantalla.
      if(q.frenando!==b&&d<q.vel*q.vel/340+rango(4,20))q.frenando=b;
      return {a:q.frenando===b&&q.vel>1};
    }
    if(velas)return {a:q.vel<75+q.nivel*9};
    if(alto)return {a:y(b)<q.alt+q.vy*.19+rango(-7,7)};
    if(pistas){
      // La CPU ve la barrera con antelación, pero decide una sola vez.
      if(q.pensado!==b){q.pensado=b;q.reaccion=rango(13,44)+q.nivel*4;}
      return {y:d<q.reaccion&&q.via===b.nivel?(q.via===2?-1:1):0};
    }
    if(buceo)return {a:d<49&&d>9&&q.alt<y(b)};
    if(comida)return {a:d<27&&b.malo};
    return {a:d<rango(16,52)&&(!tunel||b.nivel!==0)};
  };
  const premio=(q,v)=>{
    A.sumar(q,v,q.x,q.suelo+q.alt);q.rebote=v>0?.21:.46;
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
        if(q.salto&&q.alt>=base&&!q.cd){q.salto=0;q.vy=-122;q.cd=.52;A.sonar(492);}
        // El salto alto requiere sostener el botón durante el ascenso.
        if(saltos&&q.vy<0&&q.pulsado)q.vy-=dt*61;
        q.vy+=dt*352;
        q.alt=L(q.alt+dt*q.vy,5,base);
        if(q.alt>=base)q.vy=0;
      }else if(alto||buceo){
        const f=buceo?-1:1;
        q.vy=acerca(q.vy,(q.pulsado?-62:49)*f,dt*185);
        q.alt=L(q.alt+q.vy*dt,6,base);
        if(q.alt>=base||q.alt<=6)q.vy=0;
      }else if(pistas){
        if(!q.cd&&Math.abs(q.dy)>.45){q.via=L(q.via+Math.sign(q.dy),0,2);q.cd=.21;}
        q.alt=acerca(q.alt,base*(.23+q.via*.3),220*dt);
      }
      q.y=q.suelo+q.alt;
      if(patron[q.ultimo]!==b)continue;
      if(tren){
        if(q.total+q.x>b.x+23){premio(q,-1);q.ultimo++;}
      }else if(q.total+q.x>=b.x){
        const margen=Math.abs(q.alt-y(b));
        let v=1;
        if(alto)v=margen<4?3:margen<Math.max(11,h*.2)?1:-1;
        if(buceo)v=margen<Math.max(10,h*.2)?b.escaso?3:1:0;
        if(saltos||tunel)v=(tunel&&b.nivel===0?q.alt>base-10:q.alt<base-(saltos&&b.escaso?20:9))?2:-1;
        if(comida)v=q.alt>=base-10?b.malo?-2:2:0;
        if(pistas)v=margen>base*.16?(q.via===1?2:1):-1;
        if(velas)v=q.vel>105?3:q.vel>85?2:1;
        if(v)premio(q,v);
        q.ultimo++;
      }
    }
  };
  function trenDibujo(g,q,x,y){
    g.r(x-20,y-5,32,10,tinta);g.r(x-18,y-4,29,8,blanco);g.r(x-18,y+1,29,2,q.color);
    for(let j=0;j<4;j++)g.r(x-15+j*6,y-3,4,3,tinta);
    for(let j=0;j<3;j++)g.disco(x-14+9*j,y+5,2,tinta);
    g.r(x+10,y,2,2,oro);
  }
  A.pintar=g=>{
    for(const q of p){
      const z=q.suelo;
      g.c.save();g.c.beginPath();g.c.rect(0,z,W,h);g.c.clip();
      g.r(0,z,W,h,'#10163057');g.r(0,z,4,h,q.color);g.r(4,z+h-2,W,2,tinta);
      if(pistas){
        for(let k=0;k<3;k++){
          const a=z+base*(.23+k*.3);
          g.r(0,a-5,W,11,'#12153299');
          for(let j=0;j<19;j++)g.r(j*18-q.total%18,a+5,10,1,'#ddd8');
        }
      }else if(!alto){
        if(buceo||velas){
          const top=buceo?z+5:z+base;
          g.r(0,top,W,h-(top-z),'#116fab97');
          for(let i=0;i<23;i++)g.r(i*15-q.total%15,top-2+Math.sin(A.t*4+i)*2,13,2,aqua);
        }else{
          g.r(0,z+base+5,W,3,tinta);
          for(let k=0;k<33;k++)g.r(k*10-q.total%10,z+base+5,8,1,q.color);
        }
      }
      for(let k=q.ultimo;k<patron.length;k++){
        const b=patron[k],x=b.x-q.total;
        if(x>340)break;
        if(alto){
          const d=Math.max(11,h*.2);
          for(const i of [-1,1]){
            g.r(x-3,i<0?z:z+y(b)+d,6,i<0?y(b)-d:h-y(b)-d,'#994253');
            g.r(x-6,z+y(b)+i*d-2,12,4,oro);
          }
        }else if(pistas){g.bola(x,z+y(b),5,coral);g.r(x-3,z+y(b),7,1,blanco);}
        else if(tren){
          g.r(x-23,z+base-15,46,21,'#ffcf404d');g.r(x-9,z+base-15,18,21,'#ffdf7395');
          g.r(x,z+base-22,2,28,oro);g.r(x,z+base-21,11,6,coral);
          g.r(x-23,z+base+4,46,2,oro);
        }else if(buceo)g.gema(x,z+y(b),b.escaso?oro:blanco,b.escaso?6:4);
        else if(comida){
          if(!b.malo){g.bola(x,z+base,5,blanco);g.r(x-2,z+base,4,4,'#1a523f');}
          else{g.disco(x,z+base,5,coral);g.linea(x-3,z+base-3,x+3,z+base+3,blanco,2);g.linea(x-3,z+base+3,x+3,z+base-3,blanco,2);}
        }else if(velas){g.r(x,z+base-17,2,24,blanco);g.r(x-9,z+base-16,10,6,oro);}
        else if(tunel&&b.nivel===0){g.r(x-6,z,12,base-12,'#2a274e');g.r(x-8,z+base-16,16,4,coral);}
        else{
          if(saltos&&b.escaso){
            g.r(x-5,z+base-18,10,12,tinta);g.r(x-4,z+base-17,8,9,'#ce6b25');g.r(x-5,z+base-17,10,2,oro);
          }
          g.r(x-5,z+base-7,10,12,tinta);g.r(x-4,z+base-6,8,9,'#b55847');g.r(x-5,z+base-6,10,2,oro);g.r(x-5,z+base+1,10,2,oro);
        }
      }
      if(tren){
        trenDibujo(g,q,q.x,q.y);
        // La marca indica dónde acabaría una frenada iniciada ahora.
        const fin=q.x+q.vel*q.vel/340;
        const d=Math.abs((patron[q.ultimo]?.x??Infinity)-q.total-fin);
        const color=d<9?oro:d<=23?aqua:blanco;
        g.r(fin-1,z+base-12,2,15,color);
        for(let j=0;j<4;j++)g.r(fin-4+j,z+base-17+j,9-2*j,1,color);
      }
      else if(velas){
        g.r(q.x-12,q.y,25,4,q.color);g.r(q.x-8,q.y+4,16,2,q.borde);
        g.r(q.x,q.y-17,1,18,blanco);
        for(let k=0;k<13;k++)g.r(q.x+1,q.y-16+k,k,1,k%5?blanco:q.color);
        g.r(72,z+6,106,6,tinta);g.r(73,z+7,85,4,aqua);g.r(158,z+7,19,4,coral);
        g.r(72+q.vel*.65,z+4,3,9,blanco);
      }else if(alto){
        g.linea(16,q.y+8,q.x,q.y,q.color);g.gema(q.x,q.y,q.color,7);
      }else {
        g.pj(q,q.x,q.y+4,14,q.alt<base?'saltar':'correr',A.t);
        if(pistas){g.aro(q.x-5,q.y+4,3,q.color);g.aro(q.x+6,q.y+4,3,q.color);}
      }
      if(q.rebote>0)g.aro(q.x,q.y,10,q.color);
      g.texto('J'+(q.i+1),14,z+10,q.color);
      g.c.restore();
    }
  };
}
juego('tejas','Azoteas de Kioto','Salta cuando el barril esté cerca. Si hay dos apilados, mantén para saltar más alto.','Salta','alba',21,calle);
juego('tunel','Gruta de ámbar','Salta los barriles de oro. Bajo el techo rojo pasa sin saltar. Suelta entre obstáculos.','Salta','noche',23,calle);
juego('cometas','Ronda de cometas','Mantén para subir y suelta para bajar. Pasa por los huecos entre los postes.','Sube','alba',23,calle);
juego('perlas','Perlas de Ise','Mantén para bucear y suelta para subir. Las perlas doradas valen tres puntos.','Bucea','jade',25,calle);
juego('estacion','Paradas del valle','Frena al entrar la flecha en la estación. Mantén hasta parar y suelta para arrancar. Centro +3.','Frena','nieve',26,calle);
juego('velas','Regata del estrecho','Mantén para acelerar. Suelta antes de entrar en rojo. Cruzar rápido vale hasta tres.','Acelera','puerto',24,calle);
juego('bici','Tres carriles','Sube o baja para esquivar la barrera. Pasar por el carril central vale el doble.','Sube o baja','bosque',21,calle);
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
  const paso=()=>Math.floor(A.t/1.65);
  const fase=()=>A.t/1.65%1;
  const onda=(q)=>Math.sin(A.t*(torre?3.4:2.8))*(w*.5-13);
  const meta=q=>(seq[q.s].c-1)*w*.28;
  const lado=q=>q.dx<-.36?-1:q.dx>.36?1:q.dy<-.38?0:null;
  const correcto=q=>ninja?-seq[q.s].s:guia?seq[q.s].s:seq[q.s].c-1;
  const giro=q=>Math.sin(A.t*4.1)*(w*.5-14);
  const cont=(q,val)=>{
    q.serie=val>0?q.serie+1:0;
    A.sumar(q,val,q.x,q.y-21);q.cd=val>0?.27:.53;
  };
  const listo=()=>fase()>.42;
  A.ai=q=>{
    const b=seq[q.s];
    if(caida)return {x:(b.c-1)*w*.28-q.pos+rango(-10,10)};
    if(seta)return {x:L((meta(q)-q.pos)*.3,-1,1),a:fase()>.46&&Math.abs(meta(q)-q.pos)<11};
    if(guia)return {x:fase()>.55?seq[q.s].s:0};
    if(torre)return {a:alinea(q,q.base)};
    if(arco)return {a:alinea(q,meta(q))};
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
  function alinea(q,objetivo){return !q.pulsado&&Math.abs((arco?giro(q):onda(q))-objetivo)<14;}
  A.paso=dt=>{
    for(const q of p){
      if(q.cd>0&&!martillo&&!caida)continue;
      if(torre){
        if(!q.pulso)continue;
        const x=onda(q),izq=Math.max(x-17,q.base-q.ancho/2),der=Math.min(x+17,q.base+q.ancho/2);
        if(der-izq<6){q.ancho=44;q.base=0;q.bloques=[];cont(q,-1);}
        else{
          q.base=(izq+der)/2;q.ancho=Math.max(15,der-izq);
          q.bloques.push([q.base,q.ancho]);if(q.bloques.length>10)q.bloques.shift();
          cont(q,q.ancho>=30?2:1);
        }
        continue;
      }
      if(arco){
        if(!q.pulso)continue;
        const e=Math.abs(giro(q)-meta(q));
        cont(q,e<5?3:e<13?1:-1);q.s=(q.s+1)%seq.length;
        continue;
      }
      if(q.s!==paso()){
        if(banco&&q.contador>0&&seq[q.s].b===0){q.contador=0;A.sonar(173);}
        q.s=paso();q.ya=false;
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
          if(error<16)cont(q,(b.b===2?3:1)+(error<4?1:0));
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
        if(q.pulso&&q.contador>0){cont(q,q.contador+(q.contador>=3?2:0));q.contador=0;q.ya=true;}
      }else if(color||guia||ninja){
        const elegido=lado(q);
        if(elegido===null)q.direccion=0;
        // No aceptar una dirección memorizada antes de la señal.
        if(guia&&fase()<.5&&elegido!=null)q.direccion=1;
        if(fase()>=(guia ? .5 : .22)&&elegido!=null&&!q.direccion){
          const rapidez=guia&&fase()<.66;
          q.direccion=1;q.ya=true;cont(q,elegido===correcto(q)?(rapidez?3:2):-1);
        }
      }
    }
  };
  A.pintar=g=>{
    for(const q of p){
      const x=q.x,y=q.y,b=seq[q.s];
      g.r(q.i*w+2,4,w-4,H-7,'#17103470');g.r(q.i*w+3,H-7,w-6,3,q.color);
      g.texto('J'+(q.i+1),x,15,q.color,10);
      const cara=()=>g.pj(q,x,y+17,24,q.destello>.1?'saltar':'idle',A.t);
      if(torre){
        g.r(x-22,158,44,8,q.borde);
        q.bloques.forEach(([pos,a],i)=>{
          g.r(x+pos-a/2,147-i*11,a,10,i%2?q.color:q.borde);
          g.r(x+pos-a/2,147-i*11,a,2,blanco);
        });
        const z=x+onda(q),alto=136-q.bloques.length*11;
        g.r(z-17,alto,34,10,oro);g.r(z-17,alto,34,2,blanco);continue;
      }
      if(caida){
        if(!q.ya)g.gema(x+meta(q),30+fase()*125,b.b===2?oro:blanco,6);
        g.r(x+q.pos-10,144,21,8,q.borde);g.r(x+q.pos-13,141,27,4,q.color);g.r(x+q.pos-6,152,12,2,oro);continue;
      }
      if(arco||seta){
        const v=x+meta(q),z=x+(arco?giro(q):q.pos);
        if(arco){g.bola(v,45,13,coral);g.disco(v,45,8,blanco);g.disco(v,45,4,oro);}
        else if(fase()<.38){g.r(v-12,105,24,5,tinta);g.disco(v,103,3,aqua);}
        else{g.r(v-6,103,13,11,blanco);g.disco(v,101,12,coral);g.r(v-12,104,25,5,tinta);g.r(v-5,94,4,4,blanco);}
        if(arco){g.linea(x,140,z,45,'#fae598aa');g.aro(z,45,8,q.color,2);}
        else{g.r(z-2,50,5,29,oro);g.r(z-10,75,21,10,q.color);}
        if(q.cd>.15)g.linea(x,140,z,arco?45:96,blanco,2);
        if(seta&&q.ya)g.texto(q.serie?'¡Bien!':'¡Otra vez!',x,32,oro);
        cara();continue;
      }
      cara();
      g.r(x-w*.36,119,w*.72,3,tinta);g.r(x-w*.36,119,w*.72*fase(),3,q.color);
      if(faros){
        const c=!listo()?tinta:b.c===0?coral:oro;
        g.bola(x,72,21,c);
        if(listo()&&b.c===0){g.linea(x-8,64,x+8,80,blanco,4);g.linea(x-8,80,x+8,64,blanco,4);}
        if(listo()&&b.c!==0)g.gema(x,72,aqua,8);
      }else if(tambor){
        g.disco(x,72,20,coral);g.aro(x,72,20,blanco,2);
        g.aro(x,72,40-fase()*29,oro,2);
      }else if(eco){
        g.texto(fase()<.24?'Mira':fase()<.45?'Espera':fase()<=.64?'¡Tú!':'Siguiente',x,34,blanco);
        g.r(x-27,73,54,3,oro);
        g.bola(x,97-41*Math.abs(Math.sin(circulo*fase())),7,fase()<.45?coral:aqua);
      }else if(martillo){
        g.r(x-9,29,18,82,tinta);g.r(x-8,110-L(q.contador*66,0,81),16,L(q.contador*66,0,81),q.color);
        g.r(x-16,40,32,14,'#ffdd5688');g.r(x-16,47,32,2,oro);
        if(!q.ya)g.texto(q.cargando?Math.abs(q.contador-.94)<.11?'¡Suelta!':'Carga':q.pulsado?'Suelta':'Mantén',x,128,oro,9);
      }else if(banco){
        g.texto(b.b===0?'¡Rayo!':'Cosecha',x,36,b.b===0?coral:aqua,10);
        g.gema(x,75,b.b===0?coral:oro,20);g.texto(q.contador,x,75,blanco,15);
      }else{
        const d=correcto(q),v=ninja?-d:d;
        if(guia){
          for(const s of [-1,1]){
            g.r(x+19*s-10,43,20,48,tinta);g.r(x+19*s-8,45,16,44,q.borde);
            if(v===s&&fase()<.32)g.gema(x+19*s,66,oro,7);
          }
          g.texto(fase()<.32?'Mira':fase()<.50?'Recuerda':q.direccion&&!q.ya?'Centra':'¡Elige!',x,101,blanco);
        }else if(color){
          g.bola(x,53,19,[coral,aqua,oro][d+1]);g.texto(['I','II','III'][d+1],x,53);
          for(let j=0;j<3;j++){g.bola(x+(j-1)*22,98,9,[coral,aqua,oro][j]);g.texto(['I','II','III'][j],x+(j-1)*22,98);}
        }else{
          g.linea(x-20*v,69,x+18*v,69,oro,4);
          g.linea(x+7*v,58,x+18*v,69,oro,4);g.linea(x+7*v,80,x+18*v,69,oro,4);
          g.texto(ninja?'Al revés':'Sigue',x,97,ninja?coral:aqua,10);
        }
      }
      if(q.ya)g.texto(q.serie?'¡Bien!':'Otra vez',x,108,q.serie?aqua:coral);
    }
  };
}
juego('cesta','Cestas flotantes','Mueve tu cesta bajo cada gema. Dorada vale tres y blanca uno. En el centro ganas uno extra.','Mueve la cesta','puerto',23,feria);
juego('torre','La torre de cedro','Suelta la viga sobre tu torre. Apóyala bien para mantener su anchura. Si cae, reconstruye.','Suelta','bosque',24,feria);
juego('arco','Arco del santuario','La mira cruza la diana. Dispara cuando llegue al centro dorado para ganar tres puntos.','Dispara','nieve',22,feria);
juego('setas','Sombreros rojos','Mueve el mazo sobre el brote azul y pulsa cuando la seta se abra. La rapidez suma.','Golpea','bosque',22,feria,'duelo');
juego('faros','Vigías del puerto','Pulsa solo al ver la gema en el farol. Si hay una cruz o está apagado, espera. La rapidez suma.','Enciende','puerto',22,feria);
juego('campanas','Fuerza de bronce','Mantén para subir el nivel y suelta en el centro dorado. Un intento por tanda.','Carga','alba',24,feria);
juego('pulso','Gran tambor del río','Cuando el aro dorado coincida con el tambor, toca una vez. El golpe exacto vale tres.','Toca','noche',23,feria);
juego('fuegos','Código del cielo','Elige la esfera indicada. Izquierda para I, arriba para II, derecha para III. Centra la palanca entre señales.','Elige','noche',24,feria);
juego('espejos','El espejo del zorro','Mueve la palanca al lado contrario de la flecha. Vuelve al centro antes de la siguiente señal.','Invierte','alba',21,feria,'duelo');
juego('bancos','La cosecha y el rayo','Guarda antes de que termine el aviso rojo. Si guardas tres o más gemas juntas ganas dos extra.','Guarda','jade',25,feria);
juego('eco','Dos ecos','Respeta el primer salto rojo. Toca al empezar el segundo salto, justo cuando aparece «¡Tú!».','Responde','cosmos',21,feria,'duelo');
juego('sendas','Mensajes del monte','Recuerda en qué puerta apareció la gema. Cuando leas «¡Elige!», señala izquierda o derecha.','Sigue','bosque',21,feria);
})(K.games.FZ_ARCADE);
