// Cada columna conserva su propio reloj. Todos reciben las mismas secuencias de la semilla.
function puertasTV(A){
  const tr=idiomaTV,dx=[0,1,0,-1],dy=[-1,0,1,0],ancho=W/A.n;
  const mensajes=[],lapso=.71;
  let sec=[];
  for(let k=0;k<18;k++){
    if(k>=6)sec=[];
    const largo=Math.min(6,k+1);
    while(sec.length<largo)sec.push(A.dado(4));
    mensajes.push(sec.slice());
  }
  const iniciar=q=>{
    q.serie=mensajes[Math.min(mensajes.length-1,q.nivelPuerta)];
    q.fase='mira';q.reloj=0;q.index=0;q.encendida=-1;q.error=-1;
    q.luz=0;q.ultima=-1;q.espera=.34;q.soltar=false;
  };
  for(const q of A.p){
    q.x=(q.i+.5)*ancho;q.y=98;q.nivelPuerta=0;iniciar(q);
  }
  A.ai=q=>{
    if(q.fase!=='repite'||q.espera>0||q.soltar)return {};
    const fallo=A.azar()<[.18,.105,.055][q.nivel]+.022*(q.serie.length-1);
    const i=(q.serie[q.index]+(fallo?1+A.dado(3):0))%4;
    return {x:dx[i],y:dy[i]};
  };
  A.paso=dt=>{
    for(const q of A.p){
      q.reloj+=dt;q.luz=Math.max(0,q.luz-dt);
      const x=Math.abs(q.dx),y=Math.abs(q.dy);
      // Histeresis para la palanca. Una diagonal ambigua no agota el intento.
      const dir=Math.max(x,y)<.28?-1:Math.max(x,y)<.54||Math.abs(x-y)<.14?-2:
        x>y?(q.dx>0?1:3):(q.dy>0?2:0);
      const antes=q.ultima;
      if(dir!==-2)q.ultima=dir;
      if(q.fase==='mira'){
        const tiempo=q.reloj-.36,k=Math.floor(tiempo/lapso);
        const luz=k>=0&&k<q.serie.length&&tiempo-k*lapso<.49?q.serie[k]:-1;
        if(luz>=0&&luz!==q.encendida)A.son('madera',q,.87+.13*luz,.48/A.n);
        q.encendida=luz;q.pista=k;
        if(k>=q.serie.length){q.fase='repite';q.reloj=0;q.soltar=dir!==-1;}
      }else if(q.fase==='bien'||q.fase==='fallo'){
        if(q.reloj>=(q.fase==='bien'?.6:2))iniciar(q);
      }else{
        q.espera=Math.max(0,q.espera-dt);
        if(dir===-1){q.soltar=false;continue;}
        if(dir<0||q.soltar||dir===antes)continue;
        q.espera=.19;q.luz=.21;q.encendida=dir;
        if(dir!==q.serie[q.index]){
          q.error=dir;q.fase='fallo';q.reloj=0;
          A.son('mal',q,.94,.61);A.efecto(q.x,q.y,coral,'onda',15);
          continue;
        }
        q.index++;
        if(q.index===q.serie.length){
          q.fase='bien';q.reloj=0;q.nivelPuerta++;
          A.sumar(q,1,q.x,55,q.x,q.y);A.son('perfecto',q,1.11,.64);
          A.efecto(q.x,q.y,oro,'luz',19);
        }else A.son('moneda',q,.9+q.index*.078,.45);
      }
    }
  };
  A.pintar=g=>{
    const {r,texto,linea}=g;
    for(const q of A.p){
      const x=Math.round(q.x),y=94,mira=q.fase==='mira',mal=q.fase==='fallo',bien=q.fase==='bien';
      const acento=mal?coral:bien?aqua:mira?oro:blanco;
      const instruccion=mal?tr('Espera ','Wait ')+Math.ceil(2-q.reloj):bien?tr('¡Bien!','Nice!'):mira?tr('Mira','Watch'):tr('Repite','Repeat');
      const d=Math.min(38,Math.floor(ancho/2)-13),n=q.serie.length;
      r(x-ancho/2+2,2,ancho-4,25,'#170f32df');r(x-ancho/2+2,2,ancho-4,2,q.color);
      texto(instruccion,x,13,acento,11,ancho-7);
      for(let j=0;j<n;j++){
        const u=x+(j-(n-1)/2)*10;
        r(u-4,21,8,4,tinta);
        r(u-3,21,6,3,mira&&j===q.pista?oro:j<q.index?aqua:mal&&j===q.index?coral:'#766e99');
      }
      for(let k=0;k<4;k++){
        const X=x+dx[k]*d,Y=y+dy[k]*39,ilumina=bien||((mira||q.luz>0)&&q.encendida===k&&!mal);
        const marco=mal&&q.error===k?coral:ilumina?oro:'#bf4450';
        r(X-11,Y-12,23,28,tinta);r(X-8,Y-9,17,21,ilumina?'#ffe975':'#292650');
        r(X-11,Y+12,23,3,'#916386');r(X-9,Y+12,19,1,acento);
        for(const h of [-1,1]){
          r(X+h*9-1,Y-10,3,23,marco);r(X+h*9,Y-10,1,20,ilumina?blanco:'#f57e56');
          r(X+h*9-1,Y+9,3,4,'#2b2141');
        }
        r(X-12,Y-13,25,4,marco);r(X-12,Y-16,25,4,tinta);
        r(X-12,Y-15,25,1,ilumina?blanco:'#8892bf');r(X-3,Y-13,7,5,tinta);r(X-2,Y-12,5,3,oro);
        if(ilumina){
          g.gema(X,Y,oro,6);g.luz(X+6,Y-6,blanco,3);
        }else if(mal&&q.error===k){
          for(const h of [-1,1])linea(X-4,Y+h*4,X+4,Y-h*4,coral,2);
        }else{
          const a=dx[k],b=dy[k],c=mira?'#9082ab':blanco;
          linea(X-a*4,Y-b*4,X+a*4,Y+b*4,c,2);
          for(const h of [-1,1])linea(X+a*4,Y+b*4,X+h*b*4,Y+h*a*4,c,2);
        }
      }
      const t=A.reducido?0:A.t;
      g.pj(q,x,y+13,Math.min(29,d+1),mal?'perder':bien?'ganar':'idle',t);
      if(mal)for(let k=0;k<3;k++)g.luz(x+10*Math.sin(k*2.094+t*5),y-15+2*Math.cos(k*2.094+t*5),oro,2);
      r(x-28,159,57,20,tinta);r(x-28,178,57,2,q.color);
      texto((q.i+1)+'P   '+q.puntos,x,169,q.color,12);
    }
  };
}
juego('sendas',idiomaTV('Mensajes del monte','Mountain Messages'),
  idiomaTV('Mira la gema. Al ver «Repite», marca las direcciones en orden con la cruceta. Cada serie vale 1. Fallar te detiene 2 s. Gana quien complete más.',
           'Watch the gem. On Repeat, press the D-pad directions in order. Each sequence scores 1. A miss stuns you for 2s. Complete the most to win.'),
  idiomaTV('Repite','Repeat'),'bosque',35,puertasTV);
