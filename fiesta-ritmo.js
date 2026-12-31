// Kotodama: ritmo y equilibrio de la Fiesta (pedido de Mario 2026-12-18: que se sienta como un juego de Nintendo)
// - turnos de la compu más rápidos y avisos que siguen solos en su turno (fiesta.js RIT, fiesta-cuadros.js, cine.js)
// - recorrido de Tanuki corto si todos ya conocen el tablero
// - ayudas automáticas para los más chicos (8-9 años nivel 1, 7 o menos nivel 2): la compu baja un nivel en
//   los minijuegos donde juega un niño con ayuda. Cada pulsación cuenta exactamente una vez.
// - mide cuánto dura cada minijuego (localStorage.kFzDur) para seguir afinando con datos reales del iPad
// localStorage.kFzRitmo = '0' apaga lo de las esperas; localStorage.kFzAyuda = '0' apaga las ayudas.
(function () {
const G = K.games = K.games || {};
const off = () => localStorage.kFzRitmo === '0';
const curS = () => { try { return G._fz && G._fz(); } catch (e) { return null; } };
const humIds = (S) => (S && S.pl || []).filter(p => p.kind === 'human' && p.pid).map(p => p.pid);
const tourDB = () => { try { return JSON.parse(localStorage.kFzTour || '{}'); } catch (e) { return {}; } };

const R = G.FZ_RITMO = {
  cpuK: .38, // el turno de la compu va a 2.6× (pausas y animaciones del tablero); los letreros, a 1.6× (leer, en fiesta.js)
  off,
  // los avisos del tablero esperan «Seguir»; en el turno de la compu siguen solos después de este tiempo
  autoMs() { if (off()) return 0; const S = curS(); return S && S.fastCpu && !G.FZ_CURM && !S.test ? 1900 : 0; },
  tourSeen(S) { if (off()) return false; const ids = humIds(S), db = tourDB(), seen = db[S.bi] || []; return ids.length > 0 && ids.every(id => seen.includes(id)); },
  tourMark(S) { const db = tourDB(); db[S.bi] = [...new Set((db[S.bi] || []).concat(humIds(S)))]; try { localStorage.kFzTour = JSON.stringify(db); } catch (e) { } },
  // nivel de ayuda de un jugador: 0 nada, 1 (8-9 años), 2 (7 o menos)
  // Mario 2026-12-19: la ayuda es opcional (apagada hasta que se prende por niño en la presentación del minijuego; se recuerda en kFzAyudaOn)
  can(p) { if (!p || p.kind !== 'human' || !p.pid || localStorage.kFzAyuda === '0') return 0; const P = K.state && K.state.profiles && K.state.profiles[p.pid]; if (!P) return 0;
    let a = 0; try { a = K.age ? +K.age(P) || 0 : 0; } catch (e) { } if (!a) return 0; return a <= 7 ? 2 : a <= 9 ? 1 : 0; },
  on: (pid) => { try { return !!JSON.parse(localStorage.kFzAyudaOn || '{}')[pid]; } catch (e) { return false; } },
  toggle(pid) { let d = {}; try { d = JSON.parse(localStorage.kFzAyudaOn || '{}'); } catch (e) { } d[pid] = d[pid] ? 0 : 1; localStorage.kFzAyudaOn = JSON.stringify(d); return !!d[pid]; },
  ayuda(p) { const l = R.can(p); return l && R.on(p.pid) ? l : 0; },
  // Ritmo compartido, elegido por la mesa para esta prueba. Ningún dato
  // se guarda en el perfil ni se aplica a la siguiente selección.
  tranquilo(M) { return !!M && M===lento; },
  elegirRitmo(M,on) { lento=on?M:null; },
  pl: null, // jugadores del minijuego que corre ahora
  // cuenta corta para la 2.ª y 3.ª ronda de un mismo minijuego (el 3-2-1 completo va solo la primera vez)
  go: () => G.FZK.countdown('corta'),
  dur: () => { try { return JSON.parse(localStorage.kFzDur || '{}'); } catch (e) { return {}; } },
};

// La ayuda se aplica al adversario automático. Nunca se inventa una
// pulsación que pueda gastar un turno o adelantar el siguiente paso.
let ronda, lento;
// La bonificación de estos retos amplifica las diferencias pequeñas de
// cadencia. El índice 0 queda libre para las manos de quien juega.
const pulsosEspeciales = {
  'g:daruma': [1, .76, .82, .94],
  'd:cuerda': [1, .82, .90, .96],
  'g:carritos': [1, .91, .94, .98]
};
const ayudas = (S0, M) => {
  const pl = S0?.pl || [];
  const nivel = pl.map(p => R.ayuda(p));
  // En pareja la compu aliada conserva su habilidad. En dos bandos con
  // ayuda nadie penaliza al compañero del otro.
  const aliados = S0?.teams?.filter(ids => ids.some(i => nivel[i]));
  return {
    nivel:Math.max(0,...nivel),
    aliado:p => aliados?.some(ids => ids.includes(pl.indexOf(p))),
    pulsos:pulsosEspeciales[S0?.st?.edicion],
    repetir:M === G.FZ_MINI?.daruma || M === G.FZ_MINI?.carritos || M === G.FZ_DUEL?.cuerda
  };
};
const wrapCpu = () => {
  const cpu = G.FZ_CPU, habilidad = G.FZ_K;
  if (cpu && !cpu._rt) {
    G.FZ_CPU = p => {
      const c = cpu(p);
      return c > 1 && G.FZ_CURM && ronda?.nivel && !ronda.aliado(p) ? c - 1 : c;
    };
    G.FZ_CPU._rt = 1;
  }
  if (habilidad && !habilidad._rt) {
    G.FZ_K = (c,t,v) => {
      const base = habilidad(c,t,v);
      // Compensa la cadencia sólo en los tres juegos de toque continuo.
      // Se ajusta al preparar la CPU, sin temporizadores entre pulsaciones.
      if (!c || t !== 'f' || !G.FZ_CURM || !ronda?.repetir) return base;
      const ajuste = ronda.pulsos?.[c] || 1;
      return base * ajuste * (ronda.nivel === 2 ? .70 : ronda.nivel ? .82 : 1);
    };
    G.FZ_K._rt = 1;
  }
};

// cada minijuego guarda quién juega (para la ayuda) y cuánto duró (promedio de las últimas veces)
const wrapRuns = () => { [['g', G.FZ_MINI], ['e', G.FZ_TEAM], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]].forEach(([t, REG]) => Object.keys(REG || {}).forEach(k => { const M = REG[k]; if (!M || typeof M.run !== 'function' || M.run._rt) return; const r0 = M.run;
  const run = async function (S0) {
    const prev = R.pl, anterior = ronda, st=S0?.st;
    ronda = ayudas(S0, M); R.pl = S0?.pl;
    const t0=performance.now(), base=st?.pace;
    // Solo el paso de simulación. No modificar el reloj de la aplicación,
    // las voces, los cronómetros de tiempo real ni los premios de la mesa.
    const tranquilo=R.tranquilo(M)&&base>0&&R.pl?.some(p=>p.kind==='human');
    const paso=base*.84;
    if(tranquilo)st.pace=paso;
    try { return await r0.apply(this, arguments); }
    finally {
      if(tranquilo && st.pace===paso)st.pace=base;
      ronda = anterior; R.pl = prev;
      const s = (performance.now() - t0) / 1000; if (s > 3) { const d = R.dur(), key = t + ':' + k, o = d[key] || [0, 0]; d[key] = [Math.round((o[0] * Math.min(o[1], 4) + s) / (Math.min(o[1], 4) + 1)), o[1] + 1]; try { localStorage.kFzDur = JSON.stringify(d); } catch (e) { } } } };
  run._rt = 1; M.run = run; })); };

const init = () => { wrapCpu(); wrapRuns(); };
init(); addEventListener('load', init); // por si algún archivo de minijuegos se cargó después
})();
