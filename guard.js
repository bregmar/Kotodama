// Kotodama: guardián de errores. Anota los errores (sin cerrar nada) para poder revisarlos después: kErrs() en la consola.
(() => {
  // En iPad/iPhone (WebKit) las texturas de los modelos 3D se cargan como imagen normal y no como ImageBitmap:
  // si iOS reinicia la tarjeta gráfica, un ImageBitmap ya no se puede volver a subir y los personajes quedan negros.
  try { const ua = navigator.userAgent || ''; window.kNoBitmap = /AppleWebKit/.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua); } catch (_) { }
  const KEY = 'kErrLog', MAX = 30;
  const log = (e, where) => { try {
    const m = String((e && (e.stack || e.message)) || e || '?').slice(0, 600);
    const L = JSON.parse(localStorage[KEY] || '[]'); const last = L[L.length - 1];
    if (last && last.m === m) { last.n = (last.n || 1) + 1; last.t = Date.now(); }
    else L.push({ t: Date.now(), w: where || '', m, v: (window.K && K.VER) || 0, p: location.hash || '' });
    localStorage[KEY] = JSON.stringify(L.slice(-MAX)); } catch (_) { } };
  window.kLogErr = log;
  window.kErrs = () => { try { return JSON.parse(localStorage[KEY] || '[]').map(x => new Date(x.t).toLocaleString() + ' [' + x.w + '] ' + x.m); } catch (_) { return []; } };
  addEventListener('error', (ev) => { if (ev && ev.target && ev.target !== window && !ev.error) return; log(ev.error || ev.message, 'error'); });
  // una promesa rechazada sin manejar no debe romper nada: se anota y se sigue
  addEventListener('unhandledrejection', (ev) => { log(ev.reason, 'promise'); });
  // si iOS quita la tarjeta gráfica (poca memoria o la app en segundo plano), three.js la recupera sola; aquí solo se anota
  addEventListener('webglcontextlost', (ev) => { try { ev.preventDefault(); } catch (_) { } log('webgl context lost', 'webgl'); }, true);
})();
