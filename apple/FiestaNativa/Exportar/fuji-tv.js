  async function cima(e){
    if(!await cortina(e,()=>nubes(a)))return -1;
    const en=!!window.KFJ?.en;
    const nombres=en?['Waterfall','Pagoda','Lake']:['Cascada','Pagoda','Lago'];
    const flores=en?['Blue','Gold','Jade']:['Azul','Dorada','Jade'];
    const etiquetas=nombres.map((n,j)=>flores[j]+' · '+n);
    if(plan.opciones.length===2)plan.opciones.push(etiquetas[2]);
    plan.resultados=nombres.map(n=>n+(en?' · Bridge open':' · Puente abierto'));
    e.rotulo(en?'Mount Fuji in bloom':'El Fuji florece',en?'Your turn to open a bridge':'Te toca abrir un puente');
    const opciones=etiquetas.map((n,j)=>{
      const r=p.accesos?.[j];
      if(!r)return n;
      const pasos=r.pasos===0?(en?'Here':'Aquí'):r.pasos+(en?(r.pasos===1?' step':' steps'):(r.pasos===1?' paso':' pasos'));
      return n+'<small>'+pasos+(r.coste?(en?' · Toll ':' · Peaje ')+r.coste:'')+'</small>';
    });
    // En pantalla las flores están de izquierda a derecha en este orden.
    const ordenVisual=[0,2,1],cerca=p.cercano??plan.auto;
    const eleccion=await menu(e,en?'Which bridge opens first?':'¿Qué puente abres primero?',
      en?'Pick a flower. Everyone can use the shortcut for free and save 3 steps. Distance to each entrance':
         'Elige una flor. Todos pueden usar el atajo gratis y ahorrar 3 pasos. Distancia a cada entrada',
      ordenVisual.map(j=>opciones[j]),ordenVisual.indexOf(cerca));
    if(!e.listo()||!Number.isInteger(ordenVisual[eleccion]))return -1;
    flor=ordenVisual[eleccion];
    guardar(flor);e.util?.noise?.(0,.55,.056,1890);
    e.rotulo(etiquetas[flor],en?'Opening the shortcut…':'Abriendo el atajo…');
    if(!await e.mover(1290,t=>salto=ease(.09,.91,t)))return -1;
    e.util?.bell?.(830,0,.56,.052);
    const orden=[flor,...[0,1,2].filter(k=>k!==flor)];
    viaje.puentes=orden;
    const etapas=orden.slice(0,Math.ceil(p.disponibles/2)).map(j=>nombres[j]).join(' → ');
    const abierto=nuevo&&G.FZ_SORA&&p.disponibles>1;
    const vuelta=en?'Back to the board':'Volver al tablero';
    const ir=await menu(e,plan.resultados[flor],etapas+(en?'. Up to two rounds each, starting now.':'. Hasta dos rondas por puente, desde ahora.')+
      (abierto?(en?' Sora can take you to the sky trail.':' Sora puede llevarte al camino del cielo.'):''),
      [vuelta,...(abierto?[en?'Ride Sora<small>14 spaces · cheaper seal</small>':'Subir a Sora<small>14 casillas · sello rebajado</small>']:[])],0);
    if(!e.listo()||ir<0)return -1;
    if(abierto&&ir===1){
      circuito(orden);
      plan.resultados[flor]=en?'Into the sky with Sora!':'¡Al cielo con Sora!';
    }
    return flor;
  }
