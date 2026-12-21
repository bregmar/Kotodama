// Diagnóstico local y voluntario. Mide los intervalos de requestAnimationFrame
// del navegador, que pueden diferir de los fotogramas presentados por la GPU.
(() => {
  if (new URLSearchParams(location.search).get('rendimiento') !== '1') return;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;right:10px;bottom:max(10px,env(safe-area-inset-bottom));z-index:2147483647';
  const ui = host.attachShadow({ mode: 'closed' });
  ui.innerHTML = `<style>
    :host{color:#fff;font:600 14px/1.4 system-ui;font-variant-numeric:tabular-nums}
    button{min-height:44px;padding:8px 13px;border-radius:16px;font:inherit;color:#fff;background:#142641ed;border:1px solid #97d8dc}
    button:focus-visible{outline:3px solid #ffd675} #abrir{display:block;margin-left:auto}
    section{width:min(355px,88vw);max-height:65vh;overflow:auto;background:#102039fa;padding:16px;box-sizing:border-box;border:1px solid #7eaec4;border-radius:20px;margin-bottom:6px}
    strong{color:#ffdc84;font-size:18px} p{font-weight:400;color:#d4e7f9} output{display:block;white-space:pre-line;line-height:1.7}
    #guardar{background:#9fe7d9;color:#102039}
    </style><section id="panel" hidden><strong>Rendimiento de la sesión</strong>
    <p>Ritmo del navegador con la app visible. El 95 % de los intervalos dura como máximo el valor P95.</p>
    <output aria-live="off"></output>
    <p>El informe conserva hasta 60 minutos en este dispositivo mientras la página esté abierta.</p>
    <button id="guardar">Guardar CSV</button> <button id="cerrar">Finalizar</button></section>
    <button id="abrir" aria-controls="panel" aria-expanded="false">Midiendo…</button>`;
  document.body.append(host);
  const panel = ui.querySelector('section'), toggle = ui.querySelector('#abrir'), output = ui.querySelector('output');
  const series = [], bins = new Uint32Array(1002);
  let last, frame, elapsed = 0, count = 0, peak = 0, slow = 0, minute = 1, tick = 0;
  let errors = 0, lost = 0;
  const resetClock = () => { last = undefined; };
  const error = () => errors++, loss = () => lost++;
  const listeners = [['visibilitychange', resetClock], ['error', error], ['unhandledrejection', error], ['webglcontextlost', loss]];
  for (const [name, fn] of listeners) window.addEventListener(name, fn, true);
  const sample = () => {
    let i = 0, n = Math.ceil(.95 * count);
    while (i < bins.length - 1 && n > bins[i]) n -= bins[i++];
    const game = window.K?.games, s = game?._fz?.(), mem = s?.st?.r?.info?.memory;
    return [minute, +(elapsed / 1000).toFixed(2), +(1000 * count / elapsed).toFixed(1),
      i === 1001 ? '>1000' : i, Math.round(peak), slow, errors, lost,
      mem ? (game.FZ_CURM ? 'Minijuego' : 'Fiesta') : 'App', mem?.geometries ?? '', mem?.textures ?? ''];
  };
  function refresh(row) {
    const [m, sec, hz, p95, max, delays, errs, losses, mode, geo, tex] = row;
    toggle.textContent = hz + ' Hz · min ' + m;
    output.textContent = mode + ' · minuto ' + m + ' · ' + sec + ' s medidos\nP95 ' + p95 + ' ms · máximo ' + max +
      ' ms\nIntervalos de más de 50 ms · ' + delays + '\nErrores · ' + errs + '   Pérdidas WebGL · ' + losses +
      (geo === '' ? '' : '\nGeometrías · ' + geo + '   Texturas · ' + tex);
  }
  function record(now) {
    frame = requestAnimationFrame(record);
    if (document.hidden) return resetClock();
    const dt = now - last;
    last = now;
    if (!(dt > 0)) return;
    elapsed += dt; count++;
    bins[Math.min(1001, Math.ceil(dt - 1e-7))]++;
    peak = Math.max(peak, dt);
    if (dt > 50) slow++;
    if (elapsed - tick >= 1000 || elapsed >= 60000) {
      tick = elapsed;
      const row = sample();
      refresh(row);
      if (elapsed >= 60000) {
        series.push(row);
        if (series.length > 60) series.shift();
        minute++; bins.fill(0);
        elapsed = count = tick = peak = slow = errors = lost = 0;
      }
    }
  }
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    if (count) refresh(sample());
  };
  ui.querySelector('#guardar').onclick = () => {
    const rows = series.slice();
    if (count) rows.push(sample());
    const csv = 'minuto,segundos,hz_raf,p95_ms,max_ms,mas_de_50_ms,errores,perdidas_webgl,vista_final,geometrias_final,texturas_final\n' +
      rows.slice(-60).map(row => row.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'kotodama-rendimiento.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  ui.querySelector('#cerrar').onclick = () => {
    cancelAnimationFrame(frame);
    for (const [name, fn] of listeners) window.removeEventListener(name, fn, true);
    host.remove();
  };
  frame = requestAnimationFrame(record);
})();
