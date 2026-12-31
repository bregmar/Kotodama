// Prueba: gira ocho veces la Ruleta del Destino y cuatro la de minijuegos con la compu, a velocidad normal, y escribe el ritmo.
(async()=>{ const ds=ms=>new Promise(r=>setTimeout(r,ms)); abre({tablero:true,humanos:1}); while(!G._fz())await ds(200); await ds(1000); while(window.CARGANDO)await ds(200); await ds(6000);
  const S=G._fz(); S.pl.forEach(p=>{p.kind='cpu'}); for(let k=0;k<8;k++){ nDi('RULETA '+k); const r=await Promise.race([G.FZ_RULETA.spin(k%4,{}),ds(40000).then(()=>({k:'TIEMPO'}))]); nDi('RULETA '+k+' '+(r&&r.k)); await ds(300) } nTabla(75);
  const K=Object.keys(G._fzMini); for(let k=0;k<4;k++){ await G._fzMiniTime(K[k*7]); await ds(200) } nTabla(28); nDi('RULETAS FIN') })().catch(e=>nDi('RULETA ROTA '+e));
