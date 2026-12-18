// Kotodama: ritmo y equilibrio de la Fiesta (pedido de Mario 2026-12-18: que se sienta como un juego de Nintendo)
// - turnos de la compu más rápidos y avisos que siguen solos en su turno (fiesta.js RIT, fiesta-cuadros.js, cine.js)
// - recorrido de Tanuki corto si todos ya conocen el tablero
// - ayudas automáticas para los más chicos (8-9 años nivel 1, 7 o menos nivel 2): la compu baja un nivel en
//   los minijuegos donde juega un niño con ayuda y, cuando el niño toca rápido, de vez en cuando cuenta un toque extra
// - mide cuánto dura cada minijuego (localStorage.kFzDur) para seguir afinando con datos reales del iPad
// localStorage.kFzRitmo = '0' apaga lo de las esperas; localStorage.kFzAyuda = '0' apaga las ayudas.
(function () {
const G = K.games = K.games || {};
const off = () => localStorage.kFzRitmo === '0';
const curS = () => { try { return G._fz && G._fz(); } catch (e) { return null; } };
const humIds = (S) => (S && S.pl || []).filter(p => p.kind === 'human' && p.pid).map(p => p.pid);
const tourDB = () => { try { return JSON.parse(localStorage.kFzTour || '{}'); } catch (e) { return {}; } };

const R = G.FZ_RITMO = {
  cpuK: .6, // el turno de la compu va a 1.6× (esperas y animaciones del tablero)
  off,
  // los avisos del tablero esperan «Seguir»; en el turno de la compu siguen solos después de este tiempo
  autoMs() { if (off()) return 0; const S = curS(); return S && S.fastCpu && !G.FZ_CURM && !S.test ? 2600 : 0; },
  tourSeen(S) { if (off()) return false; const ids = humIds(S), db = tourDB(), seen = db[S.bi] || []; return ids.length > 0 && ids.every(id => seen.includes(id)); },
  tourMark(S) { const db = tourDB(); db[S.bi] = [...new Set((db[S.bi] || []).concat(humIds(S)))]; try { localStorage.kFzTour = JSON.stringify(db); } catch (e) { } },
  // nivel de ayuda de un jugador: 0 nada, 1 (8-9 años), 2 (7 o menos)
  // Mario 2026-12-19: la ayuda es opcional (apagada hasta que se prende por niño en la presentación del minijuego; se recuerda en kFzAyudaOn)
  can(p) { if (!p || p.kind !== 'human' || !p.pid || localStorage.kFzAyuda === '0') return 0; const P = K.state && K.state.profiles && K.state.profiles[p.pid]; if (!P) return 0;
    let a = 0; try { a = K.age ? +K.age(P) || 0 : 0; } catch (e) { } if (!a) return 0; return a <= 7 ? 2 : a <= 9 ? 1 : 0; },
  on: (pid) => { try { return !!JSON.parse(localStorage.kFzAyudaOn || '{}')[pid]; } catch (e) { return false; } },
  toggle(pid) { let d = {}; try { d = JSON.parse(localStorage.kFzAyudaOn || '{}'); } catch (e) { } d[pid] = d[pid] ? 0 : 1; localStorage.kFzAyudaOn = JSON.stringify(d); return !!d[pid]; },
  ayuda(p) { const l = R.can(p); return l && R.on(p.pid) ? l : 0; },
  pl: null, // jugadores del minijuego que corre ahora
  // cuenta corta para la 2.ª y 3.ª ronda de un mismo minijuego (el 3-2-1 completo va solo la primera vez)
  go: async () => { const C = G.FZK; C.sfx.beep && C.sfx.beep(); await C.banner('<b class="big">¡Listos!</b>', 550, 'cd'); C.sfx.go && C.sfx.go(); C.banner('<b class="big">¡YA!</b>', 600, 'cd'); },
  dur: () => { try { return JSON.parse(localStorage.kFzDur || '{}'); } catch (e) { return {}; } },
};

// la compu baja un nivel (Difícil → Normal → Fácil) si en el minijuego juega un niño con ayuda
const kidIn = () => (R.pl || []).some(p => R.ayuda(p) > 0);
const wrapCpu = () => { if (!G.FZ_CPU || G.FZ_CPU._rt) return; const c0 = G.FZ_CPU; G.FZ_CPU = (p) => { const c = c0(p); return c > 1 && G.FZ_CURM && kidIn() ? c - 1 : c; }; G.FZ_CPU._rt = 1; };

// toques extra para el niño que toca rápido (solo cuando ya va a 3+ toques por segundo: así los juegos de un solo toque no cambian)
const wrapPads = () => { const C = G.FZK; if (!C || !C.pads || C.pads._rt) return; const p0 = C.pads;
  C.pads = function (players, kind, onInput) { if (kind !== 'tap' || !(players || []).some(p => R.ayuda(p))) return p0.apply(this, arguments);
    const hist = {}; const f = function (i) { const a = arguments; onInput.apply(this, a); const lv = R.ayuda(players[i]); if (!lv) return;
      const now = performance.now(), h = hist[i] = (hist[i] || []).filter(t => now - t < 1000); h.push(now); if (h.length >= 3 && Math.random() < [0, .3, .45][lv]) setTimeout(() => { try { onInput.apply(this, a); } catch (e) { } }, 70); };
    return p0.call(this, players, kind, f); };
  C.pads._rt = 1; };

// cada minijuego guarda quién juega (para la ayuda) y cuánto duró (promedio de las últimas veces)
const wrapRuns = () => { [['g', G.FZ_MINI], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]].forEach(([t, REG]) => Object.keys(REG || {}).forEach(k => { const M = REG[k]; if (!M || typeof M.run !== 'function' || M.run._rt) return; const r0 = M.run;
  const run = async function (S0) { const prev = R.pl; R.pl = S0 && S0.pl; const t0 = performance.now(); try { return await r0.apply(this, arguments); } finally { R.pl = prev;
      const s = (performance.now() - t0) / 1000; if (s > 3) { const d = R.dur(), key = t + ':' + k, o = d[key] || [0, 0]; d[key] = [Math.round((o[0] * Math.min(o[1], 4) + s) / (Math.min(o[1], 4) + 1)), o[1] + 1]; try { localStorage.kFzDur = JSON.stringify(d); } catch (e) { } } } };
  run._rt = 1; M.run = run; })); };

const init = () => { wrapCpu(); wrapPads(); wrapRuns(); };
init(); addEventListener('load', init); // por si algún archivo de minijuegos se cargó después
})();
