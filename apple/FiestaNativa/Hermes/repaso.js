// Prueba: juega todos los minijuegos seguidos con la compu y apunta cuáles fallan. Se pasa con --js; la partida espera a una persona que no contesta.
(async()=>{ const ds=ms=>new Promise(r=>setTimeout(r,ms)), V=[]; abre({tablero:true,humanos:1,donde:DONDE});
  while(!G._fz())await ds(200); await ds(1000); while(window.CARGANDO)await ds(200); await ds(4000);
  const S=G._fz(), L=[]; for(const [t,o,n] of [['grupo',G._fzMini,4],['duelo',G.FZ_DUEL,2],['premio',G.FZ_SOLO,1]])for(const k in o||{})if(o[k]&&typeof o[k].run==='function')L.push([t,k,o[k],n]);
  nDi('REPASO '+L.length+' juegos'); S.pl.forEach(p=>{p.kind='cpu';p.lvl=1});
  const SOLO='LISTA', parte=SOLO?SOLO.split(',').map(q=>L.find(x=>x[0]+' '+x[1]===q)).filter(Boolean):L.filter((x,i)=>i%PARTES===PARTE ); let bien=0;
  for(const [t,k,M,n] of parte){ const S0=Object.create(S); S0.pl=S.pl.slice(0,n); S0.st=S.st; let r='TIEMPO'; const t0=performance.now();
    try{ G._fzMinOn(1,M); r=await Promise.race([Promise.resolve(M.run(n===4?S:S0)).then(x=>x===undefined?'nada':Array.isArray(x)?'orden':typeof x),ds(150000).then(()=>'TIEMPO')]) }catch(e){ r='FALLA '+e+' '+String(e&&e.stack).slice(0,300) }
    try{ G._fzMinOn(0) }catch(e){ r+=' SALIDA '+e }
    if(!/^(TIEMPO|FALLA)/.test(r))bien++; else { const z=G._mcz; nDi('REPASO ESTADO muerto '+!!S.st.dead+' cargando '+!!window.CARGANDO+' cola '+(window.RAF||[]).length+(z?' misma '+(S.st.s===z.sc)+' '+JSON.stringify(z.P.map(p=>[p.ph,+p.t.toFixed(2),+p.rt.toFixed(2),p.pts,p.n])):'')+' texto '+(document.getElementById('fzov')||document.body).textContent.replace(/\s+/g,' ').slice(0,500)) } nDi('REPASO '+t+' '+k+' '+Math.round((performance.now()-t0)/1000)+' s: '+r); if(r==='TIEMPO')await ds(500); nBasura(700); await ds(400) }
  nDi('REPASO FIN '+bien+' de '+parte.length+(window.nMonton?' '+nMonton(1):'')) })().catch(e=>nDi('REPASO ROTO '+e+' '+(e&&e.stack)));
