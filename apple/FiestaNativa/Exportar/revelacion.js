// Al frenar se sustituye solamente la ficha elegida. Las demás nunca
// solicitan su imagen ni muestran el nombre si todavía son un misterio.
const sorteoTV=G.FZ_SORTEO;
const giroTV=async (opciones,ensayo=false)=>{
  const partida=S, {sale,cartas,nuevo}=opciones;
  const L=sorteoTV.L,quieto=calmMini(),descubiertos=sorteoTV.abiertos();
  const titulo=opciones.estreno?L('¡Nuevo juego garantizado!','New game guaranteed!'):L('Hora del minijuego','Minigame time');
  const ficha=f=>{
    const dibujo=f.t==='a'?'<b class="kt-pixel">PIX</b>':G.FZ_ICONH?.(f.k,f.M)||'<b>★</b>';
    return '<div class="kt-arte">'+dibujo+'</div><strong>'+esc(f.M.n)+'</strong>';
  };
  const espalda='<b class="kt-duda">?</b><strong>???</strong>';
  const o=ovl('<div class="kt-caja"><h2>'+titulo+'</h2><div class="kt-fila">'+cartas.map(f=>
    '<div class="kt-naf">'+(descubiertos.has(f.id)?ficha(f):espalda)+'</div>').join('')+
    '</div><div class="kt-hallazgo"></div></div>','fz-mtov kt-azar');
  const naipes=$$('.kt-naf',o),ganador=cartas.indexOf(sale),n=cartas.length;
  let previo=-1;
  const marcar=i=>{
    if(i===previo)return;
    if(previo>=0)naipes[previo].classList.remove('turno');
    naipes[i].classList.add('turno');previo=i;
    if(!quieto)tone(690+50*(i%3),0,.034,'square',.036);
  };
  try{
    sfx.fan();
    await sleep(quieto?390:215);
    if(S!==partida)return;
    if(!quieto){
      const inicio=performance.now(),vueltas=n*3+ganador;
      await new Promise(fin=>{
        const paso=()=>{
          if(S!==partida)return fin();
          const u=Math.min(1,(performance.now()-inicio)/1510);
          marcar(Math.min(vueltas,Math.floor((vueltas+.92)*(1-(1-u)**1.85)))%n);
          if(u<1)requestAnimationFrame(paso);else fin();
        };
        paso();
      });
    }
    if(S!==partida)return;
    marcar(ganador);
    if(nuevo)naipes[ganador].innerHTML=ficha(sale);
    naipes[ganador].classList.add('premiada');
    if(!ensayo&&!partida.test){
      sorteoTV.confirmar(opciones);partida.ultimaTV=sale.id;
    }
    $('.kt-hallazgo',o).textContent=(nuevo?L('¡Desbloqueado!  ','Unlocked!  '):'')+sale.M.n;
    sfx.go();
    const lectura=nuevo?1540:870;
    if(partida.st)partida.st.retornoTV={capa:o,desde:performance.now()+Math.max(110,lectura-380)};
    await leer(lectura);
  }finally{o.remove();}
};
const girarArcadeTV=async (s,lista,indices)=>{
  const sorteo=sorteoTV.preparar(lista.map(M=>({t:'a',id:'a:'+M.id,k:M.id,M})),s.ultimaTV,Math.random,indices?'a-duelo':'a-grupo');
  if(!sorteo)return;
  await giroTV(sorteo);
  if(S===s)return sorteo.sale.M;
};
