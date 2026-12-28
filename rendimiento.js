// Diagnóstico local y voluntario. Mide intervalos de requestAnimationFrame,
// que pueden diferir de los fotogramas presentados por la GPU.
(() => {
  if (new URLSearchParams(location.search).get('rendimiento') !== '1') return;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));z-index:2147483647';
  const ui = host.attachShadow({ mode: 'closed' });
  ui.innerHTML = `<style>
    :host{color:#fff;font:600 14px/1.4 system-ui;font-variant-numeric:tabular-nums}
    button{min-height:44px;padding:8px 13px;border-radius:15px;font:inherit;color:#fff;background:#1a3151;border:1px solid #7797bd}
    button:focus-visible{outline:3px solid #ffd675} button:active{transform:translateY(1px)}
    #abrir{display:block;margin-left:auto;background:#112842ef;border-color:#9bd7e6}
    section{box-sizing:border-box;width:min(360px,92vw);max-height:calc(100dvh - 92px);overflow:auto;background:linear-gradient(145deg,#182f51,#101a31);
      padding:18px;box-shadow:0 8px 32px #02081c77;border:1px solid #7eaec4;border-radius:22px;margin-bottom:8px}
    strong{color:#ffe49b;font-size:18px}p{font-weight:450;color:#c9dcf4;margin:9px 0}
    output{display:block;white-space:pre-line;line-height:1.65;font-size:14px}
    #ritmo{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
    #ritmo div,aside{border-radius:14px;background:#0813288a;padding:10px 12px}
    b{display:block;font-size:21px;color:#9cf3df}
    aside{margin-top:12px;border-left:3px solid #ffd675}aside span{display:block;margin-bottom:6px;color:#ffe49b}
    footer{display:flex;gap:8px;flex-wrap:wrap}footer button{flex:1}
    #guardar{background:#9fe7d9;color:#102039}#previo{width:100%}
    #rondas{margin-top:12px;border-top:1px solid #7797bd;padding-top:10px}
    #rondas h3{margin:0;font-size:16px;color:#ffe49b}
    #ensayo{font-size:13px;color:#acf6ef;border-left:3px solid #7af1d0;padding:5px 9px;margin:6px 0;white-space:pre-line}
    #ruta{display:flex;gap:3px;margin:10px 0;height:12px}
    #ruta i{flex:1;background:#455473;border-radius:3px}
    #ruta .vista{background:#76e6c5}#ruta .fallo{background:#ff9874}
    #sesion,#rescate{width:100%;margin-top:8px}
    #historia{background:#0b1930;border-radius:12px;padding:10px;margin-top:10px;font-size:13px}
    #historia span{color:#8bf3de}#historia em{color:#ffc784;font-style:normal}
    #serie{height:56px;display:flex;gap:2px;align-items:end;margin:6px 0;
      background:repeating-linear-gradient(0deg,#314064 0px 1px,transparent 1px 14px)}
    #serie div{display:flex;align-items:end;flex:1;height:100%;max-width:22px}
    #serie b{flex:1;background:#76e6c5;border-radius:2px 2px 0 0}
    #serie b+b{background:#ffbb69}#lectura{white-space:pre-line}
    section{max-height:calc(92dvh - 70px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y}
    #juegos{margin-top:10px;padding:12px;border-radius:14px;background:linear-gradient(145deg,#294064,#1a2442)}
    #juegos nav{display:grid;grid-template-columns:46px 1fr 46px;align-items:center;gap:4px;text-align:center}
    #juegos nav button{font-size:22px;padding:1px}
    button:disabled{opacity:.42}
    #jRonda{font-size:13px;color:#a3eadc}
    #jNombre{display:block;font-size:17px;color:#ffda88;text-wrap:balance}
    fieldset{border:0;padding:0;margin:9px 0;min-width:0}
    legend{margin-bottom:5px;color:#fff6dc}
    fieldset button{width:32%;font-size:13px;margin-right:1%;padding:4px 0}
    fieldset button[aria-pressed=true]{background:#ffcf65;color:#171536;border-color:#fff5be}
    #balance{background:#0a2037;border:1px solid #5e879b;border-radius:15px;padding:12px;margin:10px 0}
    #balance small{display:block;color:#ffdf94;text-transform:uppercase;letter-spacing:1px}
    #resumenSaldo,#familia{white-space:pre-line;font-size:13px;line-height:1.65;margin:6px 0}
    #familia{color:#a4f6d8}
    #balanceCSV,#saldoPrevio{width:100%}
    #jCSV,#jPrevio{width:100%;margin-top:7px}
    #jCSV{background:#9fe7d9;color:#102039}
    </style><section id="panel" hidden aria-label="Rendimiento de la sesión">
    <strong id="zona">Rendimiento de la sesión</strong>
    <div id="juegos" hidden>
      <nav><button id="atras" aria-label="Juego anterior">‹</button><div><div id="jRonda"></div><strong id="jNombre"></strong></div><button id="adelante" aria-label="Juego siguiente">›</button></nav>
      <div id="ficha"></div><button id="jCSV">Guardar CSV de minijuegos</button>
    </div>
    <button id="jPrevio" hidden>Minijuegos anteriores · CSV</button>
    <div id="balance" hidden><small>Saldo y premios acumulados</small><div id="resumenSaldo"></div>
      <div id="familia"></div><button id="balanceCSV">Guardar CSV de fichas y sellos</button></div>
    <button id="saldoPrevio" hidden>Partida anterior · Fichas y sellos</button>
    <div id="ritmo"><div>Ritmo del navegador<b id="hz">Midiendo…</b></div><div>Intervalo P95<b id="p95">—</b></div></div>
    <output aria-live="off"></output>
    <div id="rondas" hidden>
      <h3 id="tramo"></h3><div id="ruta" aria-hidden="true"></div><div id="ensayo"></div>
      <div id="detalle"></div>
      <div id="historia"><span>Tablero</span> · <em>Minijuegos</em> · Hz por ronda
        <div id="serie" aria-hidden="true"></div><div id="lectura"></div>
      </div>
      <button id="sesion">Guardar CSV por ronda</button>
    </div>
    <button id="rescate" hidden></button>
    <aside hidden><span></span><button id="previo">Guardar CSV anterior</button></aside>
    <p id="estado">Solo en este dispositivo. Últimos 60 minutos y resumen por ronda de la partida más reciente. Finalizar borra la copia local.</p>
    <footer><button id="guardar">Guardar CSV</button> <button id="cerrar">Finalizar</button></footer></section>
    <button id="abrir" aria-controls="panel" aria-expanded="false">Midiendo…</button>`;
  document.body.append(host);
  const el = sel => ui.querySelector(sel), panel = el('section'), toggle = el('#abrir');
  const key = 'kMedidor1';
  const header = 'minuto,segundos,hz_raf,p95_ms,max_ms,mas_de_50_ms,errores,perdidas_webgl,vista_final,geometrias_final,texturas_final,ronda,geometrias_max,texturas_max,version';
  const series = [], bins = new Uint32Array(1002);
  let last, frame, elapsed = 0, count = 0, peak = 0, slow = 0, minute = 1, tick = 0;
  let errors = 0, lost = 0, maxGeo = 0, maxTex = 0, saved = 0, writable = true;

  // Nunca exportar texto arbitrario leído del almacenamiento en un CSV.
  const valid = row => Array.isArray(row) && row.length === 15 && row.every((x, i) => {
    if (i === 8) return ['App', 'Fiesta', 'Minijuego'].includes(x);
    return (i === 3 && x === '>1000') || (i >= 9 && x === '') || (Number.isFinite(x) && x >= 0);
  });
  const download = (rows, name, columns = header) => {
    const csv = columns + '\n' + rows.map(row => row.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = name + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  // Una copia en disco. Guardar la anterior en memoria al abrir de nuevo.
  try {
    const raw = localStorage.getItem(key);
    const before = raw && raw.length < 16384 && JSON.parse(raw);
    if (Array.isArray(before) && before.length && before.length <= 60 && before.every(valid)) {
      const row = before[before.length - 1];
      el('aside span').textContent = 'Sesión anterior · min ' + row[0] + (row[11] ? ' · ronda ' + row[11] : '');
      el('aside').hidden = false;
      el('#previo').onclick = () => download(before, 'kotodama-anterior');
    }
  } catch (_) {}
  const metric = n => Number.isFinite(n) && n >= 0 ? n : '';
  // El historial por minutos descarta el comienzo de una Fiesta larga.
  // Acumular por ronda sin conservar la escena, los perfiles ni los mandos.
  const roundKey = 'kMedidorFiesta1', rounds = [], stages = new WeakSet();
  const columns = 'ronda,total,mapa,version,seg_tablero,hz_tablero,seg_mini,hz_mini,max_ms,mas_de_50_ms,errores,perdidas_webgl,geometrias_tablero,texturas_tablero,geometrias_max,texturas_max';
  const exportRounds = (data, suffix) => download(data, 'fiesta-rondas' + suffix, columns);
  let current, dirty = false;
  try {
    const raw = localStorage.getItem(roundKey);
    const prev = raw && raw.length < 16384 && JSON.parse(raw);
    if (Array.isArray(prev) && prev.length && prev.length <= 50 && prev.every(r =>
      Array.isArray(r) && r.length === 16 && r.every(x => x === '' || (Number.isFinite(x) && x >= 0)))) {
      const button = el('#rescate');
      button.textContent = 'Partida anterior · hasta la ronda ' + prev.at(-1)[0] + ' · CSV';
      button.hidden = false;
      button.onclick = () => exportRounds(prev, '-anterior');
    }
  } catch (_) {}
  // Sólo en el medidor voluntario. Una fila por partida de minijuego, no
  // por persona. No se guardan perfiles, texto libre ni modelos de mando.
  const claveJuegos='kMedidorJuegos1', informe=[];
  const cabecera='ronda,mapa,version,juego,segundos,intervalo_max_ms,mas_de_50_ms,errores,perdidas_webgl,tacto,mando,efectos_activos,repetir,entendido,dificultad';
  const filasJuegos=()=>informe.map(j=>[j.ronda,j.mapa,j.v,j.id,
    +(j.ms/1000).toFixed(2),Math.round(j.pico),j.lentos,j.errores,j.perdidas,
    +j.tacto,+j.mando,+j.audio,...j.votos]);
  const guardarJuegos=()=>download(filasJuegos(),'fiesta-minijuegos',cabecera);
  const preguntas=[
    ['¿Volveríais a jugar?', 'No','Quizás','Sí'],
    ['¿Se entendió?', 'No','A medias','Sí'],
    ['¿Qué tal el reto?', 'Fácil','Justo','Difícil']
  ];
  const panelJuego=el('#juegos'), ficha=el('#ficha');
  let enJuego, apuntado, indice=-1, cambiado=false;
  function mostrarFicha(){
    const j=informe[indice];
    if(!j || panel.hidden) return;
    const marca=[indice,informe.length,j.votos.join(),!!enJuego].join('/');
    if(ficha.dataset.marca===marca)return;
    ficha.dataset.marca=marca;
    el('#jNombre').textContent=j.nombre;
    el('#jRonda').textContent='Ronda '+j.ronda+' · '+(indice+1)+' de '+informe.length;
    el('#atras').disabled=indice===0;
    el('#adelante').disabled=indice===informe.length-1;
    ficha.innerHTML='';
    preguntas.forEach(([titulo,...opciones],i)=>{
      const f=document.createElement('fieldset'), l=document.createElement('legend');
      l.textContent=titulo;f.append(l);
      opciones.forEach((texto,k)=>{
        const b=document.createElement('button');
        b.textContent=texto;
        b.setAttribute('aria-pressed',String(j.votos[i]===k+1));
        b.onclick=()=>{
          j.votos[i]=j.votos[i]===k+1?'':k+1;
          cambiado=true;
          mostrarFicha();if(current)leerSaldo(current);save();
        };
        f.append(b);
      });
      ficha.append(f);
    });
  }
  el('#atras').onclick=()=>{if(indice>0){indice--;mostrarFicha();}};
  el('#adelante').onclick=()=>{if(indice<informe.length-1){indice++;mostrarFicha();}};
  el('#jCSV').onclick=guardarJuegos;
  try{
    const raw=localStorage.getItem(claveJuegos);
    const anterior=raw && raw.length<65536 && JSON.parse(raw);
    if(Array.isArray(anterior) && anterior.length && anterior.length<=200 && anterior.every(r=>
      Array.isArray(r)&&r.length===15&&r.every((x,i)=>i===3?
        typeof x==='string'&&/^[gesd]:[a-z0-9_-]{1,48}$/i.test(x):
        x==='' || (Number.isFinite(x)&&x>=0)))){
      el('#jPrevio').hidden=false;
      el('#jPrevio').onclick=()=>download(anterior,'fiesta-minijuegos-anterior',cabecera);
    }
  }catch(_){}
  function tocado(e){
    // Los mandos virtualizan pulsaciones en pantalla. Evitar contarlas
    // como dedos y excluir la propia interfaz de diagnóstico.
    if(e.isTrusted && e.pointerType==='touch' && e.target!==host){
      if(enJuego) enJuego.tacto=true;
      if(current && window.K?.games?._fz?.()?.st) current.tacto=true;
    }
  }
  function juego(g,s,dt,err,loss){
    const m=g.FZ_CURM;
    if(m!==apuntado){
      if(enJuego)cambiado=true;
      apuntado=m;enJuego=null;
      if(m){
        for(const [tipo,lista] of [['g',g.FZ_MINI],['e',g.FZ_TEAM],['s',g.FZ_SOLO],['d',g.FZ_DUEL]]){
          const k=Object.keys(lista||{}).find(k=>lista[k]===m);
          if(!k || !/^[a-z0-9_-]{1,48}$/i.test(k))continue;
          enJuego={id:tipo+':'+k,nombre:m.n||k,ronda:s.round,mapa:metric(s.bi),v:metric(window.K?.VER),
            ms:0,pico:0,lentos:0,errores:0,perdidas:0,tacto:false,mando:false,audio:false,votos:['','','']};
          informe.push(enJuego);if(informe.length>200)informe.shift();
          indice=informe.length-1;cambiado=true;panelJuego.hidden=false;
          break;
        }
      }
      mostrarFicha();
    }
    const j=enJuego;
    if(!j)return;
    j.ms+=dt;j.pico=Math.max(j.pico,dt);if(dt>50)j.lentos++;
    j.errores+=err;j.perdidas+=loss;j.audio ||= !!window.K?.sfx?.on;

    cambiado=true;
  }
  // Fotografía de los contadores reales, con un número de puesto anónimo.
  // Las cifras son acumuladas. Sólo se conserva la última muestra por ronda.
  const balance=[],claveSaldo='kMedidorSaldo1';
  const columnasSaldo='ronda,mapa,version,puesto,fichas,sellos,premios_minijuegos,victorias,compras,perdidas,sellos_en_templos';
  const exportarSaldo=(filas,sufijo='')=>download(filas,'fiesta-saldos'+sufijo,columnasSaldo);
  const saldos=()=>balance.flat().filter(Array.isArray);
  try{
    const anterior=localStorage.getItem(claveSaldo);
    const filas=anterior&&anterior.length<32768&&JSON.parse(anterior);
    if(Array.isArray(filas)&&filas.length&&filas.length<=200&&filas.every(f=>
        Array.isArray(f)&&f.length===11&&f.every(v=>v===''||Number.isSafeInteger(v)&&v>=0))){
      el('#saldoPrevio').hidden=false;
      el('#saldoPrevio').onclick=()=>exportarSaldo(filas,'-anterior');
    }
  }catch(_){}
  el('#balanceCSV').onclick=()=>exportarSaldo(saldos());
  function apuntarSaldo(s,num){
    if(!Array.isArray(s.pl)||!s.pl.length||s.pl.length>4)return;
    const fila=balance[num-1]||(balance[num-1]=[]);
    fila.length=Math.min(fila.length,s.pl.length);
    for(let i=0;i<s.pl.length;i++){
      const p=s.pl[i],sx=p?.sx;
      if(!sx)continue;
      const valores=fila[i]||(fila[i]=[num,metric(s.bi),metric(window.K?.VER),i+1]);
      valores[4]=metric(p.f);valores[5]=metric(p.lan);
      valores[6]=metric(sx.miniF);valores[7]=metric(sx.mini1);
      valores[8]=metric(sx.spent);valores[9]=metric(sx.lost);valores[10]=metric(sx.shrine);
    }
  }
  function leerSaldo(r){
    const filas=balance[r.num-1]||[],resumen=el('#resumenSaldo');
    el('#balance').hidden=!filas.length;
    resumen.textContent=filas.map(f=>'J'+f[3]+'   '+f[4]+' fichas · '+f[5]+' sellos · +'+f[6]+' en juegos').join('\n');
    const votos=informe.filter(j=>j.votos.every(v=>v>0));
    const unicos=new Set(informe.map(j=>j.id));
    const revisar=new Set(votos.filter(j=>j.votos[0]===1||j.votos[1]!==3||j.votos[2]!==2).map(j=>j.nombre));
    const nota=el('#familia');
    nota.textContent='Jugados · '+unicos.size+' distintos   |   Valoraciones · '+votos.length+
      (revisar.size?'\nRevisar · '+Array.from(revisar).join(', '):'');
  }
  function trackRound(dt, err = 0, loss = 0) {
    const game = window.K?.games, s = game?._fz?.();
    if (!s?.st || s.test || s.st.dead || !Number.isInteger(s.rounds) || s.rounds < 1 ||
        s.rounds > 50 || !Number.isInteger(s.round) || s.round < 1) {
      enJuego=null;apuntado=null;return;
    }
    // Al pasar al podio el bucle ya ha incrementado round.
    const num = Math.min(s.rounds, s.round);
    if (!stages.has(s.st)) {
      stages.add(s.st);
      apuntado=null;enJuego=null;indice=-1;
      informe.length=0;panelJuego.hidden=true;ficha.dataset.marca='';
      cambiado=true;
      current = null;
      rounds.length = 0;balance.length=0;
    }
    if (!current || current.num !== num) {
      current = { num, total:s.rounds, board:metric(s.bi), version:metric(window.K?.VER),
        ms:[0,0], frames:[0,0], max:0, slow:0, errors:0, lost:0, geo:'', tex:'', peakG:0, peakT:0 };
      rounds.push(current);
      if (rounds.length > 50) rounds.shift();
    }
    if(!game.FZ_CURM)apuntarSaldo(s,num);
    dirty = true;
    const r = current, mini = game.FZ_CURM ? 1 : 0;
    juego(game,s,dt||0,err,loss);
    r.sonido ||= !!window.K?.sfx?.on && window.K?.estadoAudio?.()==='running';
    if(!r.mando || (enJuego && !enJuego.mando)) try{
      for(const pad of navigator.getGamepads?.()||[])if(pad &&
        (pad.buttons.some(b=>b?.pressed)||pad.axes.some(x=>Math.abs(x)>.35))){
        r.mando=true;
        if(enJuego) enJuego.mando=true;
        break;
      }
    }catch(_){}
    r.errors += err; r.lost += loss;
    if (dt > 0) {
      r.ms[mini] += dt; r.frames[mini]++;
      if (dt > 50) r.slow++;
      if (dt > r.max) r.max = dt;
    }
    const mem = s.st.r?.info?.memory;
    if (!mem) return;
    if (mem.geometries > r.peakG) r.peakG = mem.geometries;
    if (mem.textures > r.peakT) r.peakT = mem.textures;
    if (!mini && s.st.s === s.board) {
      r.geo = metric(mem.geometries); r.tex = metric(mem.textures);
    }
  }
  const hz = (r, i) => r.ms[i] ? +(1000*r.frames[i]/r.ms[i]).toFixed(1) : '';
  const roundRows = () => rounds.map(r => [r.num, r.total, r.board, r.version,
    +(r.ms[0]/1000).toFixed(2), hz(r,0), +(r.ms[1]/1000).toFixed(2), hz(r,1),
    Math.round(r.max), r.slow, r.errors, r.lost, r.geo, r.tex, r.peakG, r.peakT]);
  el('#sesion').onclick = () => exportRounds(roundRows(), '');
  function refreshRounds() {
    if (!current || panel.hidden) return;
    const r = current;
    leerSaldo(r);
    el('#rondas').hidden = false;
    el('#tramo').textContent = 'Fiesta · ronda ' + r.num + ' de ' + r.total;
    const marks = Array(r.total).fill('');
    let incidents = 0;
    for (const x of rounds) {
      marks[x.num-1] = x.errors || x.lost ? 'fallo' : 'vista';
      incidents += x.errors + x.lost;
    }
    // Son rondas observadas durante esta sesión, nunca una extrapolación
    // a las rondas ausentes si se abrió una partida guardada.
    const n=k=>rounds.filter(x=>x[k]).length;
    const cache=window.K?.games?.FZ_carga?.();
    const fichas=window.K?.games?.FZ_memoria?.();
    const hitos=[1,6,10,13,16,25].filter(i=>i<=r.total && marks[i-1]);
    el('#ensayo').textContent='Rondas observadas · '+rounds.length+' de '+r.total+
      '\nTacto '+n('tacto')+' · Mando '+n('mando')+' · Audio activo '+n('sonido')+
      '\nControles de ronda · '+(hitos.join(' · ')||'Pendientes')+
      (cache?'\nModelos comprimidos · '+(cache.bytes/1048576).toFixed(1)+' de '+(cache.limite/1048576)+' MiB':'')+
      (fichas?'\nTexturas de personajes · '+(fichas.bytes/1048576).toFixed(1)+' MiB · '+fichas.reutilizados+' reutilizadas':'');
    const route = el('#ruta'), key = marks.join(',');
    if (route.dataset.key !== key) {
      route.dataset.key = key;
      route.innerHTML = marks.map(cls => '<i class="' + cls + '"></i>').join('');
    }
    const rate = i => r.frames[i] ? hz(r,i) + ' Hz' : '—';
    el('#detalle').textContent = 'Tablero ' + rate(0) + ' · Minijuegos ' + rate(1) +
      ' · Errores y pérdidas WebGL en la partida ' + incidents;
    // Exigir dos segundos de juego para no destacar una sola muestra
    // durante el cambio de escena como si representara toda la ronda.
    const min = [null,null], limite = rounds.some(x =>
      [0,1].some(i => x.ms[i] >= 2000 && hz(x,i)>65)) ? 120 : 60;
    const barras = Array(r.total).fill('<div></div>');
    let peor = rounds[0];
    for (const x of rounds) {
      if (x.max > peor.max) peor = x;
      barras[x.num-1] = '<div>' + [0,1].map(i=>{
        const valor = x.ms[i] >= 2000 ? hz(x,i) : 0;
        if (valor && (!min[i] || valor < min[i].valor)) min[i] = {valor, num:x.num};
        return '<b style="height:'+Math.min(100,Math.round(valor*100/limite))+'%"></b>';
      }).join('') + '</div>';
    }
    const serie = el('#serie'), html = barras.join('');
    if (serie.dataset.chart !== html) {
      serie.innerHTML = html;
      serie.dataset.chart = html;
    }
    const bajas = min.map((v,i)=>v && ((i ? 'Minijuegos' : 'Tablero') +
      ' · mínimo ' + v.valor + ' Hz en ronda ' + v.num)).filter(Boolean);
    el('#lectura').textContent = ['Escala hasta '+limite+' Hz',...bajas,
      'Mayor intervalo · '+Math.round(peor.max)+' ms en ronda '+peor.num].join('\n');
  }
  function sample() {
    let i = 0, n = Math.ceil(.95 * count);
    while (i < bins.length - 1 && n > bins[i]) n -= bins[i++];
    const game = window.K?.games, s = game?._fz?.(), mem = s?.st?.r?.info?.memory;
    maxGeo = Math.max(maxGeo, metric(mem?.geometries));
    maxTex = Math.max(maxTex, metric(mem?.textures));
    return [minute, +(elapsed / 1000).toFixed(2), count ? +(1000 * count / elapsed).toFixed(1) : 0,
      i === 1001 ? '>1000' : i, Math.round(peak), slow, errors, lost,
      mem ? (game.FZ_CURM ? 'Minijuego' : 'Fiesta') : 'App', metric(mem?.geometries), metric(mem?.textures),
      metric(s?.round), maxGeo || '', maxTex || '', metric(window.K?.VER)];
  }
  const rows = () => (count || lost || errors ? series.concat([sample()]) : series).slice(-60);
  function save() {
    if (!writable || (!count && !lost && !errors && !series.length)) return;
    try {
      localStorage.setItem(key, JSON.stringify(rows()));
      if (dirty) {
        localStorage.setItem(roundKey, JSON.stringify(roundRows()));
        const filas=saldos();
        if(filas.length)localStorage.setItem(claveSaldo,JSON.stringify(filas));
        else localStorage.removeItem(claveSaldo);
        dirty = false;
      }
      if(cambiado){
        if(informe.length)localStorage.setItem(claveJuegos,JSON.stringify(filasJuegos()));
        else localStorage.removeItem(claveJuegos);
        cambiado=false;
      }
      saved = elapsed;
    } catch (_) {
      writable = false;
      el('#estado').textContent = 'Sin espacio para actualizar la copia local. Guarda el CSV antes de salir.';
    }
  }
  function refresh(row) {
    const [m, sec, hz, p95, max, delays, errs, losses, mode, geo, tex, round] = row;
    refreshRounds();
    toggle.textContent = hz + ' Hz · min ' + m;
    el('#zona').textContent = mode + (round ? ' · ronda ' + round : '') + ' · min ' + m;
    el('#hz').textContent = hz + ' Hz';
    el('#p95').textContent = p95 + ' ms';
    el('output').textContent = sec + ' s medidos · máximo ' + max + ' ms\nIntervalos de más de 50 ms · ' + delays +
      '\nErrores · ' + errs + '   Pérdidas WebGL · ' + losses +
      (geo === '' ? '' : '\nGeometrías · ' + geo + '   Texturas · ' + tex);
  }
  function record(now) {
    frame = requestAnimationFrame(record);
    if (document.hidden) { last = undefined; return; }
    const dt = now - last;
    last = now;
    if (!(dt > 0)) return;
    if (!window.kPause?.paused) trackRound(dt);
    elapsed += dt; count++;
    bins[Math.min(1001, Math.ceil(dt - 1e-7))]++;
    peak = Math.max(peak, dt);
    if (dt > 50) slow++;
    if (elapsed - tick >= 1000 || elapsed >= 60000) {
      tick = elapsed;
      const row = sample();
      refresh(row);
      if (elapsed - saved >= 5000 || elapsed >= 60000) save();
      if (elapsed >= 60000) {
        series.push(row);
        if (series.length > 60) series.shift();
        minute++; bins.fill(0);
        elapsed = count = tick = peak = slow = errors = lost = maxGeo = maxTex = saved = 0;
      }
    }
  }
  const hide = () => { last = undefined; if (document.hidden) save(); };
  const exit = () => { last = undefined; save(); };
  const error = () => { errors++; trackRound(0, 1); };
  const loss = e => {
    const st = window.K?.games?._fz?.()?.st;
    if (st && (st.dead || st.r?.domElement !== e.target)) return;
    lost++; trackRound(0, 0, 1);
    save();
  };
  const listeners = [['pointerdown',tocado],['visibilitychange', hide], ['pagehide', exit], ['error', error],
    ['unhandledrejection', error], ['webglcontextlost', loss]];
  for (const [name, fn] of listeners) window.addEventListener(name, fn, true);
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    if (count) refresh(sample());
    mostrarFicha();
  };
  el('#guardar').onclick = () => download(rows(), 'kotodama-rendimiento');
  el('#cerrar').onclick = () => {
    cancelAnimationFrame(frame);
    for (const [name, fn] of listeners) window.removeEventListener(name, fn, true);
    try { localStorage.removeItem(key); localStorage.removeItem(roundKey); localStorage.removeItem(claveJuegos); localStorage.removeItem(claveSaldo); } catch (_) {}
    host.remove();
  };
  frame = requestAnimationFrame(record);
})();
