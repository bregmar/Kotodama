// Apuesta del duelo (casilla VS) en la tele: los dos apuestan a la vez y cada botón de colores del mando vale una cantidad. Pedido de Mario, 2026-12-30.
// Todos miran la misma pantalla: al pulsar solo se ve «¡Apuesta lista!», nunca cuánto. Las cantidades se descubren después, en el aviso del duelo.
// El lugar del botón manda (izquierda 5, arriba 10, derecha 15, abajo 20), así vale igual en Nintendo, PlayStation y Xbox. Con el control remoto, los lados del aro.
// fiesta.js lo llama en vsSpace (enganche en Exportar/apuesta.py) y espera las dos cantidades.
(() => {
const G = K.games = K.games || {}, L = (a, b) => window.KFJ && KFJ.en ? b : a;
const VALE = { L: 5, U: 10, R: 15, D: 20 }, LADOS = ['L', 'U', 'R', 'D'];
const LETRA = { 0: 'R', 1: 'D', 2: 'U', 3: 'L' }, LUGAR = { 0: 'D', 1: 'R', 2: 'L', 3: 'U' }, CRUZ = { 12: 'U', 13: 'D', 14: 'L', 15: 'R' }; // Nintendo llega por letra; los demás, por lugar
const apretado = b => !!b && (b.pressed || b.value > .5), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const flecha = p => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#27304a"/><path d="M30 15l14 20H16z" fill="#fff" transform="rotate(' + { U: 0, R: 90, D: 180, L: 270 }[p] + ' 30 30)"/></svg>';
const dibujo = (p, f) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(f === 'sr' ? flecha(p) : G.FZ_GPSVG.pos(p, f));
const PALOMA = '<svg viewBox="0 0 24 24"><path d="M4.500 12.500l5 5 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let P = null;
// Una sola salida para respuesta, sustitución o cierre de la partida.
// null cancela el encuentro, mientras que [0,0] sí juega un duelo sin coste.
function termina(p, confirmar=false) {
  if (!p || p !== P) return;
  P = null;
  clearTimeout(p.timer);
  for(const id of p.pendientes)clearTimeout(id);
  const valido=confirmar && p.o.isConnected;
  p.o.remove();
  p.fin(valido ? p.duo.map(j=>p.val[j]) : null);
}
// Un mando compartido sólo puede confirmar una vez por pulsación. También
// protege contra el botón de continuar del panel anterior y una reconexión.
const bloqueado=()=>window.kOculta||document.hidden||window.kPause?.paused||G.FZ_MANDO?.busy?.();
const mandos = () => [...navigator.getGamepads()].filter(Boolean);
function cambioMandos(p){
  const n=navigator.getGamepads().length;
  if(n===p.nm)return;
  // Releer los botones antes de aceptar la primera elección de un mando
  // que recupera su plaza. La apuesta confirmada se guarda por jugador.
  p.nm=n; p.st={};
  pintaMandos(); estado();
}
// De quién es cada mando. Si alguien del duelo no tiene mando propio, sus pulsaciones llegan desde el del otro, por turnos.
const dueno = k => {
  const M = mandos(), con = M.map((g, n) => G.GP.playerOf(n)), i = con[k], falta = P.duo.filter(j => P.humano(j) && P.val[j] == null); if (P.duo.includes(i) && falta.includes(i)) return i;
  const sin = falta.filter(j => !con.includes(j)); if (!sin.length) return null; return P.duo.includes(i) || !P.duo.some(j => con.includes(j)) ? sin[0] : null;
};
const familia = j => { const M = mandos(), n = M.findIndex((g, k) => G.GP.playerOf(k) === j), g = M[n] || M.find((g, k) => P.duo.includes(G.GP.playerOf(k))) || M[0]; return g ? G.GP.famOf(g) : 'xb'; };
const pintaMandos = () => P.duo.forEach(j => { const f = familia(j), c = P.caja[j]; if (c._f === f) return; c._f = f; LADOS.forEach(p => { const b = c.querySelector('.ap-' + p + ' .ap-b'); if (b) b.src = dibujo(p, f); }); });
function estado(){
  const p=P, M=mandos(), con=M.map((g,n)=>G.GP.playerOf(n));
  const pendientes=p.duo.filter(j=>p.humano(j)&&p.val[j]==null);
  const compartido=pendientes.some(j=>!con.includes(j));
  const primero=pendientes.find(j=>con.includes(j))??pendientes[0];
  for(const j of p.duo){
    const c=p.caja[j], listo=p.val[j]!=null, e=c.querySelector('.ap-e');
    c.classList.toggle('ya',listo);
    let texto;
    if(listo)texto=p.signos?L('¡Ya eligió!','Locked in!'):L('¡Listo!','Ready!');
    else if(!p.humano(j))texto=L('Pensando…','Thinking…');
    else if(!M.length)texto=L('Conecta un mando','Connect a controller');
    else if(compartido&&j!==primero)texto=L('Espera tu turno','Up next');
    else if(compartido)texto=L('Tu turno · Pulsa un botón','Your turn · Press a button');
    else texto=L('Pulsa un botón','Press a button');
    if(e.textContent!==texto)e.textContent=texto;
  }
}
const pone = (j, v) => { if (!P || P.val[j] != null) return; const p = P; p.val[j] = v; try { v && K.sfx.select(); } catch (e) {} estado();
  if (p.duo.every(q => p.val[q] != null)) { clearTimeout(p.timer); if(p.reloj)p.reloj.hidden = true;
    p.timer=setTimeout(()=>termina(p,true),900);
  }
};
// Con x.signos (Rivalidad legendaria) no se apuesta: izquierda, arriba y derecha son los tres signos y el valor es 1, 2 o 3.
const SIGNO = { L: 1, U: 2, R: 3 };
const elige = (j, lado) => {
  const p=P;
  if(!p||bloqueado()||performance.now()-p.t0<450||p.val[j]!=null||!p.humano(j))return;
  // El límite sólo se aplica al juego de los tres signos.
  if(p.signos&&p.ms<=Math.min(250,performance.now()-p.ultima)){agotado(p);return}
  const v = P.signos ? SIGNO[lado] : VALE[lado]; if (!v) return; if (!P.signos && P.fichas(j) < v) { try { G.FZK.tone(220, 0, .12, 'triangle', .05, 180); } catch (e) {} return; } pone(j, v); };

// Sólo Rivalidad legendaria tiene un plazo. En la casilla VS esperamos
// ambas decisiones incluso si alguien desconecta el mando o pausa el juego.
function agotado(p){
  if(p!==P||!p.signos)return;
  clearTimeout(p.timer);
  for(const j of p.duo)if(p.val[j]==null)pone(j,1+Math.floor(Math.random()*3));
}
function cuenta(p) {
  if (P !== p || p.duo.every(j => p.val[j] != null)) return;
  if (!p.o.isConnected) return termina(p);
  if(!p.signos){
    // Sin llamadas de mando cuando se desconectan todos. Limpiar el panel
    // al salir y mostrar a quién le toca aunque falte un control.
    cambioMandos(p);
    p.timer=setTimeout(()=>cuenta(p),500);
    return;
  }
  const ahora = performance.now(), dt = Math.min(250, ahora - p.ultima);
  p.ultima = ahora;
  if (!bloqueado()) p.ms -= dt;
  const seg = Math.max(0, Math.ceil(p.ms / 1000));
  if (seg !== p.seg) {
    p.seg = seg;
    p.reloj.textContent = seg + ' s';
    p.reloj.classList.toggle('ap-prisa',seg <= 3);
  }
  if (seg) p.timer = setTimeout(() => cuenta(p),100);
  else agotado(p);
}
const manda = (gp, k) => {
  if (!P.o.isConnected) { termina(P); return false; }
  const f=G.GP.famOf(gp),B=gp.buttons,T=f==='sr'?CRUZ:f==='ns'?LETRA:LUGAR;
  cambioMandos(P);
  const pulsos=P.st[gp.index],nombre=gp.id||f;
  let bits=0;
  for(let i=0;i<4;i++){
    const b=f==='sr'?i+12:i;
    if(apretado(B[b]))bits|=1<<i;
  }
  // No generar un pulso al abrir, reconectar o volver de una interrupción.
  const previo=pulsos?.nombre===nombre?pulsos.bits:bits;
  if(!pulsos||pulsos.nombre!==nombre)P.st[gp.index]={nombre,bits};
  else pulsos.bits=bits;
  if(bloqueado()||apretado(B[8])||apretado(B[9]))return false;
  if(!pulsos||pulsos.nombre!==nombre){pintaMandos();estado();}
  if(!bits||previo||bits&(bits-1)||performance.now()-P.t0<450)return true;
  const j=dueno(k);
  if(j!=null)elige(j,T[(f==='sr'?12:0)+(bits===1?0:bits===2?1:bits===4?2:3)]);
  return true;
};
const antes = G.GP_SEL; G.GP_SEL = (gp, k, now) => P ? manda(gp, k) : antes ? antes(gp, k, now) : false;

G.FZ_APUESTA = x => new Promise(fin => {
  termina(P);
  const raiz = document.querySelector('#fzov');
  if (!raiz) { fin(null); return; }
  // Si uno no llega a la apuesta mínima no hay elección posible para
  // ninguno. El tablero anuncia directamente el duelo amistoso.
  if(!x.signos&&x.duo.some(j=>x.fichas(j)<VALE.L)){fin([0,0]);return;}
  const o = document.createElement('div'); o.className = 'ap-ov' + (x.signos ? ' ap-signos' : ' ap-monedas'); o.setAttribute('role', 'dialog');
  o.innerHTML = '<h2>' + (x.signos ? L('Rivalidad legendaria: elijan en secreto', 'Legendary rivalry: choose in secret') : L('¡Duelo! Apuesten en secreto', 'Duel! Place your secret bets')) + '</h2>' + x.duo.map((j, n) => '<section class="ap-c c' + n + '" style="--c:' + x.col(j) + '"><img class="ap-f" src="' + esc(x.cara(j)) + '" alt=""><strong>' + esc(x.nombre(j)) + '</strong><small>' + (x.signos ? L('Pulsa solo un botón de tu control', 'Press one button on your controller') : L('Tiene ', 'Has ') + x.fichas(j) + L(' fichas', ' coins')) + '</small><div class="ap-opciones">'
    + LADOS.filter(p => !x.signos || SIGNO[p]).map(p => '<button tabindex="-1" class="ap-v ap-' + p + (!x.signos && x.fichas(j) < VALE[p] ? ' no' : '') + '" data-p="' + p + '"><img class="ap-b" alt="">' + (x.signos ? '<b class="ap-s' + SIGNO[p] + '">' + x.signos[SIGNO[p] - 1].svg + '</b><u>' + esc(x.signos[SIGNO[p] - 1].n) + '</u>' : '<b>' + VALE[p] + '</b>') + '</button>').join('') + '</div><div class="ap-ok">' + PALOMA + '</div><span class="ap-e"></span></section>').join('') + (x.signos ? '<p class="ap-reglas">' + [0, 1, 2].map(k => '<span><b class="ap-s' + (k + 1) + '">' + x.signos[k].svg + '</b>' + esc(x.signos[k].n) + L(' vence a ', ' beats ') + esc(x.signos[(k + 1) % 3].n) + '</span>').join('') + '</p>' : '<p>' + L('Elijan los dos. Se juega por la apuesta más baja.', 'Both players must choose. The lower bet counts.') + '</p>');
  raiz.appendChild(o); const p = P = { ...x, o, fin, pendientes: [], st: {}, val: {}, caja: {}, t0: performance.now(), nm: navigator.getGamepads().length };
  x.duo.forEach((j, n) => { const c = P.caja[j] = o.querySelector('.c' + n); c.querySelectorAll('.ap-v').forEach(b => { b.onclick = () => { if (P === p && o.isConnected && P.humano(j) && P.val[j] == null) elige(j, b.dataset.p); }; }); });
  if(p.signos){
    p.reloj = document.createElement('div');
    p.reloj.className = 'ap-tiempo'; p.reloj.setAttribute('role','timer'); o.appendChild(p.reloj);
    p.ultima = p.t0;
    p.ms = mandos().length < x.duo.filter(x.humano).length ? 18000 : 12000;
  }
  cuenta(P);
  pintaMandos(); estado(); try { K.sfx.tap(); } catch (e) {}
  x.duo.forEach(j => {
    if (x.humano(j)) return;
    p.pendientes.push(setTimeout(async ()=>{
      if (P !== p || p.val[j] != null) return;
      if (!o.isConnected) return termina(p);
      const v=await x.compu(j);
      if (P !== p) return;
      if (!o.isConnected) return termina(p);
      pone(j,Math.min(20,v));
    },900+Math.random()*900));
  });
});
// Para las pruebas automáticas.
G.FZ_APUESTA.prueba = () => { if (!P) return false; P.duo.forEach(j => P && P.val[j] == null && pone(j, P.signos ? 1 : VALE.L)); return true; };
})();
