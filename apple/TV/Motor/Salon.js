// Fiesta Japón. Este programa local se ejecuta en JavaScriptCore.
// El reloj de simulación es independiente de la frecuencia de la pantalla.
var SalonTV = (() => {
  'use strict';
  const R=K.games.FZ_ARCADE, F=K.games.FZ_PIXEL, T=RutaTV;
  const W=448,H=252, pantalla=PincelTV.crear(W,H), ctx=pantalla.getContext('2d');
  const g=R.pincel(ctx), {r,disco,linea,luz,texto:txt}=g;
  const tinta='#171639', azul='#2b2963', claro='#a8d8ff', oro='#ffdb82', papel='#fff7df',
    menta='#60f1cf', rosa='#ff8b95', borde='#65569c', blanco='#fffefa';
  const elenco=['neko','kitsune','kappa','tengu','ryu','hakuryu','raijin','tanuki','komaun',
    'komaa','inoshishi','zumian','geisha','kodama','grulla','fenix','samurai','monje'];
  const nombres=['Neko','Kitsune','Kappa','Tengu','Ryu','Hakuryu','Raijin','Tanuki','Komaun',
    'Komaa','Inoshishi','Zumian','Geisha','Kodama','Grulla','Fénix','Samurái','Monje'];
  const catalogo=R.lista.filter(f=>f.modo==='todos'&&f.max===4).map(f=>f.id);
  const estado={pixels:pantalla.pixels,margen:0,sonido:0,inicio:true,guardar:false};
  const colores=R.colores;
  let ingles=false, sonido=true, reducido=false, nivel=1, margen=0, margenAnt=0;
  let pagina='inicio', t=0, reloj=0, menu=0, opcion=0, bloqueo=false, pulsado=false, direccion=0,
    repetir=0, juego=0, plazas=2, humanos=1, asiento=0, actor=0, elegidos=[], ruta=null, guardada=null,
    antes='', volver='', partida=null, mesa, fondo, pincel, puntos=[], ganadores=[], premios=[], semilla=0,
    resultados=[], conectado=1, faltan=false, nuevo=false, libre=true;
  const L=(es,en)=>ingles?en:es;
  const nombre=id=>{
    if(ingles)return ({grulla:'Crane',fenix:'Phoenix',samurai:'Samurai',monje:'Monk'})[id]||nombres[elenco.indexOf(id)];
    return nombres[elenco.indexOf(id)];
  };
  const jug=i=>i>=humanos?'CPU '+(i+1):L('J','P')+(i+1);
  const ficha=()=>IdiomasTV.ficha(R.lista[juego],ingles);
  const aleatorio=()=>Math.floor(Math.random()*4294967296);
  const tono=f=>{if(sonido)estado.sonido=f;};
  function ir(p){
    pagina=p;t=0;opcion=0;direccion=0;repetir=0;bloqueo=true;
  }
  function guardar(){
    return JSON.stringify({ingles,sonido,nivel,margen:pagina==='ajuste'?margenAnt:margen,ruta:guardada});
  }
  function marcar(){
    guardada=ruta&&ruta.fase!=='final'?JSON.parse(JSON.stringify(ruta)):null;
    estado.guardar=true;
  }
  function arrancar(idioma,datos,movimiento){
    let o={};
    try{o=JSON.parse(datos)||{};}catch(_){}
    ingles=typeof o.ingles==='boolean'?o.ingles:idioma!=='es';
    sonido=o.sonido!==false;reducido=!!movimiento;
    nivel=[0,1,2].includes(o.nivel)?o.nivel:1;
    margen=Number.isInteger(o.margen)&&o.margen>=0&&o.margen<=6?o.margen:0;
    guardada=T.valida(o.ruta,elenco,catalogo)?o.ruta:null;
    ruta=null;menu=0;libre=true;ir('inicio');
  }
  function principal(){
    partida=mesa=pincel=fondo=null;F.limpiar();ruta=null;
    libre=true;menu=0;ir('inicio');
  }
  function opciones(){
    return [...(guardada?[L('Continuar ruta','Resume tour')]:[]), L('Ruta de Shibuya','Shibuya tour'),
      L('Salón de juegos','Arcade'), L('Configurar','Settings')];
  }
  function iniciar(){
    const f=ficha();
    const grupo=elegidos.slice(0,plazas).map((pj,i)=>({pj,name:jug(i),kind:i<humanos?'human':'cpu',lvl:nivel}));
    partida=R.simular(f.id,grupo,semilla,tono);
    partida.reducido=reducido;
    fondo=PincelTV.crear(R.W,R.H);
    const base=R.pincel(fondo.ctx);
    R.fondo(base,partida.ficha.clima);R.paisaje(base,partida);
    mesa=PincelTV.crear(R.W,R.H);pincel=R.pincel(mesa.ctx);
    if(ingles){
      const texto=pincel.texto;
      pincel.texto=(s,...args)=>texto(IdiomasTV.aviso(s),...args);
    }
    ir('cuenta');tono(520);
  }
  function preparar(){
    semilla=ruta?ruta.semilla:aleatorio();
    ir('instrucciones');
  }
  function turno(){
    if(ruta.fase==='juego'){
      juego=R.lista.findIndex(f=>f.id===ruta.juego);
      preparar();
    }else ir('tablero');
  }
  function sentar(){
    for(const id of elenco)if(elegidos.length<plazas&&!elegidos.includes(id))elegidos.push(id);
    if(libre)preparar();
    else {ruta=T.nueva(elegidos,humanos,aleatorio());marcar();turno();}
  }
  function terminar(){
    const res=R.resultado(partida,partida.p.map(q=>q.i));
    puntos=res.puntos;ganadores=res.ganadores;
    premios=ruta?T.premio(ruta,puntos):[];
    if(ruta)marcar();
    tono(ganadores.some(i=>i<humanos)?845:392);ir('resultado');
  }
  function pausar(){
    if(['jugar','cuenta','tablero','instrucciones'].includes(pagina)){
      antes=pagina;ir('pausa');
    }
  }
  function cancelar(){
    tono(260);
    switch(pagina){
      case 'inicio':break;
      case 'ajuste':margen=margenAnt;ir('opciones');opcion=3;break;
      case 'pausa':if(!faltan)ir(antes);break;
      case 'salon':case 'opciones':case 'tour':case 'final':principal();break;
      case 'elegir':
        if(asiento){actor=elenco.indexOf(elegidos.pop());asiento--;}
        else ir(libre?'salon':'tour');
        break;
      case 'instrucciones':if(libre)ir('salon');else pausar();break;
      case 'resultado':if(libre)ir('salon');else principal();break;
      default:pausar();
    }
  }
  function entradas(n,mandos,atras){
    const m=mandos[0]||[], dx=m[0]||0,dy=m[1]||0,a=!!m[2];
    const eje=Math.max(Math.abs(dx),Math.abs(dy))<.45?0:Math.abs(dx)>Math.abs(dy)?Math.sign(dx):2*Math.sign(dy);
    const pulso=a&&!pulsado;pulsado=a;
    if(atras){cancelar();return;}
    if(bloqueo){if(a||eje)return;bloqueo=false;}
    repetir-=n;
    const mover=eje&&(eje!==direccion||repetir<=0);
    if(mover){repetir=eje===direccion?10:24;tono(432);}
    direccion=eje;
    const x=mover&&Math.abs(eje)===1?eje:0,y=mover&&Math.abs(eje)===2?eje/2:0;
    const d=x||y;
    if(pulso)tono(630);
    switch(pagina){
      case 'inicio':{
        const cant=opciones().length;menu=(menu+d+cant)%cant;
        if(!pulso)return;
        const k=menu-(guardada?1:0);
        if(k<0){
          ruta=JSON.parse(JSON.stringify(guardada));humanos=ruta.humanos;plazas=4;
          libre=false;elegidos=ruta.personajes.slice();turno();return;
        }
        if(k===2){ir('opciones');return;}
        libre=k===1;humanos=conectado;plazas=4;juego=0;ir(libre?'salon':'tour');
        break;
      }
      case 'opciones':
        opcion=(opcion+y+4)%4;
        if(x||pulso){
          if(opcion===0)ingles=!ingles;
          if(opcion===1)nivel=(nivel+(x||1)+3)%3;
          if(opcion===2)sonido=!sonido;
          if(opcion===3){margenAnt=margen;ir('ajuste');}
          estado.guardar=true;
        }
        break;
      case 'ajuste':
        margen=R.limitar(margen+d,0,6);
        if(pulso){estado.guardar=true;ir('opciones');opcion=3;}
        break;
      case 'salon':case 'tour':{
        if(libre){
          const paso=x||y*5;
          juego=(juego+paso+R.lista.length)%R.lista.length;
          const f=ficha();plazas=R.limitar(Math.max(2,conectado),f.min,f.max);
        }else plazas=4;
        humanos=Math.min(plazas,conectado);
        if(pulso){asiento=actor=0;elegidos=[];ir('elegir');}
        break;
      }
      case 'elegir':
        if(d){
          do {actor=(actor+d+elenco.length)%elenco.length;}while(elegidos.includes(elenco[actor]));
        }
        if(pulso){
          elegidos.push(elenco[actor]);asiento++;
          if(asiento===humanos)sentar();
          else {while(elegidos.includes(elenco[actor]))actor=(actor+1)%elenco.length;}
        }
        break;
      case 'instrucciones':if(pulso&&!faltan)iniciar();break;
      case 'pausa':
        if(d)opcion=1-opcion;
        if(pulso){if(opcion)principal();else if(!faltan)ir(antes);}
        break;
      case 'tablero':{
        const s=ruta, cpu=s.turno>=humanos;
        if(s.fase==='dado'){
          if(cpu?t>=1.1:pulso){T.tirar(s);t=0;tono(535);}
        }else if(s.fase==='paso'){
          if(t>=.25){
            T.avanzar(s);t=0;opcion=0;tono(440+s.pasos*43);
            if(['atajo','templo'].includes(s.fase))marcar();
          }
        }else if(s.fase==='cobro'){
          if(t>=1.18||pulso&&t>.35){T.siguiente(s,catalogo);marcar();turno();}
        }else{
          if(d&&!cpu)opcion=1-opcion;
          if(cpu?t>=1.3:pulso){
            const si=cpu?s.fase==='templo'||s.p[s.turno].monedas>=10:!opcion;
            T.elegir(s,si);t=0;tono(si?744:384);
          }
        }
        break;
      }
      case 'resultado':
        if(t>.75&&pulso){
          if(ruta){if(ruta.fase==='final')ir('final');else turno();}
          else ir('salon');
        }
        break;
      case 'final':if(t>.7&&pulso)principal();break;
    }
  }
  function avanzar(n,mandos,atras){
    estado.sonido=0;estado.guardar=false;
    conectado=0;
    while(conectado<4&&mandos[conectado]?.length===3)conectado++;
    faltan=conectado<humanos;
    n=R.limitar(n|0,1,6);t+=n/60;reloj+=n/60;
    if(faltan&&['jugar','cuenta','instrucciones','tablero'].includes(pagina))pausar();
    if(pagina==='jugar'&&!atras){
      const control=mandos.map(m=>({x:m[0]||0,y:m[1]||0,a:!!m[2]}));
      for(let i=0;i<n&&!partida.fin;i++)partida.avanzar(1/60,control);
      if(partida.fin)terminar();
    }else if(pagina==='cuenta'&&!atras){
      if(t>=3){ir('jugar');tono(906);}
      else if(Math.floor(t)>Math.floor(t-n/60))tono(487);
    }else entradas(n,mandos,atras);
    pintar();estado.inicio=pagina==='inicio';estado.margen=margen;
    estado.pagina=pagina;estado.id=ficha().id;
    return estado;
  }
