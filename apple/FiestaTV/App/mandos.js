// Puente entre el Apple TV y la página: mandos nativos con la forma de navigator.getGamepads y voz del sistema.
(() => {
  if (window.KFJ_MANDOS) return; window.KFJ_TV = true;
  const di = (m) => { try { webkit.messageHandlers.kotodama.postMessage(m); } catch (_) { } };
  let P = [null, null, null, null];
  window.KFJ_MANDOS = (L) => {
    const A = P; P = [0, 1, 2, 3].map(i => { const d = L[i]; if (!d) return null;
      return { id: d[0], index: i, connected: true, mapping: 'standard', timestamp: performance.now(), axes: d[2], buttons: d[1].map(v => ({ value: v, pressed: v > .5, touched: v > 0 })), vibrationActuator: null }; });
    for (let i = 0; i < 4; i++) if (!A[i] !== !P[i]) { const e = new Event(P[i] ? 'gamepadconnected' : 'gamepaddisconnected'); e.gamepad = P[i] || A[i]; dispatchEvent(e); }
  };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => P.slice() });
  if (!window.speechSynthesis) {
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = 'es-MX'; };
    const S = { speaking: false, pending: false, paused: false, getVoices: () => [], cancel() { clearTimeout(S.f); S.speaking = false; di({ t: 'calla' }); }, pause() { }, resume() { }, addEventListener() { }, removeEventListener() { },
      speak(u) { S.speaking = true; di({ t: 'voz', x: u.text, l: u.lang }); u.onstart && u.onstart({}); S.f = setTimeout(() => { S.speaking = false; u.onend && u.onend({}); }, 400 + u.text.length * 62); } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: S });
  }
  addEventListener('error', (e) => di({ t: 'error', x: String(e.message).slice(0, 300) + ' ' + String(e.filename || '').split('/').pop() + ':' + e.lineno }));
  addEventListener('unhandledrejection', (e) => di({ t: 'promesa', x: String(e.reason && e.reason.stack || e.reason).slice(0, 300) }));
  // fluidez cada 10 s, para leerla desde la Mac
  let n = 0, peor = 0, a = performance.now(), t0 = a;
  const f = (t) => { n++; peor = Math.max(peor, t - a); a = t; if (t - t0 > 10000) { di({ t: 'fluidez', x: (n * 1000 / (t - t0)).toFixed(1) + ' cps, peor ' + peor.toFixed(0) + ' ms, ' + innerWidth + 'x' + innerHeight + '@' + devicePixelRatio + ' ' + (window.KFJ_DONDE ? KFJ_DONDE() : '') }); n = 0; peor = 0; t0 = t; } requestAnimationFrame(f); };
  requestAnimationFrame(f);
})();
