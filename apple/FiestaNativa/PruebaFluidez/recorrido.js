// Sólo en el simulador, inyectado con --js. Cada tablero arranca en un proceso
// nuevo. La CPU pulsa por nosotros sin acelerar el tiempo del juego.
(async () => {
  const bi = TABLERO, G = K.games, pausa = ms => new Promise(r => setTimeout(r, ms));
  const cuadro = () => new Promise(r => requestAnimationFrame(r));
  const exige = (ok, mensaje) => { if (!ok) throw Error(mensaje); };
  let error = '', fase = 'carga', restaura;
  const original = console.error;
  console.error = (...a) => { if (!error) error = String(a[0]); original(...a); };
  try {
    const mapa = G.FZ_BOARDS[bi].id;
    exige(G.FZ_BOARDS.length === 11, 'revisar el reparto de mapas');
    nDi('RUTA INICIO ' + bi + ' ' + mapa);
    document.querySelector('.kt')?.remove();
    const pl = ['samurai','raijin','ryu','kitsune'].map(pj => ({
      name: G.PJ?.[pj] || pj, c: {pj, nick: pj}, kind: 'cpu', lvl: 1
    }));
    // Abrir como una partida real, incluido el ensayo de Metal. Tomar el
    // control de los turnos sólo al final, en lugar de entrar en modo foto.
    const ruta = G._fzRutaTV;
    try {
      G._fzRutaTV = true;
      await G._fzOpen(pl, 25, bi);
    } finally {
      G._fzRutaTV = ruta;
    }
    const S = G._fz(), A = G._fzA();
    exige(S && S.bi === bi && S.st && !S.st.dead && S.pl.length === 4, 'sin tablero');
    document.querySelectorAll('.fz-top,.fz-hud,.fz-rc').forEach(e => { e.style.display = ''; });
    S.st.orbOn = true;
    S.fastCpu = false;
    // A velocidad normal la aplicación espera una pulsación en «Seguir».
    // Conservar el plazo habitual de lectura solo para los avisos de CPU.
    // No aceptar elecciones de ruta, compras, tutoriales ni otros diálogos.
    const ritmo = G.FZ_RITMO, previo = ritmo.autoMs;
    ritmo.autoMs = function() {
      if (G._fz() !== S || S.pl[S.cur]?.kind !== 'cpu' || G.FZ_CURM || S.test)
        return previo.call(this);
      nDi('RUTA AVISO '+bi+' '+fase+' casilla='+S.pl[S.cur].pos);
      return 1900;
    };
    restaura = () => { ritmo.autoMs = previo; };
    S.ord = [0,1,2,3];
    A.placeAll();
    A.hud();
    await pausa(1800);
    const medir = async (nombre, nd, accion) => {
      fase = nombre + ' ' + nd;
      await cuadro();
      const dt = [], inicio = nReloj(), base = nPresentadas();
      let ultima = inicio, mayor = 0, vistas = base;
      let previo = inicio, id;
      const registrar = () => {
        const ahora = nReloj();
        const actual = nPresentadas();
        mayor = Math.max(mayor, ahora - ultima);
        if(actual !== vistas){ ultima = ahora; vistas = actual; }
        dt.push(ahora - previo);
        previo = ahora;
        id = requestAnimationFrame(registrar);
      };
      id = requestAnimationFrame(registrar);
      let r;
      try {
        r = await accion();
        await cuadro();
      } finally { cancelAnimationFrame(id); }
      const ms = previo - inicio;
      exige(!error && S === G._fz() && !S.st.dead && dt.length >= 10 && dt.every(x => x > 0 && Number.isFinite(x)), error || 'muestra incompleta');
      // Ritmo.swift informa también de la cadencia adaptativa y del coste de
      // Metal. El intervalo de RAF por sí solo no prueba presentación en TV.
      mayor = Math.max(mayor, previo - ultima);
      const entregadas = vistas - base;
      nDi('RUTA VIDEO '+bi+' '+fase+' presentadas='+entregadas+' hueco='+mayor.toFixed(1));
      exige(entregadas >= Math.max(3, dt.length * .2) && mayor < 1000, 'sin imagen nueva durante '+Math.round(mayor)+' ms');
      nTabla(ms / 1000);
      dt.sort((a,b) => a-b);
      const p = q => dt[Math.ceil(q * dt.length)-1].toFixed(1);
      nDi('RUTA FASE '+bi+' '+mapa+' '+fase+' cuadros='+dt.length+' ms='+Math.round(ms)+
          ' p50='+p(.5)+' p95='+p(.95)+' peor='+p(1)+' mas50='+dt.filter(x=>x>50).length+
          ' mas250='+dt.filter(x=>x>250).length);
      return r;
    };
    for (const nd of [1,2,3]) {
      const i = nd-1, p = S.pl[i];
      S.cur = S.who = i;
      A.hud();
      A.focus(i);
      await pausa(900);
      const {n,num} = await medir('dados', nd, () => G._fzRoll(i,nd));
      exige(num && Number.isInteger(n) && n > 0, 'tirada inválida');
      const inicio = p.sx.steps;
      await medir('avance', nd, () => G._fzWalk(i,n,num));
      const pasos = p.sx.steps - inicio;
      exige(pasos === n && !p.out && S.nodes[p.pos], 'recorrido incompleto '+pasos+'/'+n);
      nDi('RUTA PASOS '+bi+' '+nd+' '+pasos);
    }
    nDi('RUTA FIN '+bi+' '+mapa);
  } catch (e) {
    nDi('RUTA ROTA '+bi+' '+fase+' '+e+' '+String(e?.stack).slice(0,350));
  } finally { restaura?.(); console.error = original; }
})();
