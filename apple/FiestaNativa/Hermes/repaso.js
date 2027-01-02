// Se inyecta con --js. El flujo sustituye el tablero, la selección y el reparto de lotes.
(async () => {
  const donde=DONDE, solo='LISTA', partes=PARTES;
  const G=K.games, esperar=ms=>new Promise(r=>setTimeout(r,ms));
  const exigir=(ok,mensaje)=>{ if(!ok)throw Error(mensaje); };
  const numeros=(a,n)=>Array.isArray(a)&&a.length===n&&Array.from(a).every(Number.isFinite);
  const puestos=(a,n)=>numeros(a,n)&&new Set(a).size===n&&a.every(i=>Number.isInteger(i)&&i>=0&&i<n);
  let actual='arranque', error='';
  const original=console.error;
  console.error=(...args)=>{
    if(!error)error=actual+': '+String(args[0]);
    original(...args);
  };
  function revisar() { if(error)throw Error(error); }

  // Se prueban la entrada del mando, la simulación y el dibujo, sin abrir el menú del salón.
  async function arcade() {
    const R=G.FZ_ARCADE;
    exigir(R.lista.length===36&&new Set(R.lista.map(f=>f.id)).size===36,'catálogo arcade incompleto');
    const cv=document.createElement('canvas');
    cv.width=R.W;cv.height=R.H;
    const g=R.pincel(cv.getContext('2d'));
    const pintar=a=>{
      R.fondo(g,a.ficha.clima);
      R.paisaje(g,a);
      a.dibujar(g);
      cv._pinta?.(); // El lienzo de prueba no está en el DOM. En tvOS vaciar su cola hacia el pintor.
    };
    const mando=(x,y,...pulsados)=>{
      const buttons=[];
      for(const i of pulsados)buttons[i]={pressed:true,value:1};
      return R.entrada({axes:[x,y],buttons});
    };
    const pasos=[mando(0,0),mando(.08,-.08,15,0),mando(-1,1),mando(0,0,12,14),mando(1,-1,2),mando(0,0,13,3)];
    const previstos=[[0,0,false],[1,0,true],[-1,1,false],[-1,-1,false],[1,-1,true],[0,1,true]];
    pasos.forEach(({x,y,a},i)=>exigir(x===previstos[i][0]&&y===previstos[i][1]&&a===previstos[i][2],'mando '+i));
    let total=0;
    for(const f of R.lista){
      actual='arcade '+f.id;
      exigir(f.min>=2&&f.max>=f.min&&f.max<=4,'plazas');
      for(let n=f.min;n<=f.max;n++){
        actual='arcade '+f.id+' x'+n;
        const plaza=total%n;
        const jugadores=Array.from({length:n},(_,i)=>({kind:i===plaza?'human':'cpu',lvl:i%3}));
        const a=R.simular(f.id,jugadores,485+n), entradas=[];
        if(n===f.max)pintar(a);
        let movio=false,pulso=false;
        for(let i=0;i<60*f.segs+600&&!a.fin;i++){
          entradas[plaza]=pasos[Math.floor(i/11)%pasos.length];
          a.avanzar(1/60,entradas);
          const q=a.p[plaza];
          movio=movio||!!q.dx||!!q.dy;
          pulso=pulso||q.pulso;
          if(i%360===359)await esperar(1);
        }
        exigir(a.fin&&movio&&pulso&&a.p.every(q=>Number.isFinite(q.x+q.y+q.puntos)),'simulación o control');
        if(n===f.max)pintar(a);
        const indices=a.p.map(q=>n-1-q.i), r=R.resultado(a,indices);
        exigir(!r.cancelado&&puestos(r.orden,n)&&numeros(r.puntos,n),'resultado');
        a.avanzar(1/60,entradas);
        exigir(a.fin&&a.p.every((q,i)=>q.puntos===r.puntos[i]),'tanteo tras cerrar');
        const puntos=j=>r.puntos[indices.indexOf(j)];
        const mejores=indices.filter(j=>puntos(j)===Math.max(...r.puntos));
        exigir(r.orden.every((j,i)=>!i||puntos(j)<=puntos(r.orden[i-1])),'clasificación');
        exigir(r.ganadores.length===mejores.length&&mejores.every(j=>r.ganadores.includes(j)),'ganadores');
        const equipo=f.modo==='equipos';
        exigir(r.empate===(mejores.length>(equipo?2:1)),'empate');
        if(equipo)exigir(r.puntos[0]===r.puntos[1]&&r.puntos[2]===r.puntos[3],'parejas');
        revisar();
        total++;
        await esperar(1);
      }
    }
    exigir(total===88,'tamaños de arcade: '+total);
    nDi('REPASO ARCADE '+R.lista.length+' de 36, '+total+' simulaciones');
  }

  function resultado(tipo,k,r,n){
    if(tipo==='premio'){
      exigir(Number.isFinite(r)&&r>=0&&r<=1,'premio fuera de rango: '+r);
      return 'premio '+r.toFixed(3);
    }
    if(tipo==='equipo'){
      // En el empate de la carrera ambas carrozas cruzan juntas y no se publica tanteo.
      if(k==='mikoshi'&&r?.win===-1&&r.sc===undefined)return 'empate';
      exigir(r&&[-1,0,1].includes(r.win)&&numeros(r.sc||r.puntos,2),'resultado de equipos');
      return 'ganador '+r.win+' puntos '+(r.sc||r.puntos).join(',');
    }
    exigir(puestos(r,n),'clasificación incompleta o repetida: '+r);
    if(r.sc!==undefined)exigir(numeros(r.sc,n),'puntos inválidos');
    return 'orden '+r.join(',');
  }

  async function jugar(S,t,k,M,n){
    actual=t+' '+k;
    const P=t==='grupo'?S:Object.create(S);
    if(P!==S)P.pl=S.pl.slice(0,n);
    if(t==='equipo'){
      const tp=G.FZ_EQ.force(P,k);
      exigir(tp&&M.sz.includes(tp.mode)&&tp.teams.map(a=>a.length).join('v')===tp.mode&&
        puestos(tp.teams[0].concat(tp.teams[1]),n),'reparto de equipos');
      P.teams=tp.teams;P.tcols=tp.cols;P.mode=tp.mode;
      actual+=' '+P.mode;
    }
    nDi('REPASO empieza '+actual);
    const inicio=performance.now();
    let timer,res,latido;
    // Si el proceso termina entre dos títulos, conservar el punto alcanzado
    // sin depender del informe .ips ni hacer una recogida extraordinaria.
    function estado(){
      nDi('REPASO reloj '+actual+' '+Math.round((performance.now()-inicio)/1000)+' s');
      latido=setTimeout(estado,10000);
    }
    try{
      G.FZ_CURPL=P.pl;
      G._fzMinOn(1,M);
      exigir(G.FZ_CURM===M,'no se activó');
      const limite=new Promise((_,fallo)=>{
        timer=setTimeout(()=>fallo(Error('TIEMPO 150 s')),150000);
      });
      if(typeof window.nMonton==='function')latido=setTimeout(estado,10000);
      const r=await Promise.race([M.run(P),limite]);
      res=resultado(t,k,r,n);
    } finally {
      if(latido!==undefined)clearTimeout(latido);
      clearTimeout(timer);
      G._fzMinOn(0);
      // Mismo regreso que en la práctica. De lo contrario, al montar el
      // juego siguiente aún está en pantalla la escena del anterior.
      if(S.st.s!==S.board)S.st.setScene(S.board);
    }
    // Dejar transcurrir el cierre y la recogida normal de la tele entre títulos.
    await esperar(650);
    revisar();
    exigir(G._fz()===S&&!S.st.dead&&!window.CARGANDO&&!G.FZ_CURM&&!G.FZ_CURPL&&!S.st._upd0&&!S.st.cierresMini,'salida incompleta');
    exigir(S.st.s===S.board&&!S.st.retiros.size&&!S.st.grada&&!G.FZ_GESTOS,'escena o retratos retenidos');
    nDi('REPASO '+actual+' '+Math.round((performance.now()-inicio)/1000)+' s: '+res);
  }

  try{
    const L=[];
    for(const [tipo,registro,n,cantidad] of [
      ['grupo',G._fzMini,4,46],['duelo',G.FZ_DUEL,2,18],['premio',G.FZ_SOLO,1,15],['equipo',G.FZ_TEAM,4,16]
    ]){
      const juegos=Object.keys(registro).filter(k=>typeof registro[k]?.run==='function');
      exigir(juegos.length===cantidad,tipo+' '+juegos.length+' de '+cantidad);
      for(const k of juegos)L.push([tipo,k,registro[k],n]);
    }
    const parte=solo?solo.split(',').map(q=>L.find(x=>x[0]+' '+x[1]===q)):L.filter((x,i)=>i%partes===PARTE );
    exigir(parte.length&&parte.every(Boolean),'selección desconocida');
    nDi('REPASO '+L.length+' juegos, lote de '+parte.length);
    if(!solo)await arcade();
    actual='tablero';
    document.querySelector('.kt')?.remove();
    const pl=['zumian','inoshishi','samurai','kitsune'].map(pj=>({name:G.PJ?.[pj]||pj,c:{pj,nick:pj},kind:'cpu',lvl:1}));
    // El modo de foto monta la escena sin arrancar otra partida ni el saludo de Tanuki.
    const foto=G._fzShot;
    try{
      G._fzShot={};
      await G._fzOpen(pl,10,donde);
    } finally {
      G._fzShot=foto;
      if(window.CARGANDO)window.cargaFin();
    }
    const S=G._fz();
    exigir(S&&S.st&&!S.st.dead&&S.pl.length===4,'tablero no disponible');
    await esperar(1200);
    revisar();
    // La lógica puede terminar aunque el compositor se haya detenido.
    // Algunos minijuegos son sólo de lienzo. Incluir el retorno al tablero
    // y exigir nuevas presentaciones en cada tramo de tres minijuegos.
    let bien=0, vistas=typeof nPresentadas==='function'?nPresentadas():null, sinVista=0;
    for(const [t,k,M,n] of parte){
      await jugar(S,t,k,M,n);
      if(t==='equipo'&&M.sz.includes('2v1'))await jugar(S,t,k,M,3);
      if(vistas!==null){
        const ahora=nPresentadas();
        sinVista=ahora===vistas?sinVista+1:0;
        exigir(sinVista<3,'Metal no presentó una sola imagen en tres minijuegos');
        vistas=ahora;
        if((bien+1)%10===0||bien+1===parte.length)nDi('REPASO VIDEO '+(bien+1)+' presentadas='+vistas);
      }
      bien++;
    }
    nDi('REPASO FIN '+bien+' de '+parte.length+(window.nMonton?' '+nMonton(1):''));
  } catch(e) {
    const texto=(document.getElementById('fzov')||document.body)?.textContent||'';
    nDi('REPASO ROTO '+actual+' '+e+' '+String(e&&e.stack).slice(0,320)+' texto '+texto.replace(/\s+/g,' ').slice(0,280));
  } finally {
    console.error=original;
  }
})();
