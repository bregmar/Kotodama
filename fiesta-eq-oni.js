// Festival de las máscaras. Física a paso fijo y entradas de mando, tacto y CPU por el mismo camino.
(() => {
'use strict';
const G=K.games, registro=G.FZ_TEAM, paso=1/60, tau=Math.PI*2;
const limitar=(v,a,b)=>Math.min(b,Math.max(a,v));
const jugadores=['neko','kitsune','kappa','kodama'];
const colores=['#f64760','#308bfa','#f6ae29','#29bd90'];
const modos=['estatuas','esquinas','temari','guino'];
const nombres=['La mirada del oni','Cuatro faroles','Temari del trueno','El guiño secreto'];
const claves=['ojo','flor','bola','luna'];
const textos=[
  ['Si uno llega al santuario en 20 s, gana el equipo.','Mantén para correr. Suelta al ver el aviso dorado.','El oni pulsa para mirar. Quien se mueva en rojo retrocede.'],
  ['Elige norte, sur, este u oeste en secreto.','Mueve la palanca hacia un farol y confirma. No se ve tu elección.','El oni suma una captura por cada coincidencia en cinco noches.'],
  ['El oni apunta con la palanca y lanza bolas de seda.','Muévete de lado y pulsa para esquivar.','El equipo gana si resiste 22 s.'],
  ['Solo mira tu papel. Los demás apartan la vista.','Elige a alguien con la palanca y pulsa para guiñar o acusar.','Un ojo cerrado delata al oni. Cada detective tiene una acusación.']
];
const instrucciones=[
  [['Corredores','Que uno llegue al torii en 20 s.','Corre mientras el oni dé la espalda.','CORRER','Mantén para avanzar. Suelta en dorado.'],
   ['Oni del monte','Impide que lleguen al torii.','Espera a que empiecen a correr.','MIRAR','Pulsa para girarte. Si corren en rojo, retroceden.']],
  [['Viajeros','Evita el farol del oni.','Elige una dirección en secreto.','ELEGIR','Confirma antes de que suene la campana.'],
   ['Oni del bosque','Adivina dónde se esconden.','Elige un farol con la palanca.','BUSCAR','Cada coincidencia suma una captura.']],
  [['Equilibristas','Resistan juntos durante 22 s.','Muévete a izquierda y derecha.','SALTO','Pulsa justo antes del impacto.'],
   ['Oni del trueno','Acierta con las bolas de seda.','Apunta a izquierda y derecha.','LANZAR','Apunta por delante de tus rivales.']]
];
const pistas=['El aviso dorado te da tiempo para frenar.','Cambia de farol para despistar al oni.','Las bolas rebotan contra los laterales.','Un parpadeo normal cierra los dos ojos.'];
const roles=['Mirar o correr','Elegir farol','Lanzar o saltar','Guiñar o acusar'];
const trad=s=>window.KFJ?.en && window.KFJ.tr ? window.KFJ.tr(s) : s;

const libre=(s,a)=>a[Math.floor(s.azar()*a.length)];
const direccion=(x,y)=>Math.max(Math.abs(x),Math.abs(y))<.38?-1:Math.abs(x)>Math.abs(y)?(x<0?0:2):(y<0?1:3);
const lugar=(i,n)=>n===2?[0,2][i]:i;
const vecinos=s=>s.ps.filter(p=>p.i!==s.oni&&!p.fuera);
function iniciar(k,pl,teams,azar=Math.random){
  const modo=modos.indexOf(k),oni=teams[1][0],m=pl.length-1;
  const ps=pl.map((p,i)=>({i,nombre:p.name||'J'+(i+1),pj:p.c?.pj||jugadores[i],
    cpu:G.FZ_CPU?.(p)??(p.kind==='human'?0:1+(p.lvl??1)),x:.5,y:.5,
    dir:-1,eleccion:-1,dx:0,accion:false,listo:false,cd:0,aire:0,aturdido:0,brillo:0,
    fuera:false,voto:true,gesto:'atento',espera:0,tiempo:0}));
  const s={k,modo,ps,oni,azar,m,t:0,fase:'inicio',reloj:2.35,ronda:0,
    limite:[20,5,22,m][modo],meta:[1,Math.max(2,Math.round(m*1.35)),m*2,m][modo],
    puntos:0,win:null,bolas:[],cambio:0,mirada:0,senal:0,
    humanos:ps.filter(p=>!p.cpu).map(p=>p.i),turno:0,ver:false,evento:()=>{}};
  vecinos(s).forEach((p,j)=>{p.x=(j+1)/(m+1);p.y=modo===0?0:.76;});
  ps[oni].y=.12;
  if(modo===3&&s.humanos.length){s.fase='papel';s.reloj=10;}
  return s;
}
function cambiar(s,fase,d){
  s.fase=fase;s.reloj=d;s.cambio=s.t;
  for(const p of s.ps){p.listo=false;p.accion=false;p.dir=p.eleccion=-1;p.tiempo=0;}
}
function efecto(s,p,bueno){
  p.gesto=bueno?'alegria':'susto';p.brillo=.68;
  s.evento(p.i,bueno);
}
function final(s,win){
  if(s.win!==null)return;
  s.win=win;cambiar(s,'final',1.85);
  for(const p of s.ps){
    const gana=(p.i===s.oni)===(win===1);
    p.gesto=gana?'triunfo':'pena';p.brillo=gana?1.7:0;
  }
  s.evento(win?s.oni:s.ps.find(p=>p.i!==s.oni).i,true,true);
}
function resultado(s){
  const win=s.win??-1;
  return {win,sc:win<0?[0,0]:[1-win,win]};
}
function orientar(s,i,x,y){
  const p=s.ps[i];if(!p||p.fuera||s.win!==null)return;
  p.dx=limitar(x,-1,1);
  const dir=direccion(x,y);
  if(dir>=0&&!p.listo)p.dir=dir;
}
function siguientePapel(s){
  s.ver=false;
  if(++s.turno>=s.humanos.length)cambiar(s,'inicio',2.1);
  else cambiar(s,'papel',10);
}
function accion(s,i,baja){
  const p=s.ps[i];if(!p||p.fuera||s.win!==null)return;
  if(s.fase==='papel'){
    if(s.humanos[s.turno]!==i)return;
    if(baja&&s.t-s.cambio>.35){s.ver=true;s.reloj=3.5;}
    if(!baja&&s.ver){s.ver=false;cambiar(s,'ocultar',.55);}
    return;
  }
  if(s.fase!=='jugar'||p.accion===baja)return;
  p.accion=baja;
  if(!baja||p.listo)return;
  const solo=i===s.oni;
  if(s.modo===0){
    if(solo&&!p.cd){s.senal=.43;s.mirada=0;p.cd=2.13;}
  }else if(s.modo===2){
    if(p.cd)return;
    if(solo){
      const a=(p.x-.5)*2.12;
      s.bolas.push({x:.5,y:.16,vx:a*.69,vy:.69,giro:0});
      p.cd=s.m===2?1.16:.92;
    }else{p.aire=.54;p.cd=1.15;}
  }else{
    if(p.dir<0)return;
    const destino=s.modo===1?p.dir:s.ps.find(q=>lugar(q.i,s.ps.length)===p.dir)?.i;
    if(s.modo===3&&!solo&&vecinos(s).length===1&&s.m>1&&s.guino<0)return;
    if(s.modo===3&&(destino==null||destino===i||s.ps[destino].fuera||(!solo&&!p.voto)))return;
    p.eleccion=destino;p.listo=true;
    // El momento del guiño lo decide el jugador. En pantalla no hay cursor ni sonido que delate la dirección.
    if(s.modo===3&&solo){s.guino=s.t;s.victima=destino;s.reloj=vecinos(s).length===1&&s.m>1?.85:Math.min(2.6,Math.max(1.7,s.reloj));}
  }
}
function empezar(s){
  s.ronda++;
  cambiar(s,'jugar',s.modo===1?4.2:s.modo===3?6.6:s.limite);
  s.guino=-10;s.victima=-1;s.acusador=-1;
  for(const p of s.ps){
    p.espera=.46+s.azar()*.65;
    if(s.modo===3){
      p.parpadeo=.9+s.azar()*3.2;
      p.reaccion=.34+s.azar()*.79;
      p.percibe=s.azar();
    }
    if(s.modo===1){
      // La IA memoriza su elección antes de ver las de los demás.
      p.objetivo=Math.floor(s.azar()*4);
    }
  }
}
function maquina(s,p,dt){
  if(!p.cpu||p.fuera||p.listo)return;
  const solo=p.i===s.oni,n=p.cpu;
  p.espera-=dt;
  if(s.modo===0){
    if(solo){
      if(p.espera<=0&&!p.cd){
        accion(s,p.i,false);accion(s,p.i,true);p.espera=2.40+s.azar()*1.5;
      }
    }else{
      if(s.senal||s.mirada){
        if(!p.alerta){p.alerta=true;p.espera=.18+s.azar()*(.49-.025*n);}
        if(p.espera<=0)accion(s,p.i,false);
      }else{
        if(p.alerta){p.alerta=false;p.espera=.22+s.azar()*.34;}
        if(p.espera<=0)accion(s,p.i,true);
      }
    }
  }else if(s.modo===2){
    if(p.espera>0)return;
    p.espera=.41-.067*n+s.azar()*.10;
    if(solo){
      if(!p.cd){
        const rivales=vecinos(s),q=libre(s,rivales);
        p.x=limitar(.5+(q.x-.5)/1.27+(s.azar()-.5)*(.47-.078*n),.05,.95);
        accion(s,p.i,false);accion(s,p.i,true);
      }
    }else{
      const b=s.bolas.find(b=>b.y>.32&&b.y<.76&&Math.abs(b.x+b.vx*(.76-b.y)/b.vy-p.x)<.14);
      if(b){
        if(b.y>.43&&s.azar()<.37+.065*n){accion(s,p.i,false);accion(s,p.i,true);}
        p.dx=(b.x>p.x?-1:1)*(s.azar()>.48?1:-1);
      }else p.dx=s.azar()*1.6-.8;
    }
  }else if(s.modo===1&&p.espera<=0){
    p.dir=p.objetivo;accion(s,p.i,true);
  }else if(s.modo===3){
    if(solo&&p.espera<=-.5){
      p.dir=lugar(libre(s,vecinos(s)).i,s.ps.length);accion(s,p.i,true);
    }else if(!solo&&p.voto&&s.guino>=0&&s.t-s.guino>=p.reaccion){
      // Solo reconocer un guiño después de que se haya visto. No inspeccionar el objetivo.
      if(p.percibe<(s.m===3?.079+.026*n:.14+.041*n)){p.dir=lugar(s.oni,s.ps.length);accion(s,p.i,true);}
      else if(p.percibe>.84){
        const otros=s.ps.filter(q=>q.i!==s.oni&&q!==p&&!q.fuera);
        if(otros.length){p.dir=lugar(libre(s,otros).i,s.ps.length);accion(s,p.i,true);}
      }
    }
  }
}
function resolver(s){
  const solo=s.ps[s.oni],otros=vecinos(s);
  if(s.modo===1){
    const elegida=solo.eleccion;
    s.aciertos=0;
    for(const p of otros){
      const visto=p.eleccion<0||p.eleccion===elegida;
      if(visto&&elegida>=0){s.aciertos++;s.puntos++;}
      efecto(s,p,!visto||elegida<0);
    }
    efecto(s,solo,s.aciertos>0);cambiarVista(s,1.55);
  }else{
    for(const p of otros)if(p.listo){
      p.voto=false;
      if(p.eleccion===s.oni){s.acusador=p.i;final(s,0);return;}
    }
    if(s.victima<0){final(s,0);return;}
    const q=s.ps[s.victima];q.fuera=true;efecto(s,q,false);s.puntos++;
    if(s.puntos>=s.m){final(s,1);return;}
    cambiarVista(s,1.6);
  }
}
function cambiarVista(s,d){s.fase='mostrar';s.reloj=d;s.cambio=s.t;}
function avanzar(s,dt=paso){
  if(s.fin)return;
  s.t+=dt;s.reloj=Math.max(0,s.reloj-dt);
  for(const p of s.ps){
    for(const k of ['aire','cd','aturdido','brillo'])p[k]=Math.max(0,p[k]-dt);
    if(!p.brillo&&s.win===null)p.gesto=p.fuera?'pena':'atento';
  }
  if(s.fase==='final'){if(!s.reloj)s.fin=true;return;}
  if(s.fase==='papel'){if(!s.reloj)siguientePapel(s);return;}
  if(s.fase==='ocultar'){if(!s.reloj)siguientePapel(s);return;}
  if(s.fase==='inicio'){if(!s.reloj)empezar(s);return;}
  if(s.fase==='mostrar'){
    if(!s.reloj){
      if(s.modo===1&&(s.ronda===5||s.puntos>=s.meta))final(s,+(s.puntos>=s.meta));
      else empezar(s);
    }
    return;
  }
  for(const p of s.ps)maquina(s,p,dt);
  if(s.modo===0){
    if(s.senal>0){s.senal=Math.max(0,s.senal-dt);if(!s.senal)s.mirada=.78;}
    else s.mirada=Math.max(0,s.mirada-dt);
    for(const p of vecinos(s)){
      if(p.aturdido||!p.accion)continue;
      if(s.mirada){
        p.y=Math.max(0,p.y-.108);p.aturdido=.82;s.puntos++;efecto(s,p,false);efecto(s,s.ps[s.oni],true);
      }else p.y=Math.min(1,p.y+dt/(s.m===2?9.65:9.9));
      if(p.y>=1){final(s,0);return;}
    }
    if(!s.reloj)final(s,1);
  }else if(s.modo===1){
    if(!s.reloj||s.ps.every(p=>p.listo)&&s.t-s.cambio>1.35)resolver(s);
  }else if(s.modo===2){
    for(const p of s.ps)if(!p.aturdido)p.x=limitar(p.x+p.dx*dt*(p.i===s.oni?1.05:.58),.055,.945);
    for(let j=s.bolas.length-1;j>=0;j--){
      const b=s.bolas[j];b.x+=b.vx*dt;b.y+=b.vy*dt;b.giro+=dt*8;
      if(b.x<.02||b.x>.98){b.x=limitar(b.x,.02,.98);b.vx*=-1;b.rebote=.22;}else if(b.rebote)b.rebote=Math.max(0,b.rebote-dt);
      for(const p of vecinos(s)){
        if(p.aturdido||p.aire>.04&&p.aire<.49||Math.hypot(p.x-b.x,p.y-b.y)>.08)continue;
        p.aturdido=.86;s.puntos++;efecto(s,p,false);efecto(s,s.ps[s.oni],true);b.y=2;break;
      }
      if(b.y>1)s.bolas.splice(j,1);
    }
    if(s.puntos>=s.meta||!s.reloj)final(s,+(s.puntos>=s.meta));
  }else if(!s.reloj)resolver(s);
}
G.FZ_MASCARAS={iniciar,orientar,accion,avanzar,resultado,paso,modos,nombres,claves,textos,instrucciones,pistas,roles,trad,lugar};
})();
