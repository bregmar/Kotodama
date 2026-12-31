// Fin común de ensayo de la tele. Mantiene la última escena hasta el fundido.
// El reloj se detiene con el juego. Al salir no queda una promesa ni una
// pulsación capaz de abrir la siguiente ficha.
(function(G){
  G.FZ_FIN_PRACTICA=(st,contenedor,sonar)=>{
    if(!contenedor?.isConnected||st.dead)return Promise.resolve();
    const en=window.KFJ?.en,calma=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||localStorage.kFzCam==='0';
    const telon=document.createElement('div');
    telon.className='tv-fin-practica';telon.setAttribute('role','status');
    telon.innerHTML='<div><i></i><b>'+(en?'Practice complete':'Práctica terminada')+'</b><span>'+
      (en?'Play for real or practice again':'Ya puedes jugar o practicar otra vez')+'</span></div>';
    contenedor.appendChild(telon);
    const banda=telon.firstElementChild,prev=G.GP_SEL,bloquea=()=>true;
    // Arcade sigue leyendo el estado del mando para descartar botones sostenidos.
    if(!contenedor.classList.contains('fxa'))G.GP_SEL=bloquea;
    try{sonar?.()}catch(_){}
    return new Promise(res=>{
      let t=0,antes=performance.now();
      const cerrar=()=>{
        if(G.GP_SEL===bloquea)G.GP_SEL=prev;
        telon.remove();res();
      };
      const curva=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
      function paso(ahora){
        if(st.dead||!telon.isConnected){cerrar();return}
        if(!document.hidden&&!window.kPause?.paused)t+=Math.min(100,Math.max(0,ahora-antes));
        antes=ahora;
        if(t>=1550){cerrar();return}
        const entrada=curva(t/235),salida=curva((t-1310)/240);
        if(t<335||t>1310){
          telon.style.opacity=String(calma?1:entrada*(1-salida));
          if(!calma)banda.style.transform='translateY('+(22*(1-entrada)-salida*12).toFixed(1)+'px)';
        }
        requestAnimationFrame(paso);
      }
      paso(antes);
    });
  };
})(K.games);
