// pausa.js — reloj del juego que se puede detener (pedido de Mario 2026-12-19: «poder pausar con el botón +»).
// Se carga antes que todo lo demás. Mientras no hay pausa todo funciona igual que siempre.
// Al pausar: performance.now se queda quieto, los setTimeout esperan (y al seguir les falta lo mismo que les faltaba),
// requestAnimationFrame guarda sus llamadas hasta seguir, la música y los sonidos (Web Audio) se detienen
// y las animaciones CSS de la Fiesta se congelan. Así se detiene TODO: tablero, minijuegos, relojes y compus.
// El control (gamepad.js) y la pantalla de pausa usan kPause.raf, que nunca se detiene.
(() => {
  const P = window.performance; if (!P || window.kPause) return;
  const rawNow = P.now.bind(P), rawST = window.setTimeout.bind(window), rawCT = window.clearTimeout.bind(window);
  const rawRAF = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : (f) => rawST(() => f(rawNow()), 16);
  const rawCAF = window.cancelAnimationFrame ? window.cancelAnimationFrame.bind(window) : rawCT;
  let at = null, tot = 0; // at = cuándo empezó la pausa (reloj real); tot = tiempo total en pausa
  const vnow = () => (at != null ? at : rawNow()) - tot;
  try { P.now = vnow; } catch (e) { }

  // setTimeout: si en medio hubo pausa, al sonar se vuelve a programar con lo que le faltaba
  const ids = new Map(), held = new Map();
  window.setTimeout = function (fn, ms, ...a) {
    if (typeof fn !== 'function') return rawST(fn, ms, ...a);
    const due = vnow() + (+ms || 0); let id0 = 0;
    const fire = () => { if (at != null) { held.set(id0, fire); return; } const left = due - vnow(); if (left > 1) { ids.set(id0, rawST(fire, left)); return; } ids.delete(id0); fn(...a); };
    id0 = rawST(fire, ms); ids.set(id0, id0); return id0; };
  window.clearTimeout = function (id) { if (ids.has(id)) { rawCT(ids.get(id)); ids.delete(id); held.delete(id); return; } rawCT(id); };

  // requestAnimationFrame: en pausa las llamadas esperan (una sola vez cada función, para no duplicar bucles al seguir)
  let rid = 1e7;
  const waitF = new Map(), reanudados = new Map();
  const programar = (fn, original) => {
    const id = rawRAF(() => {
      const k = original ?? id;
      if (original != null) reanudados.delete(k);
      // También se congela el cuadro que ya estaba solicitado al perder visibilidad.
      if (at != null) waitF.set(k, fn);
      else fn(vnow());
    });
    if (original != null) reanudados.set(original, id);
    return id;
  };
  window.requestAnimationFrame = function (fn) {
    if (at == null) return programar(fn);
    for (const [k, f] of waitF) if (f === fn) return k;
    const k = ++rid; waitF.set(k, fn); return k;
  };
  window.cancelAnimationFrame = function (k) {
    if (waitF.delete(k)) return;
    rawCAF(reanudados.get(k) ?? k);
    reanudados.delete(k);
  };

  // sonido: el reloj de Web Audio se detiene (y así la música sigue cuadrando con los setTimeout al volver)
  const acs = () => { const out = []; try { const a = window.K && K.ac && K.ac(); if (a) out.push(a); } catch (e) { } return out; };
  const lockAc = (a) => { if (a._kpz) return; a._kpz = 1; const r = a.resume.bind(a); a.resume = () => at != null ? Promise.resolve() : r(); };
  let anims = [], vids = [];
  const sel = () => document.querySelector('#fzov');

  const on = () => { if (at != null) return false; at = rawNow();
    acs().forEach(lockAc);
    const silenciar = () => { if (at != null) acs().forEach(a => { try { a.suspend()?.catch(() => {}); } catch (e) { } }); };
    if (document.hidden) silenciar(); else rawST(silenciar, 160); // en pausa manual se oye el clic
    const ov = sel(); anims = []; vids = [];
    if (ov && document.getAnimations) { try { anims = document.getAnimations().filter(an => an.playState === 'running' && an.effect && an.effect.target && ov.contains(an.effect.target.nodeType === 1 ? an.effect.target : an.effect.target.parentElement || document.body)); anims.forEach(an => an.pause()); } catch (e) { anims = []; } }
    document.querySelectorAll('video, audio').forEach(v => { if (!v.paused) { try { v.pause(); vids.push(v); } catch (e) { } } });
    document.documentElement.classList.add('kpz-on'); return true; };
  const off = () => { if (at == null) return false; tot += rawNow() - at; at = null;
    acs().forEach(a => { try { a.resume()?.catch(() => {}); } catch (e) { } });
    anims.forEach(an => { try { an.play(); } catch (e) { } }); anims = [];
    vids.forEach(v => { try { if (v.isConnected) v.play()?.catch(() => {}); } catch (e) { } }); vids = [];
    document.documentElement.classList.remove('kpz-on');
    const hs = [...held.entries()]; held.clear(); hs.forEach(([id, f]) => { if (ids.has(id)) ids.set(id, rawST(f, 0)); });
    waitF.forEach((fn, k) => programar(fn, k)); waitF.clear();
    return true; };

  window.kPause = { on, off, get paused() { return at != null; }, now: vnow, raf: rawRAF, caf: rawCAF, rawNow, setTimeout: rawST, clearTimeout: rawCT,
    // un cuadro «a mano» mientras está en pausa (ver el mapa con el juego detenido): corre las funciones guardadas sin que avance el tiempo
    step: (only) => { if (at == null) return; for (const [k, f] of [...waitF]) { if (only && f !== only) continue; waitF.delete(k); try { f(vnow()); } catch (e) { console.error(e); } } } };
})();
