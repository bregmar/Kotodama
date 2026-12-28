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
    </style><section id="panel" hidden aria-label="Rendimiento de la sesión">
    <strong id="zona">Rendimiento de la sesión</strong>
    <div id="ritmo"><div>Ritmo del navegador<b id="hz">Midiendo…</b></div><div>Intervalo P95<b id="p95">—</b></div></div>
    <output aria-live="off"></output>
    <div id="rondas" hidden>
      <h3 id="tramo"></h3><div id="ruta" aria-hidden="true"></div>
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
  function trackRound(dt, err = 0, loss = 0) {
    const game = window.K?.games, s = game?._fz?.();
    if (!s?.st || s.test || s.st.dead || !Number.isInteger(s.rounds) || s.rounds < 1 ||
        s.rounds > 50 || !Number.isInteger(s.round) || s.round < 1) return;
    // Al pasar al podio el bucle ya ha incrementado round.
    const num = Math.min(s.rounds, s.round);
    if (!stages.has(s.st)) {
      stages.add(s.st);
      current = null;
      rounds.length = 0;
    }
    if (!current || current.num !== num) {
      current = { num, total:s.rounds, board:metric(s.bi), version:metric(window.K?.VER),
        ms:[0,0], frames:[0,0], max:0, slow:0, errors:0, lost:0, geo:'', tex:'', peakG:0, peakT:0 };
      rounds.push(current);
      if (rounds.length > 50) rounds.shift();
    }
    dirty = true;
    const r = current, mini = game.FZ_CURM ? 1 : 0;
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
    el('#rondas').hidden = false;
    el('#tramo').textContent = 'Fiesta · ronda ' + r.num + ' de ' + r.total;
    const marks = Array(r.total).fill('');
    let incidents = 0;
    for (const x of rounds) {
      marks[x.num-1] = x.errors || x.lost ? 'fallo' : 'vista';
      incidents += x.errors + x.lost;
    }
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
        dirty = false;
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
  const listeners = [['visibilitychange', hide], ['pagehide', exit], ['error', error],
    ['unhandledrejection', error], ['webglcontextlost', loss]];
  for (const [name, fn] of listeners) window.addEventListener(name, fn, true);
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    if (count) refresh(sample());
  };
  el('#guardar').onclick = () => download(rows(), 'kotodama-rendimiento');
  el('#cerrar').onclick = () => {
    cancelAnimationFrame(frame);
    for (const [name, fn] of listeners) window.removeEventListener(name, fn, true);
    try { localStorage.removeItem(key); localStorage.removeItem(roundKey); } catch (_) {}
    host.remove();
  };
  frame = requestAnimationFrame(record);
})();
