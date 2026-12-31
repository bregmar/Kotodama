// fiesta-previa.js — pantalla antes de cada minijuego, estilo fiesta de consola (pedido de Mario 2026-12-20):
// título, miniclip del minijuego (video corto en bucle), «Cómo se juega» paso a paso con el botón dibujado (fiesta-como.js),
// y abajo solo la cara 3D de cada personaje con su «¿Listo?», más «Práctica» y «¡Empezar!».
// fiesta.js (miniIntro) la usa si existe; los ids (#go, #pr, #sk) y data-rd/data-ay no cambian, así gamepad.js y fiesta-live siguen igual.
// localStorage.kFzPrevia = '0' vuelve a la pantalla vieja.
(() => {
  const G = K.games = K.games || {};
  // Un objetivo corto para orientarse de un vistazo y una exclamación
  // para el desenlace. La modalidad distingue juegos como los dos Zen.
  const temas={
    sol:['#ffd875','#a0461e','M16 2v4m0 20v4M2 16h4m20 0h4M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3M9 16a7 7 0 1 1 14 0 7 7 0 1 1-14 0'],
    rio:['#78eaff','#175686','M2 18Q8 10 15 17T30 15M2 24Q8 16 15 23T30 21M7 11Q15 3 23 10'],
    flor:['#ffacc1','#9a2c61','M16 11C7-1 1 9 10 15C-1 17 6 30 14 21C13 32 26 31 22 20C34 22 32 9 22 13C28 2 15 1 16 11ZM16 16h1'],
    hoja:['#a7f3a0','#216458','M5 29L22 12M9 25Q3 8 28 5Q26 28 9 25ZM15 19V13M14 20H21'],
    luna:['#d2bbff','#534399','M23 4A13 13 0 1 0 28 22Q7 28 23 4ZM25 10V16M22 13H28'],
    rayo:['#ffbf81','#aa342b','M18 3L6 18H15L12 30L27 12H18L21 3Z']
  };
  const fichas={
    g:{
      filo:['rayo','Corta parejas de fruta','¡Un solo corte!'],patio:['luna','Acierta en dorado','¡Derribo!'],
      impulso:['rio','Suelta al saltar','¡Al cielo!'],pulso:['flor','Vuela entre flores','¡Qué vuelo!'],
      shuriken:['sol','Apunta al centro','¡En la diana!'],
      arbol:['hoja','Trepa por las ramas','¡A la cima!'], bola:['rayo','Resiste en la pista','¡En pie!'],
      buda:['luna','Avanza sin que te vean','¡Ni un paso!'],caballitos:['hoja','Corre hasta la meta','¡Al galope!'],
      campana:['sol','Acierta en el aro','¡Ding!'],carritos:['rayo','Adelanta en la pista','¡A fondo!'],
      cucharon:['rio','Vierte donde brilla','¡Qué fresco!'],daruma:['flor','Infla tu daruma','¡Gigante!'],
      farolhumo:['luna','Llena tu farol','¡Hasta el oro!'],gomi:['hoja','Separa cada objeto','¡En su lugar!'],
      hanabi:['sol','Cuenta los destellos','¡Qué luces!'],incienso:['luna','Sigue la nube','¡Qué aroma!'],
      kane:['sol','Haz sonar la campana','¡Gong!'],kasa:['hoja','Sigue el sombrero','¡Ahí estás!'],
      kendama:['rayo','Calcula la caída','¡En el sitio!'],kusudama:['flor','Pasa la bola','¡Te toca!'],
      linternas:['sol','Recoge las luces','¡A brillar!'],matcha:['hoja','Prepara el té','¡Servido!'],
      memoria:['flor','Repite los faroles','¡Qué memoria!'],nubes:['rayo','Atrapa rayos dorados','¡Un rayo!'],
      ojos:['luna','Pinta dentro del ojo','¡Mi deseo!'],omikuji:['flor','Atrapa el papel del gato','¡Qué suerte!'],
      onsen:['rio','Aguanta el calor','¡Qué calor!'],pachinko:['sol','Suelta la canica','¡Rebota!'],
      pesca:['rio','Espera la picada','¡Picó!'],sensu:['flor','Dobla el papel','¡Listo!'],
      shinkansen:['rayo','Frena en la estación','¡En punto!'],somen:['rio','Separa los sabores','¡A comer!'],
      sumo:['rayo','Domina el círculo','¡Qué fuerza!'],taiko:['sol','Sigue el ritmo','¡Don, don!'],
      tako:['hoja','Lee el viento','¡A volar!'],taru:['rayo','Salta a tiempo','¡Qué salto!'],
      temizu:['rio','Lávate en orden','¡Sin mojarme!'],toriicielo:['luna','Ajusta tu altura','¡En el cielo!'],
      yukidaruma:['rio','Reúne nieve','¡Qué grande!'],yukigassen:['rio','Afina la puntería','¡Bola va!'],
      zabuton:['flor','Escucha la pausa','¡Mi sitio!'],zen:['hoja','Pinta más arena','¡Qué calma!']
    },
    e:{
      estatuas:['hoja','Corre y frena','¡Ni un paso!'],esquinas:['flor','Oculta tu farol','¡Te encontré!'],
      temari:['rayo','Esquiva la seda','¡Rebote!'],guino:['luna','Observa las miradas','¡Descubierto!'],
      estrellas:['sol','Encadenen aciertos','¡En pareja!'],ecos:['hoja','Recuerden las parejas','¡Iguales!'],
      kanabo:['rayo','Ataca o esquiva','¡Por poco!'],kemari:['sol','Combina tus pases','¡Buen pase!'],
      mamoru:['flor','Protege o golpea','¡Daruma!'],mikoshi:['rayo','Avancen al compás','¡Wasshoi!'],
      ninja:['luna','Luz contra sombras','¡En la noche!'],taue:['hoja','Planten en pareja','¡A crecer!']
    },
    d:{
      filo:['rayo','Suma más en diez tandas','¡Qué reflejos!'],
      avion:['hoja','Calcula tu lanzamiento','¡Buen vuelo!'],cuerda:['rayo','Tira con fuerza','¡Un tirón!'],
      hane:['flor','Devuelve el volante','¡De vuelta!'],hata:['rayo','Imita la bandera','¡Esa era!'],janken:['sol','Elige en secreto','¡Jan, ken, pon!'],
      karuta:['luna','Busca la carta','¡La tengo!'],kaze:['hoja','Sopla en la dirección justa','¡Qué viento!'],
      kendo:['rayo','Espera la señal','¡Men!'],koma:['sol','Domina el giro','¡Qué giro!'],
      mame:['flor','Vigila las ventanas','¡Fuera, oni!'],maneki:['sol','Descubre la diferencia','¡Te vi!'],
      mochi:['flor','Cuida las manos','¡Mochi listo!'],oni:['luna','Persigue o escapa','¡Qué carrera!'],
      otoshi:['rayo','Golpea en la zona verde','¡Justo ahí!'],sushi:['rio','Sirve en orden','¡Buen sabor!'],
      tronco:['rio','Mantén el equilibrio','¡A salvo!'],zen:['luna','Cuenta en silencio','¡Diez!']
    },
    s:{
      filo:['rayo','Esquiva el amuleto','¡Fruta fresca!'],
      bandeja:['hoja','Equilibra el té','¡Ni una gota!'],bonsai:['hoja','Recorta las ramas','¡Buen corte!'],
      grulla:['flor','Dobla la grulla','¡Despega!'],kakigori:['rio','Centra cada piso','¡Más alto!'],
      kingyo:['rio','Atrapa los peces','¡Qué pesca!'],mochimaki:['flor','Atrapa los mochis','¡Qué rico!'],
      omikuji:['luna','Busca el mismo signo','¡Coincide!'],shateki:['rayo','Apunta a los premios','¡Le di!'],
      shodo:['luna','Sigue el trazo','¡Qué trazo!'],suzu:['sol','Afina el toque','¡Suena!'],
      takoyaki:['rayo','Voltea a tiempo','¡Doradito!'],temizu:['rio','Apunta el cucharón','¡Agua va!'],
      toro:['sol','Cruza los arcos','¡Río abajo!'],yabusame:['hoja','Apunta al galope','¡Al blanco!']
    }
  };
  function ficha(M) {
    if (!M || localStorage.kFzCarteles==='0') return;
    for (const [t,lista] of [['g',G.FZ_MINI],['e',G.FZ_TEAM],['d',G.FZ_DUEL],['s',G.FZ_SOLO]]) {
      if (!lista) continue;
      const id=Object.keys(lista).find(k=>lista[k]===M);
      if (!id || !fichas[t][id]) continue;
      const [tema,meta,voz]=fichas[t][id], [luz,tinta,trazo]=temas[tema];
      const emblema='<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="'+trazo+'"/></svg>';
      return {meta,voz,emblema,luz,tinta};
    }
  }
  G.FZ_FICHA=ficha;
  // Montaje por disciplina. El trazo vertical conserva la altura del salto,
  // el barrido sigue el viaje y el plano abierto protege todos los carriles.
  const planos={
    g:{
      filo:'A|Corte de verano',patio:'A|Vuelo de piedra',impulso:'A|A toda vela',pulso:'A|Entre flores',shuriken:'A|Estrellas de acero',
      arbol:'A|Hasta las nubes',bola:'P|Sobre la pista',buda:'P|El último paso',caballitos:'H|Recta final',
      campana:'V|El toque final',carritos:'H|A ras de pista',cucharon:'A|Gotas de luz',daruma:'V|Hasta el último soplo',
      farolhumo:'V|Noche de faroles',gomi:'A|Todo en su sitio',hanabi:'V|El último destello',incienso:'H|Senda de humo',
      kane:'P|El gran repique',kasa:'A|Tras el sombrero',kendama:'V|Al caer',kusudama:'P|De mano en mano',
      linternas:'H|Río de luces',matcha:'A|La última taza',memoria:'A|Luces en orden',nubes:'V|La tormenta',
      ojos:'A|Un deseo en tinta',omikuji:'V|Papel al viento',onsen:'P|Entre el vapor',pachinko:'C|La caída',
      pesca:'P|Bajo el agua',sensu:'A|El último doblez',shinkansen:'H|En el andén',somen:'A|¡A toda corriente!',
      sumo:'P|En el límite',taiko:'P|El último compás',tako:'V|De cara al viento',taru:'V|Salto decisivo',
      temizu:'A|Agua de manantial',toriicielo:'H|Pasaje del cielo',yukidaruma:'P|Nieve en marcha',yukigassen:'A|Ráfaga de nieve',
      zabuton:'P|Cuando calla la sala',zen:'A|Surcos en la arena'
    },
    e:{
      estatuas:'V|La última mirada',esquinas:'A|La noche de los faroles',temari:'H|Seda en el aire',guino:'P|La identidad del oni',
      estrellas:'A|Dos estrellas',ecos:'A|La última pareja',kanabo:'P|A un paso del mazo',kemari:'V|El balón en el aire',
      mamoru:'P|La defensa',mikoshi:'H|Al mismo paso',ninja:'A|Bajo el foco',taue:'A|Brotes de arroz'
    },
    d:{
      filo:'A|Duelo de filos',avion:'H|El planeo',cuerda:'P|Pulso final',hane:'V|Vuelo de pluma',
      hata:'V|A la señal',janken:'P|Jan, ken, pon',karuta:'A|Cartas sobre la mesa',kaze:'H|A contraviento',kendo:'P|Cruce de bambú',
      koma:'P|En la arena',mame:'A|Tras las ventanas',maneki:'P|La revelación',mochi:'P|Golpe y retirada',
      oni:'H|La persecución',otoshi:'C|La torre se mueve',sushi:'A|El último plato',tronco:'P|Sobre el río',zen:'P|Un segundo más'
    },
    s:{
      filo:'A|Lluvia de fruta',bandeja:'P|Equilibrio',bonsai:'P|El último corte',grulla:'V|Alas de papel',
      kakigori:'V|Torre de hielo',kingyo:'A|Bajo la superficie',mochimaki:'C|Lluvia de mochi',omikuji:'A|Signos de suerte',
      shateki:'A|En la mira',shodo:'A|La firma',suzu:'P|Ecos de bronce',takoyaki:'A|A fuego lento',
      temizu:'C|Agua en el aire',toro:'V|Faroles a la deriva',yabusame:'H|Flecha al galope'
    }
  };
  // Independiente de la preferencia de carteles. No se compara el nombre
  // visible, que cambia con el idioma y las variantes de temporada.
  function plano(M){
    for(const [tipo,lista] of [['g',G.FZ_MINI],['e',G.FZ_TEAM],['d',G.FZ_DUEL],['s',G.FZ_SOLO]]){
      if(!lista)continue;
      const id=Object.keys(planos[tipo]).find(id=>lista[id]===M);
      if(!id)continue;
      const [camara,titulo]=planos[tipo][id].split('|');
      return {id,tipo,camara,titulo};
    }
  }

  // Repetir la última jugada visible durante el cartel de fin. Un atlas
  // local de 16 recortes del juego, sin vídeo externo, capturas de pantalla
  // del sistema, lecturas de píxeles a JS ni otro contexto WebGL.
  G.FZ_TOMA=(st,M,pl)=>{
    if (st.ahorro || st.rescate || !M || localStorage.kFzCam==='0' || window.KCINE?.off?.() || !pl?.some(p=>p.kind==='human') || localStorage.kFzRepetir==='0' || localStorage.kFzRepeticion==='0' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const guion=plano(M);
    if(!guion && M.ownEnd)return;
    // Solo omitir el comienzo si el reloj determina realmente el final.
    // En los demás puede haber una caída, un pleno o una captura temprana.
    const duracionFija=guion && (M===G.FZ_DUEL?.mochi || M===G.FZ_DUEL?.mame ||
      M===G.FZ_MINI?.zen || M===G.FZ_MINI?.linternas || M===G.FZ_MINI?.ojos);
    const fuente=st.r.domElement;
    let consulta=0, ultimo=-1e4, escena, reloj, panel, tira, copia, pantalla, inicio;
    let w=0,h=0, ancho,alto, n=0, lenta=0, reproduciendo=false, fin=false;
    const tomas=[], modelos=[], v=new THREE.Vector3();
    // El juego puede abrir una ventana breve y marcar un contacto concreto.
    // Solo se conserva una secuencia. El fotograma del contacto y los que
    // lo rodean quedan protegidos durante las celebraciones de la escena.
    let hasta=-Infinity, anticipos=0, jugada, brillo, barra, centro, golpe;
    function soltar(){
      if(fin)return;
      fin=true;
      saltar();
      window.removeEventListener?.('keydown',teclado);
      capas=origen=null;
      panel?.remove();
      if(tira) tira.width=tira.height=0;
      if(pantalla) pantalla.width=pantalla.height=0;
      modelos.length=tomas.length=senales.length=0;
      escena=panel=tira=copia=pantalla=reloj=destino=jugada=brillo=barra=null;
    }
    // Las pruebas de pincel, puntería y vuelo tienen su propio lienzo.
    // No capturar el tablero inmóvil que el jugador no ve debajo de él.
    let capas, origen, anchoBase, altoBase, compartido=false, arrancado=false;
    let marca=-1, despues=-1e4, siguienteModelo=0, final=false, reposo=false;
    let restan=0, omitir, soltado=false;
    // Las señales se asocian al primer fotograma que puede mostrarlas.
    // Reutilizar como máximo las mismas dieciséis celdas del atlas.
    const senales=[];
    function senal(i,peso,detalle){
      if(!guion||fin||reproduciendo||jugada||!n||!Number.isInteger(i)||!pl[i])return;
      const pos=n%16, actual=senales[pos]||={};
      if(actual.n===n){
        if(actual.peso>peso)return;
        if(actual.peso===peso&&actual.i!==i){
          // Aciertos equivalentes en el mismo cuadro. Conservar el conjunto.
          actual.i=-1;actual.detalle='';return;
        }
      }
      actual.n=n;actual.i=i;actual.peso=peso;actual.detalle=detalle;
    }
    function elegir(ws){
      let mejor,valor=-Infinity;
      for(const s of senales){
        if(!s||s.n<Math.max(3,n-12)||s.n>n-1)continue;
        const puntos=s.peso+(ws.includes(s.i)?1:0)-(n-s.n-3)**2*.055;
        if(puntos>valor){mejor=s;valor=puntos;}
      }
      return mejor;
    }
    function saltar(){
      if(!omitir)return;
      const salir=omitir;
      omitir=null;
      salir();
    }
    function teclado(e){
      if(!e.repeat && ['Enter','Space','Escape'].includes(e.code))saltar();
    }
    function mando(){
      // Ignorar el botón que seguía pulsado al terminar la prueba.
      const pulsado=Array.from(window.navigator?.getGamepads?.()||[]).some(p=>
        p?.connected && (p.buttons[0]?.pressed || p.buttons[1]?.pressed));
      if(!pulsado)soltado=true;
      else if(soltado)saltar();
    }
    function lienzos(lista){
      if(fin||tira||!lista.length)return;
      const rects=lista.map(el=>el.getBoundingClientRect());
      const x=Math.min(...rects.map(r=>r.left)), y=Math.min(...rects.map(r=>r.top));
      anchoBase=Math.max(...rects.map(r=>r.right))-x;
      altoBase=Math.max(...rects.map(r=>r.bottom))-y;
      if(anchoBase<1||altoBase<1)return;
      capas=rects.map((r,i)=>({el:lista[i],x:(r.left-x)/anchoBase,y:(r.top-y)/altoBase,
        w:r.width/anchoBase,h:r.height/altoBase}));
      compartido=true;
    }
    function buscar(){
      if(compartido || !escena?.traverseVisible)return;
      escena.traverseVisible(o=>{
        if (!o.userData.pc) return;
        const i=pl.findIndex(p=>p.c===o.userData.pc && p.obj!==o);
        if (i>=0 && !modelos[i]) modelos[i]=o;
      });
    }
    function preparar() {
      if(st.retoFiesta?.isConnected && !capas){
        origen=st.retoFiesta;
        lienzos(origen.tagName==='CANVAS'?[origen]:[...origen.querySelectorAll('canvas')]);
        if(!capas)return false;
      }
      compartido ||= !!st.render2;
      ancho=fuente.width;alto=fuente.height;
      const a=anchoBase||ancho, b=altoBase||alto;
      const factor=Math.min(1,510/Math.max(a,b),Math.sqrt((st.movil?65536:94000)/(a*b)));
      w=Math.floor(a*factor);h=Math.floor(b*factor);
      if (Math.min(w,h)<64) return false;
      // El mismo límite incluye todas las vistas de las pantallas divididas.
      tira=document.createElement('canvas');tira.width=w*4;tira.height=h*4;
      copia=tira.getContext('2d',{alpha:false});
      escena=st.s;
      buscar();
      return !!copia && (!!guion || modelos.length>0);
    }
    function registrar(t) {
      if(st.dead || st.ahorro || st.rescate)return soltar();
      if(t<consulta || t-ultimo<(guion && t>hasta ? 76 : 59)) return;
      if(document.hidden || window.kPause?.paused || (!guion && st.render2) || st.lk?.bajoPresion?.()) return soltar();
      if(tira && (st.s!==escena || fuente.width!==ancho || fuente.height!==alto)) return soltar();
      if(jugada && jugada.restan===0) return;
      if(guion){
        if(restan>2.6 && !jugada && !final && t>hasta){
          if(duracionFija || t-ultimo<128)return;
        }
        if(!tira && !st.retoFiesta?.isConnected && !capas && st.s===G._fz?.()?.board)return;
        if((capas && !capas[0].el.isConnected) || (origen && !origen.isConnected))return;
        // Cuando acaba el control conservamos el gesto previo al festejo.
        // Algunos juegos alternan varias tandas con el mismo escenario.
        if(st.render2)compartido=true;
        if(st._fzGo&&!final){arrancado=true;despues=t+310;}
        if(!jugada && (arrancado||final) && t>despues && n>=10 && t>hasta){
          reposo=true;return;
        }
      }
      // Una sucesión de amagos o peloteos en punto de partido no debe
      // copiar todo el encuentro. Queda disponible la cuenta atrás normal.
      if(!guion && !jugada && (t>hasta || anticipos>=80)){
        if(!reloj?.isConnected) reloj=document.querySelector('#fzov .fz-clock.hurry');
        if(!reloj || !reloj.classList.contains('hurry') || Number(reloj.textContent.trim())>2) {
          consulta=t+174;
          return;
        }
      }
      if(!jugada && t<=hasta) anticipos++;
      if (!tira && !preparar()) return soltar();
      if (guion && !compartido && t>siguienteModelo && !modelos.length) {
        siguienteModelo=t+900;
        buscar();
      }
      if (!reposo && t-ultimo>(guion?320:185)) {
        if(jugada && jugada.cuadro!==null) return soltar();
        n=0; marca=-1;senales.length=0;
      }
      reposo=false;
      if(jugada) {
        if(jugada.cuadro===null) {
          jugada.cuadro=n;
          if (jugada.foco) {
            v.copy(jugada.foco).project(st.cam);
            if(Math.abs(v.x)<.96 && Math.abs(v.y)<.92 && Math.abs(v.z)<1)
              centro=[(1+v.x)*.5,(1-v.y)*.5];
          }
        }
        jugada.restan--;
      }
      const k=n%16;
      const toma=tomas[k] ||= {x:k%4*w,y:(k>>2)*h,foco:new Float32Array(pl.length*2)};
      toma.foco.fill(.5);
      modelos.forEach((m,i)=>{
        if (!m.visible || !m.parent) return;
        v.setFromMatrixPosition(m.matrixWorld);
        v.y+=(m.userData.h||1.5)*.58;
        v.project(st.cam);
        if(Math.abs(v.x)<1 && Math.abs(v.y)<1 && Math.abs(v.z)<1){
          toma.foco[i*2]=(1+v.x)*.5; toma.foco[i*2+1]=(1-v.y)*.5;
        }
      });
      const antes=performance.now();
      if(capas){
        copia.fillStyle='#1b1832';
        copia.fillRect(toma.x,toma.y,w,h);
        for(const r of capas)copia.drawImage(r.el,toma.x+w*r.x,toma.y+h*r.y,w*r.w,h*r.h);
      }else copia.drawImage(fuente,toma.x,toma.y,w,h);
      // En algunos dispositivos la transferencia bloquea al controlador.
      // Abandonar la toma antes de afectar al siguiente intercambio.
      const coste=performance.now()-antes;
      if(coste>11 || (coste>3 && ++lenta>=2)) return soltar();
      ultimo=t;n++;
    }
    let destino,indice,x,y,duelo;
    function proyectar(t) {
      const u=Math.min(1,Math.max(0,(t-inicio)/935)), pasos=Math.min(15,n);
      // En un final ajustado los dos rivales permanecen dentro del plano.
      // El tiempo se frena en el desenlace, sin añadir espera al resultado.
      let avance=duelo ? 1-(1-u)*(1-u) : u*.68+.32*u*u*(3-2*u);
      // Dos curvas de tiempo con velocidad cero en el instante exacto.
      // El segundo tramo recorre la salpicadura, la estela o el festejo.
      if(jugada?.montaje){
        // Acelerar la entrada y dejar respirar el remate sin detener la imagen.
        const r=.46+.24*golpe;
        avance=u<r ? golpe*(1-(1-u/r)**1.46) : golpe+(1-golpe)*((u-r)/(1-r))**1.38;
        barra.style.transform='scaleX('+avance+')';
      }else if(jugada) {
        avance=u<.59 ? golpe*(1-(1-u/.59)**2) : golpe+(1-golpe)*((u-.59)/.41)**2;
        barra.style.transform='scaleX('+avance+')';
      }
      const k=(n-pasos+Math.round((pasos-1)*avance))%16, f=tomas[k];
      let z=.16*Math.sin(u*Math.PI*.84);
      if(jugada?.montaje){
        const modo=compartido||jugada.i===-1?'A':guion.camara, pulso=Math.sin(u*Math.PI);
        const blanco=(i)=>f.foco[i]??.5;
        if(modo==='A'){ z=0; }
        else if(modo==='P'){
          const a=duelo?.[0]??indice, b=duelo?.[1]??a;
          const margen=Math.max(Math.abs(blanco(a)-blanco(b)),Math.abs(blanco(a+1)-blanco(b+1)));
          z=Math.min(.175*pulso,Math.max(0,.75-margen));
          x+=((blanco(a)+blanco(b))*.5-x)*.26;
          y+=((blanco(a+1)+blanco(b+1))*.5-y)*.26;
        }else{
          z=.075*pulso;
          if(modo==='H')x=.29+.42*avance;
          else y=modo==='V'?.72-.44*avance:.26+.48*avance;
        }
      }else if(jugada) {
        z=(centro?.length ? .24 : .065)*Math.sin(Math.PI*u*.85);
        [x,y]=centro || [.5,.5];
        if(brillo){
          const q=Math.min(1,Math.max(0,(u-.49)/.41));
          brillo.style.opacity=String(Math.sin(Math.PI*q));
          brillo.style.transform='translate(-50%,-50%) scale('+(.7+1.9*q)+')';
        }
      }else if(duelo){
        const [a,b]=duelo, dx=Math.abs(f.foco[a]-f.foco[b]), dy=Math.abs(f.foco[a+1]-f.foco[b+1]);
        z=Math.min(z,Math.max(0,.7-Math.max(dx,dy)));
        x=(f.foco[a]+f.foco[b])*.5; y=(f.foco[a+1]+f.foco[b+1])*.5;
      }else{
        x+=((f.foco[indice]??.5)-x)*.21; y+=((f.foco[indice+1]??.5)-y)*.21;
      }
      destino.drawImage(tira,f.x+w*x*z,f.y+h*y*z,w*(1-z),h*(1-z),0,0,w,h);
    }
    function mostrar(ws,segundos) {
      if(reproduciendo)return false;
      if (fin || st.dead || st.ahorro || st.rescate || n<9 || escena!==st.s || st.lk?.bajoPresion?.() ||
          document.hidden || window.kPause?.paused || fuente.width!==ancho || fuente.height!==alto ||
          (jugada ? jugada.cuadro===null || jugada.cuadro<n-15 || performance.now()-ultimo>9500 : performance.now()-ultimo>(final?24000:guion?8600:3800))) return soltar();
      const info=ficha(M);
      if(guion && !jugada){
        const s=elegir(ws),i=s?.i;
        const cuadro=s?.n??(marca>=n-12 && marca<=n-3 && marca>=3 ? marca : n-5);
        const quien=i>=0?(pl[i].name||('J'+(i+1))):'';
        const detalle=i>=0&&s.detalle?quien+' · '+s.detalle:M.n;
        jugada={titulo:guion.titulo,detalle,cuadro,montaje:true,i};
      }
      panel=document.createElement('div');
      panel.className='fz-toma';
      panel.style.setProperty('--luz',info?.luz||'#ffda71');
      panel.style.setProperty('--tinta',info?.tinta||'#903c38');
      if((jugada?.i==null||jugada.i===ws[0]||jugada.i===segundos?.[0])&&
         ws.length===1 && segundos?.length===1 && modelos[ws[0]] && modelos[segundos[0]])
        duelo=[ws[0]*2,segundos[0]*2];
      if(!jugada) panel.innerHTML='<div><b>'+(duelo?'¡Por muy poco!':'¡Terminó!')+'</b><canvas></canvas><span>'+
        (info?.emblema||'')+'Última jugada</span></div>';
      else {
        panel.className+=' fz-instante';
        if(guion)panel.className+=' fz-estreno';
        panel.innerHTML='<div><b></b><div class="fzt-plano"><canvas></canvas><i></i><em></em></div>'+
          '<span>'+(info?.emblema||'')+'<strong></strong></span><small>Repetición</small></div>';
        panel.querySelector('b').textContent=jugada.titulo;
        panel.querySelector('strong').textContent=jugada.detalle;
        barra=panel.querySelector('em');
        if(centro) {
          brillo=panel.querySelector('i');
          brillo.style.left=centro[0]*100+'%'; brillo.style.top=centro[1]*100+'%';
        }
        const pasos=Math.min(15,n);
        golpe=(jugada.cuadro-(n-pasos))/(pasos-1);
        panel.style.setProperty('--impacto',100*golpe+'%');
      }
      pantalla=panel.querySelector('canvas');
      pantalla.width=w;pantalla.height=h;
      pantalla.style.width='min(82vw,'+(55*w/h)+'dvh,'+Math.round(w*(guion?1.65:1.14))+'px)';
      destino=pantalla.getContext('2d',{alpha:false});
      if (!destino) return soltar();
      indice=jugada?.i>=0?jugada.i*2:ws.length===1?ws[0]*2:-2;
      x=y=.5;reproduciendo=true;
      inicio=performance.now();
      proyectar(inicio);
      document.getElementById('fzov').appendChild(panel);
      G.FZ_ALBUM?.jugada?.(st,M,pl,tira,w,h,n);
      return true;
    }
    return {
      get activa(){return !fin;},
      lienzos,
      reloj(segundos){restan=segundos;},
      cerrar(ms=260){
        if(!guion||fin||reproduciendo||final)return;
        final=true;
        despues=performance.now()+ms;
        marca=n-1;
      },
      esperar(){
        if(fin||!reproduciendo)return Promise.resolve();
        return new Promise(resolve=>{
          const id=setTimeout(saltar,940);
          omitir=()=>{clearTimeout(id);resolve();};
          panel.onpointerdown=e=>{e.stopPropagation();saltar();};
          window.addEventListener?.('keydown',teclado);
        });
      },
      punto(i,detalle,peso=4){senal(i,peso,detalle);},
      acento(gesto,i){
        if(!guion||fin||reproduciendo||jugada||!n||gesto==='atento'||gesto==='reposo')return;
        marca=n-1;
        senal(i,gesto==='triunfo'?3:gesto==='alegria'?2:1);
      },
      // Llamar solo en la aproximación. Un reloj rojo sigue siendo el
      // respaldo de los títulos que no reconocen una acción concreta.
      preparar(ms=1250) {
        if(fin || reproduciendo || jugada || anticipos>=80) return;
        hasta=Math.max(hasta,performance.now()+Math.min(ms,2600));
        consulta=0;
      },
      destacar(titulo,detalle,foco,cola=5) {
        if(fin || reproduciendo || jugada || !tira || n < 6 || performance.now()-ultimo>185) return;
        jugada={titulo,detalle,foco:foco?.clone(),cuadro:null,restan:Math.max(2,Math.min(8,cola))};
        consulta=0;
      },
      cuadro(t){
        if(fin)return;
        try { if(reproduciendo){
          if(st.dead||st.ahorro||st.rescate||document.hidden||window.kPause?.paused||
             ancho!==fuente.width||alto!==fuente.height||st.lk?.bajoPresion?.())return soltar();
          if(omitir)mando();
          proyectar(t);
        } else registrar(t); }
        catch (_) { soltar(); }
      },
      mostrar(ws,segundos){try{return mostrar(ws,segundos)}catch(_){soltar()}},
      soltar
    };
  };

  const BUSTO = 'buda fenix geisha grulla hakuryu inoshishi kappa kitsune kodama komaa komaun monje neko raijin ryu samurai tengu zumian'.split(' ');
  const face = (c, img) => c && c.pj ? (G.FZ_SEL && G.FZ_SEL.bust ? G.FZ_SEL.bust(c.pj) : BUSTO.includes(c.pj) ? 'img/fiesta/pj-busto/' + c.pj + '.webp' : img(c)) : img(c);
  // Solo los bustos del reparto salen por arriba del aro. Las criaturas
  // coleccionables conservan el encuadre de cuerpo entero.
  const busto = c => BUSTO.includes(c?.pj) ? c.pj : '';
  // Los retratos se colocan en coordenadas de cada pista. Usan los
  // mismos bustos de la previa y se retiran antes de liberar el control.
  G.FZ_UBICAR = (host,pl,datos) => {
    if(!host||pl.length<2||!datos)return;
    const caja=document.createElement('div');
    caja.className='fz-sitios';
    const piezas=pl.map((p,i)=>{
      const b=document.createElement('div'),aro=document.createElement('div');
      const nombre=document.createElement('strong'),img=document.createElement('img');
      const num=document.createElement('small');
      b.className='fz-sitio';aro.className='fz-sitio-aro';
      const nombrePlaza=p.name||p.c?.nick||'J'+(i+1);
      nombre.textContent=nombrePlaza;num.textContent='J'+(i+1);
      const src=p.c&&face(p.c,G.FZK.img);
      img.alt='';img.draggable=false;
      img.onerror=()=>img.remove();
      if(src){img.src=src;aro.append(img);}
      aro.dataset.busto=busto(p.c);
      aro.append(num);b.append(aro,nombre);caja.append(b);
      return b;
    });
    const colocar=()=>{
      const medidas=datos();
      if(!medidas)return;
      piezas.forEach((b,i)=>{
        const a=medidas[i];
        b.style.left=a.x+'%';b.style.top=a.y+'%';
        b.style.setProperty('--tono',a.color||G.FZK.COLS[i]);
        b.dataset.dir=a.dir||'';
      });
    };
    host.append(caja);
    colocar();
    const observer=window.ResizeObserver&&new ResizeObserver(colocar);
    observer?.observe(host);
    return ()=>{observer?.disconnect();caja.remove();};
  };
  if (localStorage.kFzPrevia === '0') return;
  const kind = (tag) => /EQUIPOS/i.test(tag) ? 'Equipos · ' + (tag.match(/\d CONTRA \d/i) || [''])[0].toLowerCase() : /DUELO/i.test(tag) ? 'Duelo' : /PREMIO/i.test(tag) ? 'Premio' : 'Minijuego';
  // Sincronizar por tiempo del medio. Con pausa, repetición y reproducción
  // lenta sigue visible la instrucción del fotograma que está en pantalla.
  const guiar = (o,v,M) => {
    let tomas = G.FZ_ENSAYO?.(M);
    if (!tomas) return;
    const pista = document.createElement('div');
    pista.className = 'fz-mp-pista';
    pista.setAttribute('aria-hidden','true');
    v.after(pista);
    // El jinete del ejemplo se aleja al adelantar a sus rivales. La marca
    // sigue su trayectoria en la película, incluso al ampliar o retroceder.
    const carrera = M === G.FZ_MINI?.caballitos;
    if (!carrera) pista.classList.add('fz-mp-arriba');
    const marca = carrera && document.createElement('div');
    if (marca) {
      marca.className = 'fz-mp-jinete';
      marca.innerHTML = '<svg viewBox="0 0 32 26" aria-hidden="true"><path d="M3 3H29L16 23Z" fill="#ffbd2c" stroke="#522344" stroke-linejoin="round" stroke-width="5"/><path d="M3 3H29L16 23Z" fill="#ffbd2c" stroke="#fff9de" stroke-linejoin="round" stroke-width="2.5"/></svg>';
      v.after(marca);
    }
    const recorrido = [[0,22,40],[10,27,39],[24,29.5,39],[55,31.5,39],[118,32.6,39],
      [128,32.8,34],[139,33,31],[150,33.6,33],[161,35.6,39],[178,38.5,38]];
    let anterior, frame, flechas;
    const pintar = t => {
      let actual = tomas[0];
      for (const toma of tomas) if (t + .001 >= toma.inicio) actual = toma;
      if (anterior !== actual) {
        anterior = actual;
        pista.dataset.estado = actual.estado;
        pista.innerHTML = actual.html;
        flechas = pista.querySelector('.fzm-alterna');
        o.querySelectorAll('.fzm-steps li').forEach((li,i) =>
          li.classList.toggle('fz-mp-paso', i + 1 === actual.paso));
      }
      if (marca) {
        const n = Math.min(t*24,178);
        let i = 1;
        while (i < recorrido.length-1 && n > recorrido[i][0]) i++;
        const [a,x,y] = recorrido[i-1], [b,x2,y2] = recorrido[i];
        const f = (n-a)/(b-a);
        marca.style.transform = `translate(${x+(x2-x)*f}%,${y+(y2-y)*f}%)`;
        // Una entrada cada 13 pasos de 60 Hz, a 24 cuadros/s al arrancar.
        if (flechas) flechas.classList.toggle('derecha', Math.floor((n*2.5-2)/13)%2 === 1);
      }
    };
    const ver = () => pintar(v.currentTime);
    const parar = () => {
      if (frame != null) v.cancelVideoFrameCallback?.(frame);
      frame = null;
    };
    const seguir = () => {
      if (v.paused || frame != null || !v.requestVideoFrameCallback) return;
      frame = v.requestVideoFrameCallback((_,datos) => {
        frame = null;
        pintar(datos.mediaTime);
        seguir();
      });
    };
    if (!v.requestVideoFrameCallback) v.addEventListener('timeupdate', ver);
    v.addEventListener('playing', seguir);
    v.addEventListener('seeked', ver);
    v.addEventListener('pause', parar);
    v.addEventListener('playing', ver);
    return {
      refrescar() { tomas = G.FZ_ENSAYO(M); if (anterior) ver(); },
      ocultar() {
        parar(); anterior = null;
        o.querySelector('.fz-mp-paso')?.classList.remove('fz-mp-paso');
      },
      fin() {
        parar();
        v.removeEventListener('playing', seguir);
        v.removeEventListener('playing', ver);
        v.removeEventListener('pause', parar);
        v.removeEventListener('seeked', ver);
        v.removeEventListener('timeupdate', ver);
      }
    };
  };
  // Solo las personas confirman. Las plazas de la CPU nunca llenan la barra.
  const estadoSalida = modal => {
    const botones = [...modal.querySelectorAll('[data-rd]')];
    const faltan = botones.filter(b => b.getAttribute('aria-pressed') !== 'true');
    const total = botones.length, listos = total - faltan.length;
    const go = modal.querySelector('#go');
    const nombre = faltan[0]?.dataset.jugador;
    go.textContent = !faltan.length ? '¡Empezar!' : total === 1 ? 'Pulsa ¿Listo?' :
      faltan.length === 1 && nombre ? 'Falta ' + nombre : 'Listos ' + listos + ' de ' + total;
    go.style.setProperty('--listos', (total ? 100 * listos / total : 100) + '%');
    go.setAttribute('aria-label', faltan.length ? go.textContent + '. Pendientes: ' +
      faltan.map(b => b.dataset.jugador).join(', ') : go.textContent);
  };
  const P = G.FZ_PREVIA = (M, pl, tag, x) => {
    const { ready, allCpu, head, col, img, esc } = x, R = G.FZ_RITMO, clip = M.clip || (G.FZ_CLIP ? G.FZ_CLIP(M) : ''), test = /PRUEBA/i.test(tag);
    const tp = x.tp, EQ = G.FZ_EQ, tOf = (k) => tp ? (tp.teams[0].includes(k) ? 0 : 1) : -1, ordK = tp ? tp.teams[0].concat(tp.teams[1]) : pl.map((p, k) => k);
    const badge = /<(?:svg|img|span|i)\b/i.test(head) ? head : '';
    const bands = G.FZ_COMO_BANDOS?.(M, tp);
    const player = k => { const p = pl[k]; const h = p.kind === 'human', ay = R && R.can && R.can(p), tt = tOf(k), tq = tt >= 0 && EQ ? ` fq-t" data-tk="${tp.teams[tt].length === 1 ? '独' : EQ.SIDE[tp.cols[tt]].kj}" style="--tc:${EQ.SIDE[tp.cols[tt]].c};--c:${col(p)}` : '';
      return (!bands && tp && k === tp.teams[1][0] ? '<i class="fq-vsdiv">VS</i>' : '') + `<div class="fz-mp-p ${h ? 'hum' : 'cpu'} ${ready[k] ? 'rd' : ''}${tq ? tq : `" style="--c:${col(p)}`}" title="${esc(p.name)}">
        <img class="fz-mp-key" src="${img(p.c)}" alt="" hidden>
        <div class="fz-mp-face" data-busto="${busto(p.c)}">
          <span class="fz-mp-retrato"><img src="${face(p.c, img)}" alt="${esc(p.name)}" draggable="false"></span>
          <i class="fz-mp-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 4.6 4.5L19 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>
        </div>
        ${bands ? `<span class="fz-bando-name">${esc(p.name)}</span>` : ''}
        ${h ? `<button class="fz-ready ${ready[k] ? 'on' : ''}" data-rd="${k}" data-jugador="${esc(p.name)}" aria-label="Listo, ${esc(p.name)}" aria-pressed="${!!ready[k]}">${ready[k] ? '¡Listo!' : '¿Listo?'}</button>` : '<span class="fz-mp-cpu" data-rival="'+k+'">CPU</span>'}
        ${ay ? `<button class="fz-ayu fz-mp-ayu ${R.on(p.pid) ? 'on' : ''}" data-ay="${esc(p.pid)}" title="Los rivales de la compu juegan más despacio">Ayuda: ${R.on(p.pid) ? 'Sí' : 'No'}</button>` : ''}</div>`; };
    const o = document.createElement('div'); o.className = 'ar-ov fz-anim fz-mpov';
    const tema=ficha(M), estacion=G.FZ_ESTACION?.actual(M);
    const pista = G.FZ_PISTA?.(M);
    // Si el vídeo no está en la caché, el ejemplo de la regla especial
    // sigue disponible. No abrir el decodificador hasta pedir el clip.
    const ilustrar = estacion && clip && G.FZ_EDICIONES?.teatro && localStorage.kFzTeatro!=='0';

    // El consejo acompaña al ejemplo, sin cubrir ni el juego ni los botones.
    // Mientras carga o si no se puede reproducir, ocupa el lugar del vídeo.
    const nivel = pista ? ['','Fácil','Medio','Avanzado'][pista.nivel] : '';
    const reto = pista ? `<strong class="fz-mp-reto">${tema?.emblema || ''}${esc(pista.habilidad)}
      <small aria-label="Reto ${nivel}"><svg aria-hidden="true" viewBox="0 0 20 16">${[1,2,3].map(n =>
        `<rect x="${n*7-7}" y="${15-n*5}" width="5" height="${n*5}" rx="1.5" fill="currentColor" opacity="${n <= pista.nivel ? 1 : .25}"/>`).join('')}</svg>${nivel}</small></strong>` : '';
    if (tema) {
      o.classList.add('fz-mp-tema');
      o.style.setProperty('--luz',estacion?.luz || tema.luz);
      o.style.setProperty('--tinta',tema.tinta);
    }
    const band = ({side, role, html}) => `
      <section class="fz-bando" data-color="${tp.cols[side]}" aria-label="${role}">
        <header>
          <div class="fz-bando-title"><small>${side ? 'En solitario' : 'En equipo'}</small><b>${role}</b></div>
          <div class="fz-ctl fz-mp-pl">${tp.teams[side].map(player).join('')}</div>
        </header>
        <div class="fz-bando-copy">${html}</div>
      </section>`;
    const instructions = () => bands ? bands.map(band).join('') : `<b class="fz-mp-tt">${estacion ? esc(estacion.nombre) : 'Cómo se juega'}</b>${G.FZ_PRIMER_GESTO?.(M) || ''}${G.FZ_COMO_HTML ? G.FZ_COMO_HTML(M) : `<p>${M.d}</p>`}`;
    const controls = () => bands && !G.FZ_GPFAM?.() ? '<b>Ejemplo de juego</b>' : G.FZ_COMO_CONTROLES ? G.FZ_COMO_CONTROLES(M) : '';
    const refresh = () => {
      const how = o.querySelector('.fz-mp-how'), top = how.scrollTop;
      // No sustituir las fotos y los botones al conectar un mando. Conservan el foco y el estado de cada plaza.
      if (bands) {
        const next = G.FZ_COMO_BANDOS(M, tp);
        how.querySelectorAll('.fz-bando-copy').forEach((el, i) => { el.innerHTML = next[i].html; });
      } else how.innerHTML = instructions();
      how.scrollTop = top;
      if (!bands) how.querySelector('.fz-mp-tt')?.append(mas);
      verPasos();
      o.querySelector('.fz-mp-keys').innerHTML = controls();
      guia?.refrescar();
    };
    o.innerHTML = `<div class="modal fz-mi fz-mp${bands ? ' fz-mp-bandos' : ''}">
      <small class="fz-mp-tag">${tema ? tema.emblema : ''}${test ? 'Prueba · ' : ''}${kind(tag)}${tema ? '<span class="fz-mp-meta">'+(estacion ? (bands ? esc(estacion.nombre) : 'Edición especial') : tema.meta)+'</span>' : ''}${x.premio ? `<span class="fz-mp-premio">Hasta ${x.premio} monedas</span>` : ''}</small>
      <h2 class="fz-mp-h">${badge} <span>${esc(M.n)}</span></h2>
      <div class="fz-mp-body">
        <div class="fz-mp-demo">
          <div class="fz-mp-clip wait">
            ${clip ? `<video muted loop playsinline webkit-playsinline preload="auto" disablepictureinpicture disableremoteplayback aria-label="Demostración de ${esc(M.n)}"></video>` : ''}
            <div class="fz-mp-noclip">
              ${pista ? reto : '<strong>Prueba sin perder puntos</strong>'}
              <span>${pista ? esc(pista.consejo) : 'Elige Practicar para ensayar antes de la partida.'}</span>
              ${clip ? '<button type="button" class="fz-mp-retry" data-notacto hidden>Ver ejemplo</button>' : ''}
            </div>
            <i class="fz-mp-progress"></i>
          </div>
          <div class="fz-mp-tools">
            <div class="fz-mp-keys">${controls()}</div>
            ${clip ? `<div class="fz-mp-player" role="group" aria-label="Ver el ejemplo" hidden>
              ${ilustrar ? '<button type="button" data-film="modo" hidden>Ver clásico</button>' : ''}
              <button type="button" data-film="inicio" aria-label="Ver desde el principio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 2.3 8M4 4v6h6"/></svg></button>
              <button type="button" data-film="pausa" aria-label="Pausar ejemplo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14m8-14v14"/><path d="M7 5l11 7-11 7z"/></svg></button>
              <button type="button" data-film="lento" aria-label="Cámara lenta" aria-pressed="false">1×</button>
              <button type="button" data-film="ampliar" aria-expanded="false" aria-label="Ampliar ejemplo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg><span>Volver</span></button>
            </div>` : ''}
          </div>
          ${clip && pista ? `<div class="fz-mp-consejo">${reto}<span>${esc(pista.consejo)}</span></div>` : ''}
        </div>
        <div class="fz-mp-how">${instructions()}</div>
      </div>
      <div class="fz-mp-foot">
        ${bands ? '' : `<div class="fz-ctl fz-mp-pl">${ordK.map(player).join('')}</div>`}
        <div class="fz-mp-btns">
          ${!allCpu && R?.elegirRitmo ? '<button class="fz-mp-ritmo" type="button" data-film="ritmo" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 32 22"><path d="M4 17a12 12 0 1 1 24 0M8 13l2 1m14-1-2 1M16 9V7"/><path d="M16 17l7-8"/><circle cx="16" cy="17" r="1.5"/></svg><span></span></button>':''}
          <button class="btn ghost" id="pr" data-tacto="opt">Practicar</button><button class="btn" id="go" data-tacto="ok" aria-live="polite" ${ready.every(v => v) ? '' : 'disabled'}>¡Empezar!</button></div>
      </div>
      ${allCpu ? '<button class="btn ghost fz-skipcpu fz-mp-sk" id="sk">Saltar <small>(solo juega la compu)</small></button>' : ''}
    </div>`;
    // fiesta.js resuelve su promesa con onclick. En la salida se conserva un
    // único destino hasta terminar el fundido, incluso con varios mandos.
    const modal = o.querySelector('.fz-mp');
    estadoSalida(modal);
    const ritmo=modal.querySelector('.fz-mp-ritmo');
    if(ritmo){
      const actualizar=()=>{
        const lento=R.tranquilo(M);
        ritmo.querySelector('span').textContent=lento?'Suave':'Normal';
        ritmo.setAttribute('aria-label','Ritmo de juego '+(lento?'suave. Volver al normal':'normal. Jugar más despacio'));
        ritmo.setAttribute('aria-pressed',String(lento));
      };
      ritmo.onclick=()=>{R.elegirRitmo(M,!R.tranquilo(M));actualizar();};
      actualizar();
    }
    // El nivel anunciado debe coincidir con el que se aplica a los rivales,
    // incluso si la familia cambia la ayuda tras confirmar las plazas.
    function rivales(){
      const apoyo=pl.map(p=>R?.ayuda?.(p));
      for(const el of modal.querySelectorAll('[data-rival]')){
        const i=Number(el.dataset.rival), familia=tp?.teams[tOf(i)]?.some(k=>apoyo[k]);
        const nivel=Math.max(0,(pl[i].lvl??1)-(apoyo.some(Boolean)&&!familia?1:0));
        el.textContent=['Fácil','Normal','Difícil'][nivel];
        el.setAttribute('aria-label','CPU '+el.textContent);
      }
    }
    rivales();
    modal.addEventListener('click',e=>{if(e.target.closest('[data-ay]'))rivales();});
    // Cuando hay más pasos debajo del pliegue, ofrecer el siguiente grupo
    // sin obligar a descubrir por casualidad el desplazamiento del panel.
    const how=o.querySelector('.fz-mp-how');
    const mas=document.createElement('button');
    mas.type='button';
    mas.className='fz-mp-mas';
    mas.dataset.film='pasos';
    mas.hidden=true;
    const verPasos=()=>{
      const alto=how.clientHeight;
      mas.hidden=!alto || how.scrollHeight<=alto+3;
      const volver=how.scrollTop+alto>=how.scrollHeight-3;
      const texto=volver?'Volver arriba':'Más pasos';
      if (mas.textContent!==texto) mas.textContent=texto;
      mas.dataset.volver=volver?'si':'no';
    };
    mas.onclick=()=>{
      const volver=mas.dataset.volver==='si';
      how.scrollTop=volver ? 0 : how.scrollTop+Math.max(30,how.clientHeight-64);
      verPasos();
    };
    how.addEventListener('scroll',verPasos,{passive:true});
    o.querySelector('.fz-mp-tt')?.append(mas);
    if (bands) o.querySelector('.fz-mp-h').append(mas);
    modal.addEventListener('click', e => {
      const b = e.target.closest('#pr,#go,#sk');
      if (!b || b.disabled || !b.onclick || modal.classList.contains('fz-mp-out')) return;
      const launch = b.onclick;
      b.onclick = null;
      modal.classList.add('fz-mp-out');
      b.classList.add('fz-mp-picked');
      modal.querySelectorAll('button').forEach(el => { el.disabled = true; });
      const end = () => { if (o.isConnected) launch.call(b, e); };
      setTimeout(end, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 230);
    }, true);
    document.body.appendChild(o);
    const medir=window.ResizeObserver && new ResizeObserver(verPasos);
    medir?.observe(how);
    medir?.observe(o.querySelector('.fz-mp-demo'));
    verPasos();
    addEventListener('kotodama-pad', refresh);
    const v = o.querySelector('video'), cl = o.querySelector('.fz-mp-clip');
    const guia = v && guiar(o,v,M);
    let timer, disposed = false;
    if (v) {
      const retry = cl.querySelector('.fz-mp-retry'), bar = cl.querySelector('.fz-mp-progress');
      const player = o.querySelector('.fz-mp-player');
      const pause = player.querySelector('[data-film="pausa"]');
      const slow = player.querySelector('[data-film="lento"]');
      // El mismo vídeo al ampliar conserva el instante, la pausa y la
      // velocidad. No abrir otro reproductor ni salir de la aplicación en iOS.
      const ampliar = player.querySelector('[data-film="ampliar"]');
      let scroll = 0;
      const cine = on => {
        if (on === modal.classList.contains('fz-mp-cine')) return;
        if (on) scroll = modal.scrollTop;
        modal.classList.toggle('fz-mp-cine',on);
        modal.scrollTop = on ? 0 : scroll;
        ampliar.setAttribute('aria-expanded',String(on));
        ampliar.setAttribute('aria-label',on ? 'Volver a las instrucciones' : 'Ampliar ejemplo');
        if (on) document.addEventListener('keydown', escape);
        else document.removeEventListener('keydown', escape);
      };
      const escape = e => { if (e.key === 'Escape') { e.preventDefault(); cine(false); } };
      ampliar.onclick = () => cine(!modal.classList.contains('fz-mp-cine'));
      v.onclick = () => { if (!player.hidden) ampliar.click(); };
      let attempt = 0, stopped = false;
      const state = paused => {
        stopped = paused;
        pause.classList.toggle('reanudar', paused);
        pause.setAttribute('aria-label', paused ? 'Continuar ejemplo' : 'Pausar ejemplo');
      };
      const modo = player.querySelector('[data-film="modo"]');
      const lienzo = modo && document.createElement('canvas');
      let ilustrado = false, reloj = 0, velocidad = 1, anterior, cuadro, ultima = -1;
      let escena, repaso, paso=-1;
      if (lienzo) {
        lienzo.width=640; lienzo.height=360;
        lienzo.className='fz-mp-regla';
        lienzo.setAttribute('role','img');
        lienzo.setAttribute('aria-label', estacion.nombre + '. ' + (estacion.regla || estacion.meta));
        try {
          escena=G.FZ_EDICIONES.teatro(G.FZ_COMO_KEY(M),lienzo);
          escena?.(0);
        } catch (_) { escena=null; }
      }
      const parar = () => {
        if (cuadro!=null) cancelAnimationFrame(cuadro);
        anterior=cuadro=null;
      };
      const animar = ahora => {
        if (!ilustrado || disposed || !o.isConnected) return;
        if (anterior!=null) reloj=(reloj+Math.min(.1,Math.max(0,(ahora-anterior)/1000))*velocidad)%6;
        anterior=ahora;
        // 30 muestras por segundo aun con pantallas de 120 Hz.
        const muestra=Math.floor(reloj*30);
        if (ultima!==muestra) {
          ultima=muestra;
          escena(reloj);
          if (paso!==Math.floor(reloj/2)) {
            paso=Math.floor(reloj/2);
            lienzo.setAttribute('aria-label',estacion.nombre+'. Paso '+(paso+1)+' de 3. '+(escena.pasos?.[paso] || estacion.regla || estacion.meta || ''));
          }
          bar.style.transform='scaleX('+(reloj/6)+')';
        }
        if (!stopped && !document.hidden) cuadro=requestAnimationFrame(animar);
      };
      const teatro = (on, pausa=false) => {
        parar();
        ilustrado=on;
        ++attempt; clearTimeout(timer);
        cl.classList.toggle('ilustrada',on);
        modo.textContent=on?'Ver clásico':'Ver regla';
        modo.setAttribute('aria-label',on?'Ver el vídeo del juego base':'Ver la regla de esta edición');
        lienzo.hidden=repaso.hidden=!on;
        ultima=-1;
        state(pausa);
        if (!on) { play(); return; }
        v.pause();
        if (v.hasAttribute('src')) { v.removeAttribute('src'); v.load(); }
        guia?.ocultar();
        cl.classList.remove('wait');
        player.hidden=false;retry.hidden=true;
        animar(performance.now());
      };
      if (escena) {
        v.after(lienzo);
        // Se puede estudiar una señal sin perseguirla con el botón de pausa.
        // Las flechas conservan el foco y el centro sigue ampliando la imagen.
        repaso=document.createElement('div');
        repaso.className='fz-mp-repaso';
        for (const d of [-1,1]) {
          const b=document.createElement('button');
          b.type='button';
          b.dataset.film=d<0?'anterior':'siguiente';
          b.setAttribute('aria-label',d<0?'Paso anterior':'Paso siguiente');
          b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
          b.onclick=()=>{
            parar();
            state(true);
            reloj=2*((Math.floor(reloj/2)+3+d)%3)+1.22;
            animar(performance.now());
          };
          repaso.append(b);
        }
        cl.append(repaso);
        modo.hidden=false;
        modo.onclick=()=>teatro(!ilustrado);
        lienzo.onclick=()=>ampliar.click();
      }
      const fallback = () => {
        if (disposed || ilustrado) return;
        if (escena) {
          teatro(true,matchMedia('(prefers-reduced-motion: reduce)').matches);
          modo.textContent='Reintentar';
          return;
        }
        if (attempt > 1) {
          retry.textContent = 'Reintentar';
          if (!pista) cl.querySelector('.fz-mp-noclip span').textContent = 'Si el vídeo no arranca, toca Reintentar o elige Practicar.';
        }
        guia?.ocultar();
        cine(false); clearTimeout(timer); player.hidden = true; retry.hidden = false; cl.classList.add('wait');
      };
      const play = () => {
        if (disposed || document.hidden) return;
        if (ilustrado) { parar(); animar(performance.now()); return; }
        const n = ++attempt;
        clearTimeout(timer); retry.hidden = true;
        timer = setTimeout(fallback, 5000);
        // Safari consulta las propiedades al iniciar la reproducción en línea.
        v.defaultMuted = v.muted = v.playsInline = true;
        try {
          if (!v.getAttribute('src') || v.error) v.src = clip;
          const playing = v.play();
          if (playing) playing.catch(() => { if (n === attempt) fallback(); });
        } catch (e) { fallback(); }
      };
      v.addEventListener('playing', () => {
        if (disposed || ilustrado || stopped || document.hidden) { v.pause(); return; }
        clearTimeout(timer); cl.classList.remove('wait'); retry.hidden = true; player.hidden = false;
      });
      v.addEventListener('timeupdate', () => {
        if (!ilustrado && v.duration > 0) bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
      });
      v.addEventListener('error', fallback);
      // La velocidad solo afecta a este vídeo, nunca al tiempo de la partida.
      pause.onclick = () => {
        state(!stopped);
        if (stopped) { parar(); ++attempt; clearTimeout(timer); v.pause(); }
        else play();
      };
      player.querySelector('[data-film="inicio"]').onclick = () => {
        if (ilustrado) { reloj=0; state(false); play(); return; }
        v.currentTime = 0;
        if (v.paused) { state(false); play(); }
      };
      slow.onclick = () => {
        velocidad = velocidad === 1 ? .5 : 1;
        v.defaultPlaybackRate = v.playbackRate = velocidad;
        slow.textContent = velocidad === 1 ? '1×' : '½×';
        slow.setAttribute('aria-pressed', String(velocidad !== 1));
      };
      // tacto.js trata play() como audio, aunque la película esté silenciada.
      retry.onclick = () => { K.tacto?.play('game'); state(false); play(); };
      const visibility = () => {
        if (document.hidden) { parar(); ++attempt; clearTimeout(timer); v.pause(); }
        else {
          // Espera al reloj del juego. Safari puede haber parado el vídeo antes
          // del evento y la pausa manual del ejemplo se debe respetar.
          setTimeout(() => { if (!disposed && !stopped && v.paused && retry.hidden) play(); }, 0);
        }
      };
      document.addEventListener('visibilitychange', visibility);
      // Al cerrar se libera el decodificador y se evita que una promesa tardía lo reactive.
      new MutationObserver((_, ob) => {
        if (o.isConnected) return;
        parar();
        if (lienzo) lienzo.width=lienzo.height=0;
        medir?.disconnect();
        disposed = true; guia?.fin(); ob.disconnect(); clearTimeout(timer);
        document.removeEventListener('visibilitychange', visibility);
        document.removeEventListener('keydown', escape);
        removeEventListener('kotodama-pad', refresh);
        v.pause(); v.removeAttribute('src'); v.load();
      }).observe(document.body, { childList: true });
      const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (escena) { teatro(true,quieto); verPasos(); }
      else if (quieto) fallback();
      else play();
    } else {
      new MutationObserver((_, ob) => {
        if (!o.isConnected) { medir?.disconnect(); ob.disconnect(); removeEventListener('kotodama-pad', refresh); }
      }).observe(document.body, { childList: true });
    }
    return o;
  };
  P.ready = (b, on) => {
    b.setAttribute('aria-pressed', String(on));
    const modal = b.closest('.fz-mp');
    if (modal) estadoSalida(modal);
    b.textContent = on ? '¡Listo!' : '¿Listo?'; const c = b.closest('.fz-mp-p'); if (c) { c.classList.toggle('rd', on); if (on) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } } };
})();
