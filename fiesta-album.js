// Recuerdos de una partida. Se guardan plazas y marcas, nunca imágenes ni nombres.
(() => {
  const G = K.games, activo = () => localStorage.kFzAlbum !== '0';
  function datos(s) {
    if (!s || !activo() || !s.pl?.length) return;
    if (!s.album || !Array.isArray(s.album.origen)) s.album = {origen:[]};
    return s.album;
  }
  // Una marca de la mesa, no del perfil. No contamos rondas omitidas,
  // compañeros que se separan ni empates como triunfos consecutivos.
  function marca(s,ganadores) {
    if(!s?.st || s.test || !s.pl.every(p=>p.sx) || !ganadores.length || !ganadores.every(i=>s.pl[i]))return;
    const a=datos(s);
    if(!a||a.serie?.r===s.round)return;
    const anterior=a.serie;
    const n=s.pl.map((_,i)=>ganadores.includes(i)?
      1+(anterior?.r===s.round-1?(anterior.n?.[i]||0):0):0);
    a.serie={r:s.round,n};
    const max=Math.max(...n);
    if(max<2 || max<=(a.record?.n||1))return;
    const [i,j,h]=ganadores.filter(i=>n[i]===max);
    a.record={i,j,h,r:s.round,n:max};
    G.FZ_REACT?.aplauso?.(s,'record',i);
  }
  function puestos(s) {
    const a = datos(s);
    if (!a) return;
    const r = Math.min(s.round, s.rounds);
    const previa=a.subida;
    s.pl.forEach((p,i)=>{
      const lugar=1+s.pl.filter(q=>q.lan>p.lan || (q.lan===p.lan && q.f>p.f)).length;
      const antes=a.origen[i];
      if (!antes || lugar>antes.lugar) a.origen[i]={lugar,r};
      else if (antes.lugar-lugar>(a.subida?.valor||0))
        a.subida={i,r,desde:antes.r,antes:antes.lugar,lugar,valor:antes.lugar-lugar};
    });
    if(a.subida!==previa && (a.subida.lugar===1 || a.subida.valor>=2))
      G.FZ_REACT?.aplauso?.(s,'remontada',a.subida.i);
  }
  function reto(s, id, orden) {
    const a=datos(s), puntos=orden?.sc;
    if(!a || !orden || orden.length<2 || !Array.isArray(puntos) || puntos.length!==orden.length ||
       !puntos.slice(0,2).every(Number.isFinite)){
      seleccionar(s,id,null,false);
      return;
    }
    const [x,y]=puntos, margen=Math.abs(x-y);
    if(!margen){
      const empatados=orden.filter((_,j)=>puntos[j]===x);
      travesura(s,orden[0],'empate',...empatados.slice(1));
      seleccionar(s,id,orden[0],false);
      return;
    }
    marca(s,[orden[0]]);
    // Se compara la diferencia relativa, sin confundir los milisegundos de una carrera con puntos.
    const tiempo=!s.st?.neo && ((id==='carritos' && x>=55000 && y>=55000) ||
      (id==='caballitos' && x<=0 && y<=0 && x>-60000 && y>-60000));
    const diferencia=margen/(tiempo?Math.max(1,id==='carritos'?100000-y:-y):Math.max(1,Math.abs(x),Math.abs(y)));
    const mejor=!a.ajustada||diferencia<a.ajustada.diferencia;
    seleccionar(s,id,orden[0],mejor);
    if(mejor){
      a.ajustada={i:orden[0],j:orden[1],r:s.round,id,diferencia,ms:tiempo?margen:0};
      if(s.st?.neo)a.ajustada.arcade=true;
    }
  }
  const anecdotas={
    equipo:['¡Menudo equipo!',1], empate:['¡Como dos gotas de agua!',2],
    vuelo:['Un viaje en estrella',3], zorro:['¡Por ahí va el zorro!',4], solo:['¡Uno contra todos!',5]
  };
  function travesura(s,i,tipo,j,h,l) {
    const a=datos(s), nivel=anecdotas[tipo]?.[1];
    if(tipo==='solo'||tipo==='equipo')marca(s,[i,j,h].filter(Number.isInteger));
    if(nivel&&tipo!=='zorro')instante(s,i,anecdotas[tipo][0],tipo==='vuelo'?980:510);
    if(a && nivel && nivel>(a.risa?.nivel||0)) a.risa={i,j,h,l,r:s.round,tipo,nivel};
  }
  function lista(s){
    const a=s.album||{}, recuerdos=[];
    function foto(k,ev,titulo,detalle){
      if(!ev || !Number.isInteger(ev.i)||!s.pl[ev.i])return;
      const elenco=[ev.i,ev.j,ev.h,ev.l].filter(i=>Number.isInteger(i)&&s.pl[i]);
      recuerdos.push({k,elenco,r:ev.r,titulo,detalle});
    }
    const u=a.subida, f=a.ajustada, b=a.risa;
    if(u) foto('salto',u,'La gran remontada', 'Del '+u.antes+'.º al '+u.lugar+'.º puesto');
    const arcade=f && G.FZ_ARCADE?.lista?.find(m=>m.id===f.id);
    const juego=f && (f.arcade?arcade:G.FZ_MINI?.[f.id]||arcade);
    if(juego) foto('meta',f,'La victoria más ajustada',
      juego.n+(f.ms?' · '+f.ms+' ms':''));
    if(b && Object.prototype.hasOwnProperty.call(anecdotas,b.tipo))foto(b.tipo,b,anecdotas[b.tipo][0],{
      zorro:'La visita más traviesa',vuelo:'Un atajo entre destellos',solo:'Victoria en solitario',
      empate:'Compartieron el primer puesto',equipo:'Ganaron juntos'
    }[b.tipo]);
    if(a.record)foto('racha',a.record,'Récord de la partida',a.record.n+' rondas seguidas ganando');
    // Un mismo lugar puede haberlo descubierto toda la familia en rondas distintas.
    for(const ev of Array.isArray(a.lugares)?a.lugares:[]) {
      if(ev?.bi===s.bi && Object.prototype.hasOwnProperty.call(lugares,ev.id))
        foto(ev.id,ev,...lugares[ev.id]);
    }
    const l=a.leyenda;
    const t=a.alianza;
    if(t)foto('amistad',t,'Amigos de siempre',t.n+' victorias juntos en esta partida');
    const vuelta=a.revancha;
    if(vuelta)foto('revancha',vuelta,'¡Le dio la vuelta!','Ganó tras '+vuelta.n+' derrotas seguidas');
    if(l)foto('campeon',l,'Rivalidad legendaria',l.ganador==null?'Insignia compartida':'Insignia de '+(s.pl[l.ganador]?.name||'la noche'));
    return recuerdos;
  }
  // Tanuki elige momentos reales y conserva el orden del resto de las postales.
  // Incluso sin grabación, al reanudar se puede hojear la partida completa.
  function edicion(s,guion,postales){
    const serie=[...guion,...postales], portada=[];
    for(const tipos of [['meta','revancha','racha','solo','equipo'],['salto'],
        ['zorro','empate','vuelo','instante'],['racha','amistad','campeon']]){
      const foto=tipos.map(k=>serie.find(f=>f.k===k&&!portada.includes(f))).find(Boolean);
      if(foto)portada.push(foto);
    }
    if(!portada.length && !serie.length){
      const pasos=Math.max(...s.pl.map(p=>p.sx?.steps||0));
      if(pasos>0)portada.push({k:'paseo',elenco:s.pl.map((_,i)=>i).filter(i=>s.pl[i].sx?.steps===pasos),
        r:s.rounds,titulo:'La gran caminata',detalle:pasos+' casillas recorridas'});
    }
    return portada.concat(serie.filter(f=>!portada.includes(f)));
  }
  const comentarios={
    salto:'¡Y eso que venía desde atrás!',meta:'¡Por un pelo! Casi se me cae el sombrero.',
    empate:'¡Hasta yo tuve que contar dos veces!',racha:'¡Y otra más! He perdido la cuenta.',
    equipo:'¡Así se hace, en equipo!',solo:'¡Ni todos juntos pudieron pararte!',
    zorro:'¿Alguien ha visto mi monedero?',vuelo:'¡Desde ahí se veía mi casa!',
    revancha:'Sabía que volverías a intentarlo.',amistad:'¡La próxima quiero ir con vosotros!',
    campeon:'Creo que esto pide una revancha.',instante:'¡Menos mal que saqué la cámara!',
    paseo:'¡Mañana me pongo las sandalias nuevas!'
  };
  function mostrar(s,contenedor,retrato){
    if(!activo())return;
    const guion=lista(s), serie=edicion(s,guion,postales.get(s.st)||[]), botonFin=contenedor.querySelector('#ok');
    if(!serie.length||!botonFin)return;
    const album=document.createElement('section');
    album.className='fza-libro';album.setAttribute('aria-label','Álbum de Tanuki');
    album.innerHTML='<div class="fza-hoja"></div><div class="fza-pie"><span></span><button type="button">Siguiente recuerdo</button></div>';
    const hoja=album.firstElementChild, boton=album.querySelector('button');
    const franja=document.createElement('header');
    franja.className='fza-tanuki';
    franja.innerHTML='<img src="img/fiesta/pj-cut/tanuki-luz.webp" alt=""><div><b>Álbum de Tanuki</b><span></span></div><i aria-hidden="true">旅</i>';
    franja.firstChild.onerror=()=>{franja.firstChild.hidden=true;};
    hoja.before(franja);
    hoja.setAttribute('aria-live','polite');
    let pagina=0;
    function pintar(){
      medallas.forEach((b,j)=>b.setAttribute('aria-current',String(j===pagina)));
      if(tira.isConnected){
        const b=medallas[pagina];tira.scrollLeft=b.offsetLeft-(tira.clientWidth-b.offsetWidth)/2;
      }
      const f=serie[pagina], p=f.elenco.map(i=>s.pl[i]);
      franja.querySelector('span').textContent=comentarios[f.k]||'¡Encontramos un rincón secreto!';
      hoja.dataset.tema=f.k;
      hoja.style.setProperty('--fza-tinta',insignia(f.k)[1]);
      hoja.innerHTML='<div class="fza-figuras"></div><div class="fza-texto"><small></small><strong></strong><span></span><b></b></div>';
      const figuras=hoja.firstElementChild;
      if(f.src){
        const foto=new Image();foto.src=f.src;foto.alt=f.titulo;figuras.append(foto);
      }else for(const jugador of p){
        const img=new Image();
        img.alt='';img.src=retrato(jugador.c);
        img.onerror=()=>{img.onerror=null;img.src=G._fzImg(jugador.c);};
        figuras.append(img);
      }
      const nombres=p.map(j=>j.name);
      if(f.k==='salto' && s.album?.subida){
        const sello=document.createElement('em');
        sello.textContent='+'+s.album.subida.valor;
        sello.className='fza-subida';figuras.append(sello);
      }
      const lineas=[(G.FZ_BOARDS?.[s.bi]?.city||'Fiesta')+' · Ronda '+f.r, f.titulo,f.detalle,f.k==='meta'?nombres.join(' frente a '):unir(nombres)];
      Array.from(hoja.lastElementChild.children).forEach((e,i)=>e.textContent=lineas[i]);
      album.querySelector('.fza-pie span').textContent=(pagina+1)+' de '+serie.length;
      boton.textContent=serie.length===1?'Volver a ver':pagina===serie.length-1?'Inicio':'Siguiente';
    }
    const anterior=document.createElement('button');
    anterior.type='button';anterior.textContent='Anterior';anterior.className='fza-atras';
    anterior.onclick=e=>{e.stopPropagation();pagina=(pagina+serie.length-1)%serie.length;pintar();K.sfx?.tap?.();};
    if(serie.length>1)boton.before(anterior);
    const tira=document.createElement('div');
    tira.className='fza-indice';tira.setAttribute('aria-label','Recuerdos de esta partida');
    const medallas=serie.map((f,i)=>{
      const marca=document.createElement('button');
      marca.type='button';marca.title=f.titulo;marca.setAttribute('aria-label',f.titulo+', ronda '+f.r);
      marca.style.setProperty('--sello',insignia(f.k)[1]);
      if(f.src){const im=new Image();im.src=f.src;im.alt='';marca.append(im);}
      else marca.textContent=insignia(f.k)[0];
      marca.onclick=e=>{e.stopPropagation();pagina=i;pintar();K.sfx?.tap?.();};
      tira.append(marca);return marca;
    });
    if(serie.length>1)hoja.after(tira);
    boton.onclick=e=>{
      e.stopPropagation();
      pagina=(pagina+1)%serie.length;
      pintar();
      K.sfx?.tap?.();
      const tema=hoja.dataset.tema;
      K.VOZ?.dialogo?.(['salto','meta','zorro','equipo'].includes(tema)?tema:'otra',album,true)?.catch(()=>{});
    };
    botonFin.before(album);
    pintar();
    if(cine()&&guion.length){
      const ver=document.createElement('button');
      ver.type='button';ver.textContent='Ver película';ver.className='fza-ver';
      album.querySelector('.fza-pie span').after(ver);
      ver.onclick=()=>pelicula(s,contenedor,guion,retrato);
      if(!G.FZ_FINAL?._U?.skip)ver.onclick();
    }
  }
  const lugares={
    ballena:['La ballena del cielo','El circuito sobre las nubes del Fuji'],
    gatos:['El barrio de los gatos','De compras con Mikan'],
    tinta:['El mundo de tinta','Volvió el color al paisaje'],
    tambor:['Festival de los tambores','Ocho golpes bajo los faroles'],
    kohi:['Kohi','Una chispa de fuego salió del cascarón'],
    sui:['Sui','Una nutria de río salió del cascarón'],
    mugi:['Mugi','Un brote de trigo salió del cascarón'],
    mercado:['El mercado flotante','Las barcas del estanque'],
    espejo:['El pabellón invertido','Tres carpas bajo el oro'],
    nocturno:['El último tren','La estación oculta de Shibuya'],
    floracion:['La erupción de flores','Por encima de los cerezos'],
    daruma:['El taller de los deseos','El ojo del daruma'],
    shishi:['La danza del león','El rugido de Osaka'],
    hotaru:['El lago de los faroles','Luciérnagas en Kasuga'],
    yuki:['La madriguera de nieve','El conejo de Zōjō-ji'],
    fuji:['El mar de nubes','Al amanecer, sobre el Fuji'],
    kyoto:['El desfile de los cien espíritus','Los faroles de Kioto'],
    nara:['El ciervo blanco','Al pie del árbol milenario'],
    shibuya:['Tokio desde las alturas','Fuegos en la azotea de Shibuya'],
    miyajima:['La isla de la grulla','El torii de Miyajima']
  };
  const cine=()=>activo() && localStorage.kFzPelicula!=='0' && localStorage.kCine!=='0'
    && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function descubrir(s,i,id){
    const a=datos(s);
    if(!a||!Number.isInteger(i)||!s.pl[i]||!Object.prototype.hasOwnProperty.call(lugares,id))return;
    const visitas=a.lugares ||= [];
    if(visitas.some(v=>v.i===i && v.id===id && v.bi===s.bi))return;
    const primera=!visitas.some(v=>v.id===id);
    visitas.push({i,id,r:s.round,bi:s.bi});
    if(primera)G.FZ_REACT?.aplauso?.(s,'especial',i);
    if(primera){grabar(s,id,i);instante(s,i,lugares[id][0],620);}
  }
  // Tres tiras y, durante una llegada, una candidata en memoria. Cada una
  // ocupa a lo sumo 12 x 43 000 píxeles. Los personajes del podio toman el
  // relevo si el jugador gira la pantalla, reanuda o hay presión gráfica.
  const tiras=new WeakMap();
  const liberar=c=>{if(c?.cv)c.cv.width=c.cv.height=0;};
  function poner(st,clave,clip){
    let clips=tiras.get(st);
    if(!clips)tiras.set(st,clips={});
    liberar(clips[clave]);
    clips[clave]=clip;
  }
  // Si el sistema suspende Safari se pueden soltar las tiras sin
  // interrumpir el turno ni borrar los hitos de la partida. El visor
  // abierto tiene referencias vivas y termina por su ruta habitual.
  function suspender(){
    const st=G._fz?.()?.st;
    if(!st||st.finPelicula||!st.movil)return;
    st.filmando=st.postal=null;
    Object.values(tiras.get(st)||{}).forEach(liberar);
    tiras.delete(st);
  }
  if(typeof document!=='undefined'){
    document.addEventListener?.('visibilitychange',()=>{if(document.hidden)suspender();});
    document.addEventListener?.('webglcontextlost',e=>{
      if(e.target===G._fz?.()?.st?.r?.domElement)suspender();
    },true);
  }
  function soltar(st){
    st.finPelicula?.();
    st.filmando=st.postal=null;postales.delete(st);
    Object.values(tiras.get(st)||{}).forEach(liberar);
    tiras.delete(st);
  }
  function cinta(st,w,h,k,i,r,id){
    if(!st || !cine() || st.dead || st.ahorro || st.rescate || st.lk?.bajoPresion?.() || document.hidden ||
      localStorage.kFzRepetir==='0' || localStorage.kFzRepeticion==='0')return;
    const factor=Math.min(1,390/Math.max(w,h),Math.sqrt(43000/(w*h)));
    w=Math.floor(w*factor);h=Math.floor(h*factor);
    if(!(w>=88 && h>=88))return;
    const cv=document.createElement('canvas');
    cv.width=w*4;cv.height=h*3;
    const ctx=cv.getContext('2d',{alpha:false});
    if(ctx)return {cv,ctx,w,h,k,i,r,id,n:0};
    cv.width=cv.height=0;
  }
  function copiar(c,fuente,x,y,w,h){
    c.ctx.drawImage(fuente,x,y,w,h,c.n%4*c.w,(c.n>>2)*c.h,c.w,c.h);
    c.n++;
  }
  // Solo se graba al final de los cuadros solicitados. El lienzo WebGL
  // sigue visible, sin preserveDrawingBuffer ni lecturas de píxeles a JS.
  // En Shibuya la ciudad de píxeles sustituye a la vista 3D. Si se
  // abre un viaje, la fuente vuelve a ser el lienzo de la escena prestada.
  function superficie(st){
    const pixel=st?.neo?.escena?.cv;
    return pixel && !pixel.hidden && !st.render2 ? pixel : st?.r?.domElement;
  }
  function grabar(s,k,i,id){
    const st=s.st, fuente=superficie(st);
    if(!fuente||st.filmando)return;
    try {
      const {width:w,height:h}=fuente, escena=st.s, pintar=st.render2;
      const c=cinta(st,w,h,k,i,s.round,id);
      if(!c)return;
      const clave=id?'candidata':k==='zorro'?'risa':'viaje';
      poner(st,clave,c);
      let ultimo=-Infinity,lentas=0;
      function cancelar(){
        st.filmando=null;
        poner(st,clave,null);
      }
      st.filmando=t=>{
        try {
          if(t-ultimo<78)return;
          if(st.dead || st.rescate || st.ahorro || superficie(st)!==fuente || st.s!==escena || st.render2!==pintar || document.hidden || window.kPause?.paused ||
             fuente.width!==w || fuente.height!==h || st.lk?.bajoPresion?.() || (c.n && t-ultimo>240))
            return cancelar();
          const inicio=performance.now();
          copiar(c,fuente,0,0,w,h);
          const ms=performance.now()-inicio;
          if(ms>10 || (ms>3 && ++lentas>=2))return cancelar();
          ultimo=t;
          if(c.n===12)st.filmando=null;
        }catch(_){cancelar();}
      };
    }catch(_){ /* La aventura nunca depende de la captura. */ }
  }
  function zorro(s,i){
    instante(s,i,'¡Por ahí va el zorro!',480);
    if(s.album?.risa?.tipo==='zorro' && s.album.risa.r===s.round && s.album.risa.i===i)
      grabar(s,'zorro',i);
  }
  function carrera(st,id,orden){
    const s=G._fz?.();
    if(s?.st!==st || !st.toma || !orden?.length || s.test)return;
    grabar(s,'meta',orden[0],id);
  }
  function jugada(st,M,pl,fuente,w,h,n){
    // Reutilizar el anillo de la repetición del minijuego. No se graba
    // en los entrenamientos ni se vuelve a leer la pantalla del tablero.
    const s=G._fz?.();
    if(!s || s.st!==st || pl!==s.pl || s.test)return;
    const id=Object.keys(G.FZ_MINI||{}).find(key=>G.FZ_MINI[key]===M);
    if(!id || id==='carritos'||id==='caballitos')return;
    // Soltar primero el candidato descartado. En una ronda interrumpida
    // o sin ocho cuadros válidos no se reserva otra tira completa.
    const prev=tiras.get(st)?.candidata;
    if(prev && prev.r!==s.round)poner(st,'candidata',null);
    if(!(n>=8) || !fuente)return;
    let c;
    try {
      c=cinta(st,w,h,'meta',null,s.round,id);
      if(!c)return;
      const pasos=Math.min(n,15),limite=Math.min(12,pasos);
      for(let j=0;j<limite;j++){
        const k=(n-pasos+Math.round(j*(pasos-1)/(limite-1)))%16;
        copiar(c,fuente,k%4*w,(k>>2)*h,w,h);
      }
      poner(st,'candidata',c);
    }catch(_){liberar(c);}
  }
  function seleccionar(s,id,ganador,mejor){
    const clips=tiras.get(s?.st), c=clips?.candidata;
    if(!c || c.id!==id || c.r!==s.round)return;
    clips.candidata=null;
    if(mejor && c.n>=8){
      c.i=ganador;
      poner(s.st,'meta',c);
    }else liberar(c);
  }
  function montaje(s,serie){
    const clips=tiras.get(s.st)||{};
    // Una secuencia por escenario, con todas las plazas que lo vieron.
    // En el álbum sí quedan las rondas de cada descubrimiento por separado.
    const escenas=[];
    for(const f of serie){
      const viaje=!!lugares[f.k];
      const previa=viaje && escenas.find(e=>e.k===f.k);
      if(previa){previa.elenco.push(...f.elenco);previa.varias=true;continue;}
      const c=viaje?clips.viaje:f.k==='meta'?clips.meta:clips.risa;
      const usar=c && c.k===f.k && c.r===f.r && c.i===f.elenco[0] && c.n>=8 && c.cv.width;
      escenas.push({...f,elenco:f.elenco.slice(),clip:usar?c:null});
    }
    // El viaje ya incluye el instante de abrir la estrella.
    return escenas.filter(f=>f.k!=='vuelo'||!escenas.some(e=>lugares[e.k] &&
      e.elenco.includes(f.elenco[0]) && (e.r===f.r || e.varias))).sort((a,b)=>a.r-b.r);
  }
  // Primer plano de cada protagonista en el escenario de la final.
  // Se presta la cámara, no se cambian la posición ni los huesos de la ficha.
  function objetivo(s){
    const ctx=s.finCtx,st=s.st;
    if(!ctx?.mons?.length || st?.s!==ctx.sc || !ctx.idle)return;
    const {camP:p,camT:t,camAt:a}=st;
    const camara=[p,t,a],antes=camara.map(v=>v.clone());
    const dir=G.FZ_FINAL?._U;
    ctx.idle=false;
    dir?.tagsOn(false);
    let cara,ancho,alto,yaw,signo;
    return {
      retrato(f,j){
        const i=f.elenco[j],m=ctx.mons[i];
        if(!m)return;
        cara=m;
        ancho=m.userData.flyer || s.pl[i].c?.pj==='hakuryu' ? 3.65 : 2.45;
        alto=m.userData.h||1.4;
        signo=m.position.x>0?-1:1;
        yaw=signo*(ancho>3 ? .21 : .13);
        const ganador=f.k==='campeon' ? s.album?.leyenda?.ganador==null||s.album.leyenda.ganador===i :
          !['meta','revancha'].includes(f.k)||!j;
        const gesto=f.k==='zorro'?'wave':f.k==='salto'?'fist':ganador?'cheer':'wave';
        G.FZK?.act?.(m,m.userData.has?.(gesto)===false?'cheer':gesto,1.85);
        m.userData.saludo?.(ganador);
      },
      mover(u){
        if(!cara)return;
        const q=1-(1-u)**3,angulo=yaw+signo*(q-.5)*.23;
        const tan=Math.tan(st.cam.fov*Math.PI/360);
        const d=Math.max((alto*2.03+.34)/(2*tan),ancho/(2*tan*st.cam.aspect));
        const r=d*(1.15-.14*q);
        a.copy(cara.position);
        a.y+=alto*.31;
        if(ancho>3)a.x-=.12;
        p.set(a.x+Math.sin(angulo)*r,a.y+.7+.28*(1-q),a.z+Math.cos(angulo)*r);
        t.copy(p);
      },
      fin(){
        camara.forEach((v,i)=>v.copy(antes[i]));
        dir?.tagsOn(true);
        ctx.idle=true;
      }
    };
  }
  const emblemas={
    racha:['連','#ffcb6b'], paseo:['歩','#83e6cc'],
    ballena:['鯨','#86d6ff'],gatos:['猫','#ffc787'],tinta:['墨','#efcb92'],tambor:['鼓','#ff9785'],
    kohi:['火','#ffb799'],sui:['水','#7cedde'],mugi:['麦','#f9d366'],
    espejo:['鏡','#62e7de'],floracion:['桜','#ffafd5'],mercado:['市','#66dbcf'],nocturno:['月','#bdb0ff'],
    campeon:['冠','#ffe47a'],amistad:['友','#9fe1e2'],revancha:['勇','#ff9076'],instante:['光','#ffde9c'],
    shishi:['獅','#ffab67'],daruma:['達','#ff866a'],hotaru:['蛍','#afeaa3'],yuki:['雪','#b5e8ff'],
    salto:['逆転','#ffab5c'],meta:['決勝','#6fe3ed'],zorro:['狐','#ff9667'],vuelo:['星','#ffc35f'],
    empate:['結','#8aebd5'],equipo:['絆','#eab6ff'],solo:['力','#ffc873'],
    fuji:['富士','#ffce81'],kyoto:['百鬼','#fc8a88'],nara:['鹿','#9ee7ac'],shibuya:['夜','#dcb4ff'],miyajima:['島','#84e6e8']
  };
  const insignia=k=>emblemas[k]||['旅','#ffd488'];
  const unir=n=>n.length<2?n[0]:n.slice(0,-1).join(', ')+' y '+n.at(-1);
  function pelicula(s,contenedor,serie,retrato){
    const mesa=contenedor.querySelector('.pn'),tomas=montaje(s,serie);
    if(!mesa||!tomas.length||contenedor.querySelector('.fza-cine'))return;
    const sala=document.createElement('section');
    sala.className='fza-cine';sala.setAttribute('role','dialog');
    sala.setAttribute('aria-modal','true');sala.setAttribute('aria-label','Película de la partida');
    sala.innerHTML='<div class="fza-imagen"></div><div class="fza-vineta"></div>'+
      '<div class="fza-titulo"><i></i><span>Nuestra película</span><b></b></div>'+
      '<div class="fza-pasos"></div><div class="fza-firma" aria-live="polite"></div>'+
      '<nav aria-label="Película"><button type="button" data-ver="volver" aria-label="Escena anterior"><svg viewBox="0 0 24 24"><path d="M5 4H8V20H5ZM9 12L20 4V20Z"/></svg></button><button type="button" data-ver="pausa" aria-label="Pausar película" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M5 4H10V20H5ZM14 4H19V20H14Z"/></svg></button><button type="button" id="go" data-ver="otro" aria-label="Escena siguiente"><svg viewBox="0 0 24 24"><path d="M19 4H16V20H19ZM15 12L4 4V20Z"/></svg></button><button type="button" data-ver="salir" id="no">Ver resultados</button></nav>'+
      '<div class="fza-iris"></div>';
    const imagen=sala.firstElementChild, firma=sala.querySelector('.fza-firma'), marcas=sala.querySelector('.fza-pasos');
    const saltar=sala.querySelector('[data-ver=salir]'),otro=sala.querySelector('[data-ver=otro]');
    // Los capítulos entran en el foco del mando únicamente al pausar.
    // Así se puede recorrer la película sin atravesar 16 botones al salir.
    marcas.setAttribute('role','group');marcas.setAttribute('aria-label','Capítulos');
    const pistas=document.createElement('div');
    pistas.className='fza-capitulos';pistas.hidden=true;
    marcas.after(pistas);
    tomas.forEach((t,i)=>{
      const m=document.createElement('i'),boton=document.createElement('button');
      boton.type='button';
      const nombre=document.createElement('span');
      nombre.textContent=t.titulo;boton.textContent=(i+1)+' · '+insignia(t.k)[0];boton.append(nombre);
      boton.title=t.titulo;boton.setAttribute('aria-label',(i+1)+' · '+t.titulo);
      boton.onclick=()=>pasar(i);
      pistas.append(boton);marcas.append(m);
    });
    const barras=Array.from(marcas.children);
    const volver=sala.querySelector('[data-ver=volver]'),pausa=sala.querySelector('[data-ver=pausa]');
    let quieto=false;
    let escena=-1,tiempo=0,anterior,raf,cerrado=false,plano,cam,fotograma,visible,actor;
    const vaciar=()=>{
      // Desmontar del DOM no obliga a WebKit a devolver el búfer.
      const cv=imagen.querySelector('canvas');
      if(cv)cv.width=cv.height=0;
      visible=null;
    };
    const fin=()=>{
      if(cerrado)return;
      cerrado=true;
      cancelAnimationFrame(raf);
      vaciar();sala.remove();mesa.removeAttribute('inert');
      contenedor.classList.remove('fza-en-cine');
      document.removeEventListener('keydown',tecla);
      if(s.st?.finPelicula===fin)s.st.finPelicula=null;
      cam?.fin();
      K.VOZ?.callar?.();
    };
    const tecla=e=>{if(e.key==='Escape' && !window.kPause?.paused)fin();};
    function protagonistas(f,j) {
      actor=j;
      cam?.retrato(f,j);
      const frames=firma.querySelectorAll('.fza-rol');
      frames.forEach((m,z)=>m.classList.toggle('fza-actua',j===z));
    }
    function centrar(){
      const b=pistas.children[escena];
      if(b)pistas.scrollLeft=b.offsetLeft+(b.offsetWidth-pistas.clientWidth)/2;
    }
    function pasar(destino=escena+1){
      try{
        if(cerrado||destino>=tomas.length)return fin();
        escena=Math.max(destino,0);
        volver.setAttribute('aria-label',escena===0?'Repetir primera escena':'Escena anterior');
        tiempo=0;
        plano=tomas[escena];
        const f=plano, n=f.elenco.map(i=>s.pl[i].name);
        K.VOZ?.callar?.();
        const [sello,tinta]=insignia(f.k);
        sala.style.setProperty('--luz',tinta);
        sala.dataset.escena=f.k;
        for(let j=0;j<pistas.children.length;j++)pistas.children[j].setAttribute('aria-current',String(j===escena));
        if(quieto)centrar();
        sala.querySelector('.fza-titulo b').textContent=(escena+1)+' / '+tomas.length;
        otro.hidden=escena===tomas.length-1;
        saltar.classList.toggle('ktv-main',otro.hidden);
        barras.forEach((bar,i)=>bar.style.setProperty('--p',i<escena?1:0));
        const iris=sala.lastElementChild;
        iris.animate?.([{opacity:.95},{opacity:0}],{duration:380,easing:'ease-out'});
        const leyenda=document.createElement('div');
        leyenda.className='fza-momento';
        leyenda.innerHTML='<div class="fza-reparto"></div><div class="fza-leyenda"><i></i><div><small></small><strong></strong><b></b></div></div>';
        const reparto=leyenda.firstElementChild;
        for(const i of f.elenco){
          const p=s.pl[i],el=document.createElement('div'),img=new Image();
          el.className='fza-rol';el.style.setProperty('--tono',G._fzCOLS?.[i]||'#ffd678');
          img.alt='';img.src=retrato(p.c);
          img.onerror=()=>{img.onerror=null;img.src=G._fzImg(p.c);};
          el.append(img);reparto.append(el);
        }
        const datos=leyenda.lastElementChild;
        // El abanico enseña únicamente las plazas ganadas en esa remontada.
        if(f.k==='salto'){
          const u=s.album.subida;
          const pasos=document.createElement('div');
          pasos.className='fza-remonta';pasos.setAttribute('aria-hidden','true');
          for(let i=u.antes;i>=u.lugar && i>0 && i<=4;i--){
            const b=document.createElement('b');
            b.textContent=i+'.º';
            b.style.setProperty('--n',u.antes-i);
            pasos.append(b);
          }
          reparto.append(pasos);
        }
        datos.querySelector('i').textContent=sello;
        datos.querySelector('small').textContent=(f.varias?'Exploradores':'Ronda '+f.r)+' · '+
          (f.k==='meta'?n.join(' frente a '):unir(n));
        datos.querySelector('strong').textContent=f.titulo;
        datos.querySelector('b').textContent=f.detalle;
        firma.replaceChildren(leyenda);
        vaciar();imagen.replaceChildren();imagen.style.opacity='1';
        imagen.classList.remove('fza-toma');
        if(f.clip){
          const c=f.clip,pantalla=document.createElement('canvas');
          pantalla.width=c.w;pantalla.height=c.h;
          const ctx=pantalla.getContext('2d',{alpha:false});
          if(ctx){
            pantalla.style.setProperty('--ancho', c.w/c.h);
            imagen.classList.add('fza-toma');
            imagen.append(pantalla);
            fotograma=-1;
            visible=k=>{
              if(k===fotograma)return;
              ctx.drawImage(c.cv,k%4*c.w,(k>>2)*c.h,c.w,c.h,0,0,c.w,c.h);
              fotograma=k;
            };
            visible(0);
          }
        }
        if(!cam && !visible){
          const poster=document.createElement('div');
          poster.className='fza-poster';
          reparto.querySelectorAll('img').forEach((el,j)=>{
            const marco=document.createElement('div');
            marco.className='fza-cameo';
            if(s.pl[f.elenco[j]].c?.pj==='hakuryu')marco.setAttribute('data-largo','');
            marco.append(el.cloneNode());poster.append(marco);
          });
          imagen.prepend(poster);
        }
        protagonistas(f,0);
        G.FZ_FINAL?.snd?.whoosh?.();
        G.FZ_FINAL?.snd?.taiko?.(.07,.32);
        const narrar=['salto','meta','zorro','equipo'].includes(f.k);
        if(narrar&&!quieto)K.VOZ?.dialogo?.(f.k,leyenda,true)?.catch(()=>{});
        else if(lugares[f.k])G.FZ_FINAL?.snd?.chime?.(.14);
      }catch(_){fin();}
    }
    function rodar(t){
      try{
        if(cerrado||!sala.isConnected||s.st?.dead)return fin();
        const dt=Math.min(100,t-(anterior??t));anterior=t;
        if(!quieto && !document.hidden && !window.kPause?.paused){
          tiempo+=dt;
          const reparto=plano.k==='meta'?1:plano.elenco.length;
          const duracion=Math.max(3800,(visible?1350:0)+reparto*1250);
          if(tiempo>=duracion){
            pasar();
            if(!cerrado)raf=requestAnimationFrame(rodar);
            return;
          }
          const u=tiempo/duracion;
          barras[escena].style.setProperty('--p',u);
          // Abrimos en la toma real, frenamos en el contacto y encadenamos
          // el gesto de regreso al escenario. En móvil se conserva todo el plano.
          if(visible){
            const k=Math.min(1,tiempo/1290);
            visible(Math.round((plano.clip.n-1)*k*(1.37-.37*k)));
            if(cam)imagen.style.opacity=Math.max(0,Math.min(1,(1650-tiempo)/360));
          }
          const tramo=visible?1350:0;
          const avance=Math.max(0,(tiempo-tramo)/(duracion-tramo));
          const j=Math.min(reparto-1,Math.floor(avance*reparto));
          if(j!==actor){
            sala.lastElementChild.animate?.([{opacity:.69},{opacity:0}],{duration:230});
            protagonistas(plano,j);
          }
          cam?.mover(avance*reparto-j);
        }
        raf=requestAnimationFrame(rodar);
      }catch(_){fin();}
    }
    try{
      contenedor.classList.add('fza-en-cine');
      mesa.setAttribute('inert','');
      contenedor.append(sala);
      document.addEventListener('keydown',tecla);
      if(s.st)s.st.finPelicula=fin;
      otro.onclick=()=>pasar();
      volver.onclick=()=>pasar(escena-1);
      pausa.onclick=()=>{
        quieto=!quieto;
        pistas.hidden=!quieto;
        if(quieto)centrar();
        pausa.setAttribute('aria-pressed',String(quieto));
        pausa.setAttribute('aria-label',quieto?'Continuar película':'Pausar película');
        pausa.querySelector('path').setAttribute('d',quieto?'M6 3L21 12L6 21Z':'M5 4H10V20H5ZM14 4H19V20H14Z');
        if(quieto)K.VOZ?.callar?.();
      };
      saltar.onclick=fin;
      cam=objetivo(s);
      pasar();
      if(!cerrado)raf=requestAnimationFrame(rodar);
    }catch(_){fin();}
  }
  // El vínculo corresponde a dos personajes de la misma pantalla, nunca a
  // cuentas o invitados. No se guardan rachas, nombres ni conversaciones.
  const clave='kFzLazos1';
  const sello=(p,q)=>{
    const a=p.c?.pj,b=q.c?.pj,permitido=x=>Object.hasOwn(G.FZK?.PJ||{},x);
    return a!==b&&permitido(a)&&permitido(b)?[a,b].sort().join('-'):'';
  };
  const nivel=x=>Number.isInteger(x)?Math.max(0,Math.min(12,x)):0;
  function lazos(s,fin=false){
    if(!s?.mec||!activo()||s.test||s.pl.some(p=>p.dev)||!s.pl.some(p=>p.kind==='human'))return;
    const m=s.mec;
    if(!fin&&m.caracter)return;
    if(fin&&(!m.caracter||m.vinculosGuardados))return;
    let mapa;
    try{mapa=JSON.parse(localStorage[clave]||'{}');}catch(_){}
    if(!mapa||typeof mapa!=='object'||Array.isArray(mapa))mapa={};
    if(!fin)m.caracter=s.pl.map(()=>({saldo:0,cruces:[],parejas:[],amistad:[]}));
    for(let i=0;i<s.pl.length;i++)for(let j=i+1;j<s.pl.length;j++){
      const k=sello(s.pl[i],s.pl[j]);
      if(!k||!m.caracter[i]||!m.caracter[j])continue;
      if(fin){
        const v=[nivel(m.caracter[i].cruces?.[j]),nivel(m.caracter[i].parejas?.[j])];
        if(v.some(Boolean))mapa[k]=v;
      }else{
        for(const [campo,n] of [['cruces',0],['parejas',1]]){
          const v=nivel(mapa[k]?.[n]);
          m.caracter[i][campo][j]=m.caracter[j][campo][i]=v;
          if(campo==='parejas')m.caracter[i].amistad[j]=m.caracter[j].amistad[i]=v;
        }
      }
    }
    if(fin){
      try{localStorage[clave]=JSON.stringify(mapa);m.vinculosGuardados=true;}catch(_){}
    }
  }
  // Una única invitación por partida, después de la mitad. La CPU se
  // compromete antes de las elecciones humanas. Los signos se revelan juntos.
  async function leyenda(A){
    const s=A.S;
    if(!activo()||!s?.mec||s.test||s.round<Math.max(3,Math.ceil(s.rounds*.58))||
       s.mec.leyenda||Object.values(s.mec.cuentos?.dias||{}).includes(s.round)||s.mec.feria?.agenda?.[s.round]||!G.FZ_CARACTER)return;
    let mejores=1,duo;
    for(let i=0;i<s.pl.length;i++)for(let j=i+1;j<s.pl.length;j++){
      const n=G.FZ_CARACTER.frecuencia(s,i,j);
      if(n>mejores&&(A.human(i)||A.human(j))){mejores=n;duo=[i,j];}
    }
    if(!duo||duo.some(x=>!s.pl[x].c?.pj))return;
    const [i,j]=duo,p=s.pl[i],q=s.pl[j],prev=s.who;
    const signos=['Marea','Brasa','Hoja'],opciones=duo.map(()=>Math.floor(Math.random()*3));
    const enJuego=()=>G._fz()===s&&!s.st.dead;
    const cara=p=>'<img src="'+A.esc(G.FZK.pjCut(p.c.pj))+'" alt="">';
    const retratos='<div class="fza-duo">'+cara(p)+'<b>VS</b>'+cara(q)+'</div>';
    const amigos=G.FZ_CARACTER.leer?.(s,i)?.parejas?.[j]||0;
    const titulo='<h3>'+(amigos>=2?'De aliados a rivales':mejores>=4?'El gran desempate':'Rivalidad legendaria')+
      '</h3><div class="fza-historia">'+mejores+' encuentros · '+amigos+' victorias juntos</div>';
    const simbolos=[
      'M1 16Q9 4 18 14T35 11V18Q27 27 17 20T1 24ZM4 27Q10 22 18 26T33 25L30 31H6Z',
      'M7 9L12 14Q20 8 17 1Q31 12 27 19L33 15Q34 32 18 34Q0 31 7 9Z',
      'M5 27Q-1 6 33 3Q33 27 13 29L25 13L6 34L3 32Z'
    ];
    const firma=k=>'<span><svg aria-hidden="true" class="fza-signo s'+k+'" viewBox="0 0 36 36"><path fill="currentColor" d="'+simbolos[k]+'"/></svg><b>'+signos[k]+'</b><small>Vence a '+signos[(k+1)%3]+'</small></span>';
    try{
      for(let u=0;u<2;u++){
        const asiento=duo[u];
        if(!A.human(asiento))continue;
        s.who=asiento;
        A.act(s.pl[asiento].obj,'fist',1);
        G.FZ_FINAL?.snd?.taiko?.(0,.42);
        opciones[u]=await A.ask(retratos+titulo+'<p>'+A.esc(s.pl[asiento].name)+', elige en secreto. Quien gane se lleva la insignia del álbum.</p>',
          [0,1,2].map(firma),[],'fz-encuentro fza-reto');
        if(!enJuego())return;
      }
      const [a,b]=opciones;
      const ganador=a===b?null:(a+1)%3===b?i:j;
      const evento={i,j,ganador,r:s.round,a,b,cruces:mejores,amigos};
      s.mec.leyenda=evento;datos(s).leyenda=evento;
      if(ganador!=null)G.FZ_CARACTER.anotar(s,[ganador],[ganador===i?j:i],'duelo');
      const respuesta=ganador==null?'Los dos eligieron '+signos[a]+'.':signos[ganador===i?a:b]+' vence a '+signos[ganador===i?b:a]+'.';
      const nombre=ganador==null?'¡La insignia es de los dos!':'¡Leyenda de la noche, '+A.esc(s.pl[ganador].name)+'!';
      s.who=null;
      const medallon=(h,k)=>'<i class="fza-medalla s'+k+(ganador==null||ganador===h?' oro':'')+'"><svg viewBox="0 0 36 36"><path fill="currentColor" d="'+simbolos[k]+'"/></svg></i>';
      const estado=ganador==null?'pareja':ganador===i?'primero':'segundo';
      const ver=retratos.replace('class="fza-duo"', 'class="fza-duo" data-triunfo="'+estado+'"').replace('</div>',medallon(i,a)+medallon(j,b)+'</div>');
      const o=G.FZK.ovl('<div class="modal center fz-ask fzq">'+ver+'<h3>'+signos[a]+' contra '+signos[b]+'</h3><p>'+respuesta+' '+nombre+'</p></div>','fz-encuentro fza-reto fza-sello');
      try{
        for(const h of duo)A.act(s.pl[h].obj,ganador==null||ganador===h?'cheer':'bow',2);
        G.FZ_FINAL?.snd?.chime?.(.04);
        await A.sleep(2600);
      }finally{o.remove();}
    }finally{s.who=prev;}
  }
  // Las postales solo viven hasta salir de la partida. Un cuadro, una
  // copia del juego 3D sin la interfaz y un máximo de cinco miniaturas.
  const postales=new WeakMap();
  function instante(s,i,titulo,demora=350){
    const st=s?.st;
    if(!activo()||!st?.r?.domElement||!s.pl[i]||st.rescate||st.dead||st.ahorro||
       localStorage.kFzFotos==='0'||st.lk?.bajoPresion?.())return;
    const r=Math.min(s.round,s.rounds),ahora=performance.now(),escena=st.s;
    st.postal=now=>{
      if(now-ahora<demora)return;
      st.postal=null;
      if(now-ahora>demora+1200||st.s!==escena||st.dead||st.ahorro||document.hidden||
         st.lk?.bajoPresion?.()||window.kPause?.paused)return;
      const papel=document.createElement('canvas'),cv=superficie(st);
      try{
        if(!cv.width||!cv.height)return;
        const escala=Math.min(320/cv.width,252/cv.height,1);
        papel.width=Math.floor(escala*cv.width);papel.height=Math.floor(escala*cv.height);
        papel.getContext('2d',{alpha:false}).drawImage(cv,0,0,papel.width,papel.height);
        const src=papel.toDataURL('image/jpeg',.79);
        if(!src.startsWith('data:image/jpeg;base64,'))return;
        const pila=postales.get(st)||[];
        const n=pila.findIndex(e=>e.titulo===titulo);
        if(n>=0)pila.splice(n,1);
        pila.unshift({titulo,elenco:[i],r,src,k:'instante',detalle:'Postal de la aventura'});
        if(pila.length>5)pila.pop();
        postales.set(st,pila);
      }catch(_){/* La foto es opcional incluso si el navegador restringe la lectura. */}
      finally{papel.width=papel.height=0;}
    };
  }
  G.FZ_ALBUM={lazos,leyenda,instante,puestos,reto,travesura,lista,mostrar,descubrir,zorro,jugada,carrera,soltar};
})();
