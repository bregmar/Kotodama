// Dos juegos de un botón. Cada señal depende del paso fijo, incluso en la
// demostración y al repetir una partida. El pintor nunca decide el resultado.
const idiomaTV=(es,en)=>window.KFJ&&window.KFJ.en?en:es;
function festivalTV(A){
  const {p,n}=A,w=W/n;
  for(const q of p){
    q.x=(q.i+.5)*w;q.y=155;q.bloques=[];q.serie=0;q.reaccion=-10;
  }
  function puntuar(q,v,y){
    q.serie=v>0?q.serie+1:0;q.reaccion=A.t;q.exito=v>0;q.atento=false;
    if(v>0){
      A.sumar(q,v,q.x+24,150,q.x,y);
      A.efecto(q.x,y,v>=3?oro:aqua,'onda',v>=3?27:18);
    }else{
      q.racha=0;q.fallo=A.t;
      A.son('mal',q,1,.44);A.efecto(q.x,y,coral,'onda',12);
    }
  }
  function marco(g,q,tiempo,resto,aviso,tono){
    const {r,texto}=g,x=q.x,a=x-w/2;
    r(a+1,2,w-2,H-4,'#10133050');
    r(a+2,3,w-4,2,q.borde);r(a+2,181,w-4,3,q.color);
    r(x-17,6,34,16,tinta);r(x-15,7,30,1,q.color);
    texto('J'+(q.i+1),x,14,q.color,10);
    const d=Math.min(109,w-10);
    r(x-d/2-1,112,d+2,5,tinta);r(x-d/2,113,d*L(resto,0,1),3,q.color);
    r(x-d/2,119,d,14,'#14102af0');texto(aviso,x,126,tono,10,d-3);
    const gesto=tiempo-q.reaccion<.48?q.exito?'ganar':'perder':q.cargando?'correr':'idle';
    g.pj(q,x,178,37,gesto,A.reducido?0:tiempo);
  }
  return {puntuar,marco,w};
}
function ecoTV(A){
  const {p,ficha}=A,{puntuar,marco}=festivalTV(A);
  // Dos rondas de ensayo sencillo, después se alternan llamadas simples
  // y dobles con distintas separaciones. La llamada y la respuesta son iguales.
  const duracion=ficha.segs/9,partitura=Array.from({length:9},(_,k)=>{
    const doble=k>=2&&(k===2||k===8||k%2===0||k===5&&A.dado(2));
    const pausa=k<2?.42:[.38,.46,.54][A.dado(3)];
    const inicio=k<2?1.1:[1.04,1.18,1.24][A.dado(3)];
    return {llamada:doble?[.18,.18+pausa]:[.18],golpes:doble?[inicio,inicio+pausa]:[inicio]};
  });
  let pasada=-1,t=0,el,voz=0,toque=0;
  const margen=.32;
  function entra(k){
    pasada=k;el=partitura[k];voz=0;toque=0;
    for(const q of p){q.s=k;q.sig=0;q.aciertos=0;q.estado=[];q.respuesta='';q.ya=false;}
  }
  entra(0);
  A.ai=q=>{
    if(q.ya||q.pulsado)return {};
    // La CPU espera la misma luz que el jugador y también tiene que soltar.
    return {a:t>=el.golpes[q.sig]+.12-.035*q.nivel};
  };
  A.paso=()=>{
    const k=Math.min(8,Math.floor(A.t/duracion));
    if(k!==pasada)entra(k);
    t=A.t-k*duracion;
    if(voz<el.llamada.length&&t>=el.llamada[voz]){
      A.son('burbuja',null,.84+voz*.24,.77);voz++;
    }
    if(toque<el.golpes.length&&t>=el.golpes[toque]){
      A.son('tic',null,1.08+toque*.26,.66);toque++;
    }
    for(const q of p){
      const d=t-el.golpes[q.sig];
      q.atento=!q.ya&&d>=-.25;
      if(q.ya)continue;
      // No heredar una pulsación de la tanda anterior. Pulsar antes
      // de la señal bloquea ese intento, sin castigar el segundo.
      if(d>margen||q.pulso&&t>.12){
        const bien=d>=-1e-6&&d<=margen,perfecto=bien&&d<=.19;
        q.estado[q.sig]=bien?1:-1;q.sig++;
        if(bien)q.aciertos++;
        q.ya=q.sig===el.golpes.length;
        const pareja=q.ya&&q.aciertos===2;
        const v=bien?(perfecto?3:2)+(pareja?1:0):0;
        q.respuesta=pareja?idiomaTV('¡En pareja!','Twin echo!'):bien?perfecto?idiomaTV('¡Justo!','Perfect!'):idiomaTV('¡Bien!','Good!'):
          d<0?idiomaTV('Muy pronto','Too soon'):idiomaTV('Se fue','Missed');
        puntuar(q,v,74);
      }
    }
  };
  A.pintar=g=>{
    const {r,disco,aro,texto}=g;
    const doble=el.golpes.length===2;
    for(const q of p){
      const x=q.x,d=t-el.golpes[q.sig],listo=!q.ya&&d>=-1e-6&&d<=margen;
      const mensaje=q.ya?q.respuesta:listo?(q.sig?idiomaTV('¡Otra vez!','Again!'):idiomaTV('¡Tú!','Go!')):
        A.t-q.reaccion<.24?q.respuesta:t<el.golpes[0]-.27?idiomaTV('Escucha','Listen'):idiomaTV('Prepárate','Ready');
      marco(g,q,A.t,1-t/duracion,mensaje,listo?aqua:q.ya&&!q.exito?coral:blanco);
      texto(doble?idiomaTV('Dos toques','Two taps'):idiomaTV('Un toque','One tap'),x,32,oro,11);
      for(let i=0;i<el.golpes.length;i++){
        const u=x+(doble?i?25:-25:0),v=t-el.llamada[i],m=t-el.golpes[i];
        const guia=v>=0&&v<.31,ahora=listo&&q.sig===i,estado=q.estado[i];
        const salto=A.reducido?0:guia?Math.sin(v/.31*Math.PI):ahora?Math.sin(m/margen*Math.PI):0;
        const y=75-Math.round(salto*12),col=estado?estado>0?oro:'#844665':ahora?aqua:guia?coral:'#6674bb';
        r(u-17,91,35,6,tinta);r(u-16,91,33,3,col);
        if(guia||ahora)aro(u,72,A.reducido?20:19+4*salto,col);
        for(const s of [-1,1]){
          r(u+s*5-3,y-20,6,15,tinta);r(u+s*5-2,y-19,4,14,col);
          r(u+s*5-1,y-17,2,8,blanco);
        }
        disco(u,y,13,tinta);disco(u,y,11,col);disco(u,y+2,8,blanco);
        for(const s of [-1,1]){
          r(u+s*4-1,y-2,2,estado<0?1:4,tinta);r(u+s*6-1,y+3,3,1,coral);
        }
        r(u-1,y+3,3,2,tinta);
        texto(estado?estado>0?'+':'×':String(i+1),u,103,col,11);
      }
    }
  };
}
function bronceTV(A){
  const {p,ficha}=A,{puntuar,marco}=festivalTV(A);
  const duracion=ficha.segs/8;
  const metas=Array.from({length:8},(_,i)=>i<2?.83:[.61,.79,.96][A.dado(3)]);
  let ronda=-1,t=0,meta=metas[0];
  const ancho=.165;
  function resolver(q,v,mensaje){
    q.ya=true;q.respuesta=mensaje;q.cargando=false;q.rebota=false;q.reserva=0;puntuar(q,v,48);
  }
  function entra(k){
    ronda=k;meta=metas[k];
    for(const q of p){
      q.ya=false;q.reserva=0;q.cargando=false;q.contador=0;q.s=k;q.suelta=0;
      q.rebota=false;q.respuesta='';q.apuesta=false;
    }
  }
  entra(0);
  A.ai=q=>{
    if(q.ya)return {};
    if(q.reserva)return {a:q.apuesta&&t-q.suelta>=.56-q.nivel*.025&&q.rebota&&!q.pulsado};
    return {a:t<1.46&&(!q.cargando||q.contador<meta-.085)};
  };
  A.paso=dt=>{
    const k=Math.min(7,Math.floor(A.t/duracion));
    if(k!==ronda)entra(k);
    t=A.t-k*duracion;
    for(const q of p){
      if(q.ya)continue;
      if(q.reserva){
        const u=t-q.suelta;
        q.rebota=u>=.45&&u<=.45+2*ancho;
        q.atento=q.rebota;
        if(q.pulso){
          const bien=q.rebota;
          resolver(q,q.reserva+(bien?2:-1),bien?idiomaTV('¡Doble golpe!','Encore!'):idiomaTV('Falló el extra','Missed bonus'));
          if(bien)A.son('campana',q,1.44,.56);
        }else if(u>=1)resolver(q,q.reserva,idiomaTV('¡Guardado!','Banked!'));
        continue;
      }
      if(q.pulso&&t<1.78)q.cargando=true;
      if(q.cargando&&q.pulsado)q.contador+=dt;
      q.atento=q.cargando&&Math.abs(q.contador-meta)<=.3;
      if(q.cargando&&!q.pulsado&&t<1.8){
        q.cargando=false;
        const e=Math.abs(q.contador-meta);
        if(e>.30){resolver(q,0,idiomaTV('Otra vez','Try again'));continue;}
        q.suelta=t;q.reserva=e<=.14?3:1;
        q.apuesta=A.azar()<.48+q.nivel*.13;
        A.son('campana',q,q.reserva===3?1.18:.88,.67);
        A.efecto(q.x,40,oro,'onda',18);
      }else if(t>=1.8)resolver(q,0,idiomaTV('Se fue','Missed'));
    }
  };
  A.pintar=g=>{
    const {r,disco,linea,texto}=g;
    for(const q of p){
      const x=q.x,h=L(q.contador,0,1.28)*51;
      const d=Math.abs(q.contador-meta),u=t-q.suelta;
      const mensaje=q.ya?q.respuesta:q.reserva?q.rebota?idiomaTV('¡Toca! +2','Tap! +2'):idiomaTV('Espera','Wait'):
        q.pulsado&&!q.cargando?idiomaTV('Suelta','Release'):q.cargando?d<=.14?idiomaTV('¡Suelta!','Let go!'):q.contador>meta?idiomaTV('Pasaste','Too far'):idiomaTV('Carga','Charge'):idiomaTV('Mantén','Hold');
      marco(g,q,A.t,q.reserva?1-u:1-t/1.8,mensaje,q.reserva&&q.rebota||q.cargando&&d<=.14?oro:blanco);
      const z=q.reserva&&!A.reducido?Math.sin(u*18)*4*(1-u):0;
      for(const s of [-1,1]){
        r(x+s*23-2,29,5,82,'#4e233e');r(x+s*23-1,30,2,80,'#e75d41');
        for(let i=0;i<5;i++)r(x+s*23-2,32+i*18,5,2,oro);
      }
      r(x-29,24,59,6,tinta);r(x-28,25,57,2,'#d96b42');
      disco(x+z,37,9,tinta);disco(x+z,37,8,'#ad5a36');
      r(x+z-9,36,19,7,'#d17f41');r(x+z-10,42,21,3,'#693b38');
      r(x+z-10,42,21,1,oro);r(x+z-5,32,2,8,'#fff0a8');
      for(const j of [-2,1,4])r(x+z+j,37,2,3,'#843f35');
      if(q.reserva){
        texto(idiomaTV('Reserva ','Keep ')+q.reserva,x,55,blanco,9);
        r(x-21,68,43,10,tinta);r(x-20,70,41,6,'#876080');
        const a=x+40*(.45-.5);
        r(a,68,40*ancho*2,10,oro);r(x-1+40*(u-.5),65,3,16,blanco);
        texto(idiomaTV('Si fallas −1','Miss costs 1'),x,94,coral,9);
      }else{
        r(x-11,44,23,67,tinta);r(x-8,109-h,17,h,q.color);
        r(x-11,109-51*(meta+.30),23,51*.6,'#91e3ae66');
        r(x-14,109-51*(meta+.14),29,51*.28,'#ffd13c');
        r(x-14,109-51*meta,29,1,'#fff2a9');r(x-12,109-h,25,2,blanco);
        linea(x-8,108-h,x+8,108-h,tinta);
      }
    }
  };
}
