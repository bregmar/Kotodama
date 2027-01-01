// Prueba: gira ocho veces la Ruleta del Destino y cuatro la de minijuegos con la compu, a velocidad normal, y escribe el ritmo.
(async()=>{ const ds=ms=>new Promise(r=>setTimeout(r,ms));
// Separar esperas de Metal, pintura de las caras y armado de filas
// durante el primer saludo. Solo se inyecta desde el simulador.
  const previos=[];
  for(const k of ['rehace','antes','ponRama','cabe','geo','tex','meteTodo','uniformes','huesos','nGeom','nTex','nGeo','nPinta','nIns','nTrozo','nPiel','nAtr','nInversas']){
    const f=globalThis[k];if(typeof f!=='function')continue;
    const v=(...a)=>{
      const t=nReloj(),r=f(...a),d=nReloj()-t;
      if(d>52){
        const o=a[0]?.o||a[0],m=o?.geometry?.attributes?.position||o?.attributes?.position;
        nDi('RULETA inicio '+k+' '+Math.round(d)+' ms, '+(typeof o==='number'?o:m?.count||o?.image?._id||o?.type||'-')+' '+(o?.userData?.cara?'cara':'')+' carga='+(window.CARGANDO?1:0));
      }
      return r;
    };
    globalThis[k]=v;
    previos.push(()=>{if(globalThis[k]===v)globalThis[k]=f});
  }
  try{
    abre({tablero:true,humanos:1}); while(!G._fz())await ds(200); await ds(1000); while(window.CARGANDO)await ds(200); await ds(6000);
  }finally{for(const f of previos)f()}
  const Q={}; for(const k of ['nProg','nTex','nIns','nGeo','nTrozo','nPiel','nAtr','nInversas']){const f=globalThis[k];if(!f)continue;Q[k]=[0,0];globalThis[k]=(...a)=>{const t=nReloj(),r=f(...a);Q[k][0]++;Q[k][1]+=nReloj()-t;return r}}
  const t0=tomaDe; tomaDe=(...a)=>{for(const k in Q)Q[k][0]=Q[k][1]=0;const su=PSUV,m=MED[2];t0(...a);PSUV=SUCIO;const d=MED[2]-m;if(d>25)nDi('RULETA LISTA '+d.toFixed(0)+' ms, desechadas '+(SUCIO-su)+' '+Object.keys(Q).filter(k=>Q[k][0]).map(k=>k+' '+Q[k][0]+'='+Q[k][1].toFixed(0)).join(', '))}; let PSUV=SUCIO;
  const S=G._fz(); S.pl.forEach(p=>{p.kind='cpu'}); for(let k=0;k<8;k++){ nDi('RULETA '+k); const r=await Promise.race([G.FZ_RULETA.spin(k%4,{}),ds(40000).then(()=>({k:'TIEMPO'}))]); nDi('RULETA '+k+' '+(r&&r.k)); await ds(300) } nTabla(75);
  const K=Object.keys(G._fzMini); for(let k=0;k<4;k++){ await G._fzMiniTime(K[k*7]); await ds(200) } nTabla(28); nDi('RULETAS FIN') })().catch(e=>nDi('RULETA ROTA '+e));
