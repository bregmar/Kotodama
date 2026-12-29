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
    antes='', partida=null, mesa, fondo, pincel, puntos=[], ganadores=[], premios=[], semilla=0,
    conectado=1, faltan=false, libre=true;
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
        if(asiento){actor=elenco.indexOf(elegidos.pop());asiento--;bloqueo=true;}
        else ir(libre?'salon':'tour');
        break;
      case 'instrucciones':if(libre)ir('salon');else pausar();break;
      case 'resultado':if(libre)ir('salon');else principal();break;
      default:pausar();
    }
  }
  function entradas(n,mandos,atras){
    // En la ruta cada persona decide por sí misma y elige su personaje.
    // La pausa siempre admite el primer mando disponible.
    const propia=pagina==='elegir'?asiento:pagina==='tablero'?ruta.turno:0;
    const mandoUno=mandos.find(m=>m.length===3)||[0,0,0];
    const m=mandos[propia]?.length===3?mandos[propia]:mandoUno, dx=m[0]||0,dy=m[1]||0,a=!!m[2];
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
          bloqueo=true;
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
            T.elegir(s,si);marcar();t=0;tono(si?744:384);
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
    if(faltan&&pagina==='elegir'){ir(libre?'salon':'tour');}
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
  // Piezas de la marquesina. Todo se alinea a la misma cuadrícula que el juego.
  const tiempo=()=>reducido?0:reloj;
  function placa(x,y,w,h,c=tinta,b=borde){
    r(x+3,y,w-6,h,b);r(x,y+3,w,h-6,b);
    r(x+2,y+1,w-4,h-2,c);r(x+1,y+3,w-2,h-6,c);
    r(x+4,y+2,w-8,1,'#ffffff17');
  }
  function boton(label,x,y,w,activo){
    placa(x,y,w,21,activo?oro:azul,activo?papel:borde);
    txt(label,x+w/2,y+11,activo?blanco:claro,10,w-10);
    if(activo)g.flecha(x+6+Math.sin(tiempo()*7),y+10,1,0,tinta);
  }
  function lineas(s,x,y,max,tono=papel){
    let fila='',i=0;
    for(const palabra of s.split(' ')){
      if(fila.length+palabra.length+1>max){txt(fila,x,y+12*i++,tono);fila='';}
      fila+=(fila?' ':'')+palabra;
    }
    if(fila)txt(fila,x,y+12*i,tono);
  }
  function pie(s){placa(18,225,412,17,'#171639eb','#53416b');txt(s,224,233,menta,10,398);}
  function personaje(id,x,y,h,pose='idle',d=1){
    F.pintar(ctx,id,Math.round(x),Math.round(y),h,pose,tiempo(),d);
  }
  function farol(p,x,y,k){
    p.r(x-1,y-14,2,15,'#241235');p.r(x-4,y-2,9,16,'#521e51');
    p.r(x-6,y,13,12,'#79214c');p.r(x-5,y,11,11,'#eb4851');
    p.r(x-3,y,7,11,'#ffa050');p.r(x-2,y,3,9,'#ffec85');
    p.r(x-5,y+3,11,1,'#cd3d4e99');p.r(x-5,y+7,11,1,'#cd3d4e99');
    p.r(x-4,y+12,9,2,tinta);p.r(x,y+14,1,4,k);
  }
  const teatro=PincelTV.crear(W,H), telon=R.pincel(teatro.ctx);
  function ciudad(){
    const p=telon;
    const cielos=teatro.ctx.createLinearGradient(0,0,0,H);
    ['#141442','#38256b','#c35486','#ff946b'].forEach((color,i)=>cielos.addColorStop(i/3,color));
    p.r(0,0,W,H,cielos);
    p.disco(348,68,59,'#ff8aaa23');p.disco(348,68,49,'#ffd2ad26');
    p.disco(348,68,40,'#ffe8ae');p.disco(342,61,32,'#fff1c3');
    for(let i=0;i<66;i++)p.r((i*123)%W,(i*i*7)%133,i%8?1:2,1,'#ffc6b1');
    for(let j=0;j<13;j++){
      const x=j*j*33%W,y=12+j*9;
      p.r(x,y,60,1,'#fea4997d');p.r(x+10,y-3,23,4,'#ffa2944a');
    }
    for(let i=0;i<33;i++){
      const x=i*14,y=85+(i*i*11)%47;
      p.r(x,y,15,H,'#552d6c');p.r(x+4,y-5,8,5,'#552d6c');
      for(let j=0;j<6;j++)p.r(x+3,y+4+j*5,8,1,(i+j)%3?'#956091':'#ffa07a');
    }
    for(let i=0;i<14;i++){
      const x=i*34-8,y=111+i*23%49;
      p.r(x,y,31,100,'#261945');p.r(x+1,y,2,56,'#db456c');
      for(let j=0;j<14;j++)p.r(x+6+6*(j%4),y+5+6*Math.floor(j/4),3,4,(i*j)%3?'#e46a68':'#574e98');
      p.r(x+26,y+1,4,19,'#45d0dc');
    }
    // Pagoda al fondo y bóveda de farolillos en perspectiva.
    for(let i=0;i<4;i++){
      const y=79+18*i, w=16+i*5;
      p.r(346-w*.5,y,w,22,'#571e48');
      for(let j=-1;j<=1;j++)p.r(345+j*6,y+6,3,8,oro);
      for(let k=0;k<8;k++){
        const z=Math.round(k*k*w/64)+4;
        p.r(346-z,y-6+k,z*2,2,'#231a48');
      }
      p.linea(346-w,y-1,346-w-5,y-4,tinta,2);
      p.linea(346+w,y-1,346+w+5,y-4,tinta,2);
      p.r(346-w,y+3,w*2,1,rosa);
    }
    p.r(345,46,2,31,tinta);
    for(let i=0;i<6;i++)p.r(343,55+i*3,6,1,oro);
    for(let i=0;i<16;i++)farol(p,5+i*30,3+Math.round(13*Math.sin(i*.21)),oro);
    p.r(0,178,W,74,'#24193e');
    for(let i=-9;i<=9;i++)p.linea(224+i*23,178,224+i*41,252,'#4a3060');
    for(let j=0;j<6;j++)p.r(0,179+j*j*3,W,1,'#543263');
    for(let j=0;j<6;j++)p.r(258+j*2,184+j*j*2,112+j*5,2+j,'#db8c8d66');
  }
  ciudad();
  function marco(){
    pantalla.pixels.set(teatro.pixels);
    if(!reducido)for(let i=0;i<21;i++){
      const x=(i*137+reloj*9)%W,y=(reloj*(5+i%7)+i*33)%H;
      r(x,y,2,1,rosa);r(x+1,y+1,2,1,oro);
    }
  }
  function titulo(texto){placa(224-Math.min(204,texto.length*6+12),21,Math.min(408,texto.length*12+24),25);txt(texto,224,34,oro,16,396);}
  function portada(){
    placa(26,44,216,163,'#151235ed','#bc7775');
    txt('KOTODAMA',134,63,papel,16);
    txt('FIESTA',134,87,oro,27);
    txt(L('JAPÓN','JAPAN'),134,108,menta,15);
    const o=opciones();
    o.forEach((s,i)=>boton(s,44,121+i*21,180,i===menu));
    const y=Math.round(Math.sin(tiempo()*3)*2);
    personaje('kitsune',380,186+y,72,'idle',-1);
    personaje('ryu',283,184-y,71,'idle');
    personaje('neko',333,217,107,'ganar',-1);
    pie(L('Palanca para elegir   ·   Botón para entrar','Move to choose   ·   Press to play'));
  }
  function ajustes(){
    titulo(L('Opciones','Settings'));
    const opciones=[L('Idioma    Español','Language    English'),L('CPU    ','CPU    ')+
        [L('Tranquila','Relaxed'),L('Normal','Regular'),L('Experta','Expert')][nivel],
        L('Sonido    ','Sound    ')+(sonido?L('Sí','On'):L('No','Off')),L('Calibrar pantalla','Fit screen')];
    placa(91,57,266,141);opciones.forEach((s,i)=>boton(s,110,72+i*30,228,i===opcion));
    pie(L('Arriba y abajo   ·   Botón para cambiar   ·   Atrás','Up and down   ·   Press to change   ·   Back'));
  }
  function ajustar(){
    r(0,0,W,H,tinta);
    for(let i=0;i<4;i++){
      const x=i%2?W-3:2,y=i<2?2:H-3;
      r(x-(i%2?33:0),y,34,2,oro);r(x,y-(i<2?0:32),2,34,oro);
    }
    titulo(L('Ver las cuatro esquinas','See all four corners'));
    personaje('tanuki',224,118,67);
    txt(L('Margen ','Inset ')+margen+'%',224,142,oro,17);
    txt(L('Izquierda para ampliar   ·   Derecha para reducir','Left to enlarge   ·   Right to shrink'),224,170,papel);
    pie(L('Botón para guardar   ·   Atrás para cancelar','Press to save   ·   Back to cancel'));
  }
  function sala(){
    const f=ficha();
    titulo(L('Salón de Shibuya','Shibuya arcade'));
    placa(28,51,392,151);
    for(let i=0;i<5;i++){
      const j=(juego+i-2+R.lista.length)%R.lista.length,x=64+i*80;
      const es=j===juego, y=es?56:64;
      placa(x-31,y,62,68,es?'#8c395c':azul,es?oro:borde);
      personaje(elenco[j%elenco.length],x,y+48,es?43:33,es?'ganar':'idle');
      txt(String(j+1).padStart(2,'0'),x,y+59,es?oro:claro);
    }
    txt(f.nombre,224,151,papel,16,356);
    const tipo=f.modo==='duelo'?L('Duelo','Duel'):f.modo==='equipos'?L('Parejas','Teams'):L('Todos','Free for all');
    txt(tipo+'   ·   '+plazas+L(' plazas',' seats')+'   ·   '+humanos+L(' en casa',' local'),224,173,menta);
    txt(L('CPU completa las plazas libres','CPU fills open seats'),224,188,claro);
    pie(L('Izq. y der. 1 juego   ·   Arriba y abajo 5   ·   Botón para elegir','Left and right 1 game   ·   Up and down 5   ·   Press to choose'));
  }
  function seleccion(){
    titulo(jug(asiento)+L('   Elige personaje','   Choose a character'));
    placa(25,55,398,139);
    for(let i=0;i<7;i++){
      const j=(actor+i+elenco.length-3)%elenco.length,x=57+i*56;
      const id=elenco[j],es=i===3;
      placa(x-25,es?68:81,50,es?75:54,es?'#ab4c69':azul,es?oro:borde);
      personaje(id,x,es?128:122,es?46:34,es?'ganar':'idle',i>3?-1:1);
      if(elegidos.includes(id))txt(jug(elegidos.indexOf(id)),x,87,oro);
    }
    txt(nombre(elenco[actor]),224,165,oro,17);
    txt(asiento+1+' / '+humanos,224,182,claro);
    pie(L('Palanca para buscar   ·   Botón para confirmar','Move to browse   ·   Press to confirm'));
  }
  function guia(){
    const f=ficha();titulo(f.nombre);
    placa(38,52,372,161);
    lineas(f.descripcion,224,72,53);
    txt(f.control,224,120,oro,11);
    const lados=partidaLados(f.id);
    elegidos.forEach((id,i)=>{
      const x=224+(i-(plazas-1)*.5)*87;
      personaje(id,x,170,36,'atento');
      txt(jug(i),x,181,colores[i]);
      txt(lados?.[i]||nombre(id),x,196,claro,9,78);
    });
    pie(L('Botón para empezar   ·   Menú para pausar','Press to start   ·   Menu to pause'));
  }
  function partidaLados(id){
    const abajo=L('Abajo','Bottom'),arriba=L('Arriba','Top'),izq=L('Izquierda','Left'),der=L('Derecha','Right');
    return id==='cuatro'?[abajo,arriba,izq,der]:id==='palas'?[abajo,arriba]:id==='parejas'?
      [abajo+' I',abajo+' II',arriba+' I',arriba+' II']:id==='veta'?['I','I','II','II']:null;
  }
  function tour(){
    titulo(L('Cruce de medianoche','Midnight crossing'));
    placa(42,55,364,144);
    personaje('tanuki',102,157,72,'ganar');
    txt(L('5 rondas   ·   4 plazas','5 rounds   ·   4 seats'),266,78,oro);
    lineas(L('Tira el dado y recoge monedas. Al pasar por el templo puedes comprar un sello por 10. Juega un reto por ronda. Gana quien tenga más sellos. Desempata el dinero.',
      'Roll the die and collect coins. Buy a seal for 10 when you pass the shrine. Play one challenge per round. Most seals wins. Coins break ties.'),266,101,38);
    txt(guardada?L('Reemplaza la ruta al confirmar personajes','Replacing the saved tour after character selection'):
      L('La ruta se guarda en este Apple TV','This tour saves on this Apple TV'),224,184,rosa,9,342);
    pie(L('Botón para elegir personajes','Press to choose characters'));
  }
  function tablero(){
    const s=ruta, q=s.p[s.turno], p=s.turno, cpu=p>=humanos;
    const punto=i=>{
      const a=(i%24)*Math.PI/12;
      return [Math.round(224+183*Math.sin(a)),Math.round(116+69*Math.cos(a))];
    };
    placa(128,6,192,20);
    txt(L('Shibuya   ·   Ronda ','Shibuya   ·   Round ')+s.ronda+' / 5',224,20,papel);
    const tonos={inicio:menta,templo:oro,azul:'#439ce9',roja:'#ef4358',regalo:'#f496c8',atajo:'#56dfb4'};
    for(let i=0;i<24;i++){
      const [x,y]=punto(i),[u,v]=punto(i+1);
      linea(x,y,u,v,'#edbd79',2);
      if(i%3===0)g.flecha((x+u)/2,(y+v)/2,Math.sign(u-x),0,papel);
    }
    for(const [i,tipo] of T.casillas.entries()){
      const [x,y]=punto(i);
      g.bola(x,y,8,tonos[tipo]);
      if(tipo==='templo'){
        for(let j of [-4,4])r(x+j-1,y-3,2,9,'#9c2744');
        r(x-7,y-5,15,2,tinta);r(x-6,y-1,13,1,tinta);
      }
      if(tipo==='regalo')g.gema(x,y,oro,4);
      if(tipo==='atajo')g.flecha(x,y,1,0,tinta);
    }
    // Colocar primero las fichas vecinas, con la que se mueve encima.
    for(let k=1;k<=4;k++){
      const j=(s.turno+k)%4,o=s.p[j],grupo=s.p.filter(a=>a.pos===o.pos);
      let [x,y]=punto(o.pos);
      if(grupo.length>1){
        const k=grupo.indexOf(o);
        x+=k%2?10:-10;
        y+=grupo.length<=2?0:k<2?-6:11;
      }
      if(s.fase==='paso'&&j===p&&!reducido){
        const [u,v]=punto(o.pos+1),f=Math.min(1,t/.25);
        x+=(u-x)*f;y+=(v-y)*f-8*Math.sin(Math.PI*f);
      }
      r(x-6,y,13,3,colores[j]);
      personaje(elegidos[j],x,y,grupo.length>1?17:j===p?22:16,s.fase==='paso'&&j===p?'saltar':'idle');
      if(j===p)g.flecha(x,y-26,0,1,oro);
    }
    placa(119,74,210,77);
    txt(jug(p)+'   '+nombre(elegidos[p]),224,86,colores[p]);
    txt(q.monedas+L(' monedas   ·   ',' coins   ·   ')+q.sellos+L(' sellos',' seals'),224,99,papel);
    const fase=s.fase;
    const cartel=fase==='paso'?L('Quedan ','Steps ')+s.pasos:fase==='dado'?L('Tira el dado','Roll the die'):
      fase==='cobro'?s.extra?(s.extra>0?'+':'')+s.extra+L(' monedas',' coins'):L('Fin de turno','End of turn'):
      fase==='templo'?L('Sello por 10','Seal for 10'):L('Atajo','Shortcut');
    txt(cartel,224,119,oro,15,184);
    if(fase==='templo'||fase==='atajo'){
      const opciones=fase==='atajo'?[L('Avanza 3','Move 3'),L('Gana 2','Earn 2')]:[L('Comprar','Buy'),L('Pasar','Skip')];
      txt(opciones[0],175,138,!opcion?menta:claro);
      txt(opciones[1],273,138,opcion?menta:claro);
      r(opcion?247:149,144,53,2,oro);
    }else txt(cpu?L('Turno CPU','CPU turn'):fase==='dado'?L('Pulsa el botón','Press action'):'',224,138,menta);
    for(let i=0;i<4;i++){
      const x=71+i*102;
      placa(x-47,205,94,28,tinta,i===p?oro:borde);
      txt(jug(i),x,213,colores[i]);
      g.gema(x-33,225,oro,3);txt(s.p[i].monedas,x-17,225,oro);
      txt(L('Sello ','Seal ')+s.p[i].sellos,x+18,225,papel);
    }
  }
  function accion(){
    const f=ficha();
    pantalla.pixels.fill(0xff391617);
    PincelTV.iniciarCuadro(mesa,fondo);
    partida.dibujar(pincel);
    ctx.drawImage(mesa,64,32);
    r(64,29,320,2,borde);r(64,221,320,2,borde);
    const quedan=Math.ceil(partida.ficha.segs-partida.t);
    txt(f.nombre,192,17,papel,10,254);
    txt(quedan+' s',351,17,quedan<=5?rosa:oro,10);
    r(64,221,320*(1-partida.t/partida.ficha.segs),2,quedan<=5?rosa:menta);
    for(const q of partida.p){
      const i=q.i,x=i%2?410:38,y=plazas===2?121:i<2?75:169;
      const pose=q.destello>0?q.ultimoCambio>0?'ganar':'perder':q.cd?'atento':'idle';
      placa(x-23,y-38,46,79,azul,q.color);
      personaje(q.pj,x,y,33,pose,i%2?-1:1);txt(jug(i),x,y+10,q.color);
      txt(q.puntos,x,y+26,papel,16,42);
    }
    if(pagina==='cuenta'){
      placa(167,98,114,48);txt(Math.ceil(3-t),224,123,oro,23);
    }
    pie(f.control);
  }
  function resultado(){
    const fin=pagina==='final', mejores=fin?T.lideres(ruta):ganadores;
    titulo(fin?L('Fin de la ruta','Tour complete'):L('Resultados','Results'));
    placa(33,55,382,147);
    txt(mejores.length>1&&(!fin&&ficha().modo==='equipos'?mejores.length>2:true)?
      L('Empate','Tie'):L('Victoria','Victory'),224,71,oro,10);
    for(let i=0;i<plazas;i++){
      const x=224+(i-(plazas-1)*.5)*89,gana=mejores.includes(i);
      const salto=gana&&!reducido?Math.abs(Math.sin(t*5))*6:0;
      if(gana)luz(x-27,97,oro,4);
      personaje(elegidos[i],x,143-salto,gana?51:41,gana?'ganar':'perder',i%2?-1:1);
      txt(jug(i),x,155,colores[i]);
      txt(fin?ruta.p[i].sellos+L(' sellos',' seals'):puntos[i]+' pts',x,170,gana?oro:papel);
      if(ruta)txt((fin?ruta.p[i].monedas:'+'+premios[i])+L(' monedas',' coins'),x,185,menta);
    }
    pie(L('Botón para continuar','Press to continue'));
  }
  function pintar(){
    if(pagina==='jugar'||pagina==='cuenta'){accion();return;}
    marco();
    switch(pagina){
      case 'inicio':portada();break;
      case 'opciones':ajustes();break;
      case 'ajuste':ajustar();break;
      case 'tour':tour();break;
      case 'salon':sala();break;
      case 'elegir':seleccion();break;
      case 'instrucciones':guia();break;
      case 'tablero':tablero();break;
      case 'resultado':case 'final':resultado();break;
      case 'pausa':
        titulo(L('Pausa','Paused'));placa(79,74,290,104);
        txt(faltan?L('Vuelve a conectar el mando','Reconnect your controller'):L('Todo listo','Ready'),224,91,papel);
        boton(L('Seguir','Resume'),119,108,210,!opcion);
        boton(L('Volver al inicio','Return home'),119,138,210,opcion);
        break;
    }
  }
  return {arrancar,avanzar,pausar,guardar};
})();
