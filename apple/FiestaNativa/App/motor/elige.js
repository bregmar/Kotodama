// «Elige tu personaje» en la tele: todos eligen a la vez, cada mando con su aro de color. Pedido de Mario, 2026-12-30.
// La cruceta o la palanca solo mueven el aro entre personajes. Aceptar elige; aceptar otra vez lo confirma. Con todos confirmados se enciende «¡Listo!» y cualquiera lo pulsa.
// Volver deshace el último paso propio o, si no hay ninguno, sale.
// Si hay menos mandos que personas, el mismo mando elige por la siguiente al terminar la anterior. Un mando de más entra con aceptar.
// fiesta.js lo llama al abrir la pantalla (enganche en Exportar/elige.py); devuelve true si la dibujó.
(() => {
const G = K.games = K.games || {}, L = (a, b) => window.KFJ && KFJ.en ? b : a;
const apretado = b => !!b && (b.pressed || b.value > .5), COLUMNAS = 10, PASO = 117;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const suena = k => {
  if(K.sfx?.on===false)return;
  const evento={tap:'elegir',select:'empezar',move:'mover',back:'volver',start:'empezar'}[k];
  if(evento&&window.sonInicio)window.sonInicio(evento,k==='move'?.28:k==='select'?.60:.79);
  else K.sfx?.[k]?.();
};
function acento(i,confirmado){
  const el=P.placas[i],z=el._p;
  if(P.calma)return;
  const luz=z.luz,ahora=performance.now(),selector=P;
  clearTimeout(z.duracion);
  const paso=()=>{
    if(P!==selector||!el.isConnected)return;
    const u=Math.min(1,(performance.now()-ahora)/(confirmado?620:420));
    luz.style.opacity=String(Math.sin(Math.PI*u));
    luz.style.transform='scale('+(.55+.67*u).toFixed(3)+')';
    if(u<1)z.duracion=setTimeout(paso,34);
  };
  paso();
}
const NIVEL = () => [L('Fácil', 'Easy'), 'Normal', L('Difícil', 'Hard')];
const TITULO = n => n > 1 ? L('Elijan su personaje', 'Choose your characters') : L('Elige tu personaje', 'Choose your character');
const DADO = '<svg viewBox="0 0 60 60"><rect x="8" y="8" width="44" height="44" rx="11" fill="#27304a"/><g fill="#fff"><circle cx="20" cy="20" r="4.5"/><circle cx="40" cy="20" r="4.5"/><circle cx="30" cy="30" r="4.5"/><circle cx="20" cy="40" r="4.5"/><circle cx="40" cy="40" r="4.5"/></g></svg>';
const PALOMA = '<svg viewBox="0 0 24 24"><path d="M4.500 12.500l5 5 10-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CPU = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 14v14" stroke="#7d88a3" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="12" r="7" fill="#ffb21f"/><rect x="16" y="28" width="68" height="54" rx="18" fill="#7d88a3"/><rect x="25" y="38" width="50" height="30" rx="12" fill="#27304a"/><circle cx="40" cy="53" r="6" fill="#8fe3ff"/><circle cx="60" cy="53" r="6" fill="#8fe3ff"/></svg>');
let P = null; // pantalla abierta

const remoto = gp => { const f = G.GP && G.GP.famOf; return !!f && f(gp) === 'sr'; };
// Primero los mandos y al final el control remoto: así el jugador 1 es quien tiene un mando en la mano.
const lista = () => { const g = [...navigator.getGamepads()].filter(Boolean); return g.filter(p => !remoto(p)).concat(g.filter(remoto)); };
const personas = () => P.x.slots.map((s, i) => s.kind === 'human' ? i : -1).filter(i => i >= 0);
// Las personas que maneja el mando número n: la suya y, si faltan mandos, las que le toquen después.
const suyas = n => { const H = personas(), m = Math.max(1, Math.min(P.mandos.length, H.length)); return n >= 0 && n < m ? H.filter((_, q) => q % m === n) : []; };
const activa = n => { const S = suyas(n); return S.find(i => P.paso[i] !== 2) ?? S[S.length - 1] ?? null; };
const id = i => P.x.slots[i].pid;
// Un personaje deja de estar libre cuando otro ya lo eligió, aunque todavía no lo confirme.
const libre = (i, u) => u === 'az' || !personas().some(j => j !== i && P.paso[j] && P.sobre[j] === u);

const pon = (e, x) => { if (e.textContent !== x) e.textContent = x; }, ve = (e, v) => { if (e.hidden === v) e.hidden = !v; }, clase = (e, c) => { if (e.className !== c) e.className = c; };
// Las piezas se crean una vez y aquí solo cambia lo distinto: rehacerlas en cada paso cuesta en la tele.
// Un solo pase por plaza. Al recorrer la rejilla con la palanca sólo se
// muestra la foto. No arrancamos otro renderizador ni cargamos esqueletos.
const reposo = z => {
  clearTimeout(z.espera); z.espera = null;
  if (z.tira) { z.tira.remove(); z.tira = null; z.foto.hidden = !z.pj; }
};
const muestra = (z, k) => {
  if (k === z.pj) return;
  reposo(z);clearTimeout(z.duracion);z.luz.style.opacity='0';z.pj = k;
  if (!k || P.calma || !G.FZ_DESPLAZA?.perfiles[k]) return;
  const yo = P;
  const viva = () => P === yo && z.pj === k && yo.x.ov.isConnected;
  const carga = z.espera = setTimeout(() => {
    if (!viva()) return;
    const marco = document.createElement('div'), tira = document.createElement('img');
    marco.className = 'el-viaje'; tira.alt = '';
    // Son 14 muestras de un ciclo, sin duplicar la pose de cierre. Conservar
    // el busto hasta tener la tira y usar un único reloj por selector.
    tira.addEventListener('load', () => {
      if (!viva() || z.espera !== carga || !tira.naturalWidth) return;
      marco.appendChild(tira); z.foto.parentNode.appendChild(marco);
      z.tira = marco; z.foto.hidden = true;
      z.inicio = performance.now(); z.cuadro = -1;
      if (yo.reloj == null) animar(yo);
    });
    tira.src = 'img/fiesta/viajes-tv/' + k + ('raijin ryu kappa tengu grulla fenix geisha kodama monje kitsune hakuryu'.split(' ').includes(k)?'-v3':k==='buda'?'-v2':'') + '.webp';
  }, 200);
};
function animar(selector) {
  selector.reloj = null;
  if (P !== selector || !selector.x.ov.isConnected) return;
  const ahora = performance.now();
  let sigue = false;
  for (const e of selector.placas) {
    const z = e._p;
    if (!z.tira) continue;
    sigue = true;
    const q = Math.floor((ahora - z.inicio) / 76) % 14;
    if (q === z.cuadro) continue;
    z.cuadro = q;
    z.tira.firstElementChild.style.transform = 'translateX(' + (-174 * q) + 'px)';
  }
  if (sigue) selector.reloj = setTimeout(() => animar(selector), 38);
}
const placa = i => {
  const s = P.x.slots[i], h = s.kind === 'human', p = h ? P.paso[i] || 0 : 0, u = P.sobre[i], k = h && u !== 'az' ? u.slice(3) : null, el = P.placas[i], z = el._p;
  clase(el, 'el-pl' + (h ? '' : ' cpu') + (p === 2 ? ' ya' : p ? ' casi' : '') + (h && !P.turno[i] && !p ? ' espera' : ''));
  const src = k ? G.FZ_SEL.bust(k) : h ? '' : CPU; muestra(z, k); ve(z.foto, !!src && !z.tira); ve(z.dado, !src);
  if (src && z.foto._s !== src) { z.foto._s = src; z.foto.src = src; z.foto.className = h ? '' : 'el-cpu'; }
  pon(z.num, h ? i + 1 + 'P' : 'CPU'); ve(z.ok, p === 2);
  pon(z.nom, h ? k ? P.x.PJ[k] : L('Al azar', 'Random') : s.kind === 'cpu' ? NIVEL()[s.lvl ?? 1] : L('Nadie', 'Nobody'));
  clase(z.nom, z.nom.textContent.length > 14 ? 'largo' : '');
  const viaje=h&&k&&G.FZ_HUELLAS?.ficha(k);
  const alias=h&&K.state.profiles[s.pid]?.aliasTV;
  if(alias)pon(z.num,i+1+'P · '+alias);
  z.num.classList.toggle('alias',!!alias);
  el.classList.toggle('beneficio',!!viaje);
  pon(z.tipo,viaje?viaje.nombre:'');
  pon(z.don,viaje?viaje.condicion:'');
  ve(z.don,!!viaje);ve(z.tipo,!!viaje);
  pon(z.est,!h?s.kind==='cpu'?L('Juega sola','Plays by itself'):'':p===2?L('Listo','Ready'):p?L('Confirma','Confirm'):P.turno[i]?L('Elige','Choose'):L('Espera','Up next'));

};
const pinta = () => {
  const H = personas(); P.turno = {}; P.mandos.forEach((_, n) => { const a = activa(n); if (a != null) P.turno[a] = true; });
  if (!P.mandos.length && H.length) P.turno[H.find(i => P.paso[i] !== 2) ?? H[0]] = true;
  const enc = {}, margen=P.cosas.length<=COLUMNAS?(COLUMNAS-P.cosas.length)*PASO/2:0;
  for (let i = 0; i < 4; i++) {
    placa(i); const a = P.aros[i], v = H.includes(i) && !!(P.turno[i] || P.paso[i]); ve(a, v); if (!v) continue;
    // Varios aros en la misma tarjeta: cada uno un poco más adentro, todos a la vista.
    const q = P.cosas.indexOf(P.sobre[i]), m = enc[q] = (enc[q] ?? -1) + 1, t = 'translate(' + (margen+(q % COLUMNAS) * PASO) + 'px,' + Math.floor(q / COLUMNAS) * PASO + 'px) scale(' + (1 - m * .13) + ')';
    if (a._t !== t) { a._t = t; a.style.transform = t; } clase(a, 'el-aro a' + i + (P.paso[i] ? ' ya' : ''));
  }
  P.cosas.forEach((u, q) => { const t = u !== 'az' && H.some(j => P.paso[j] && P.sobre[j] === u), e = P.fichas[q]; if (e._u !== t) { e._u = t; e.classList.toggle('usada', t); } });
  const todos = H.length > 0 && H.every(i => P.paso[i] === 2);
  if (todos && !P.todos) P.desde = performance.now();
  if (todos !== P.todos) { P.todos = todos; P.listo.classList.toggle('si', todos); }
  pon(P.titulo, todos ? L('¡Todos listos!', 'Everyone is ready!') : TITULO(H.length));
};

const guarda = i => { P.x.chosen[id(i)] = P.sobre[i]; P.x.rz[id(i)] = false; };
const niega = i => { try { G.FZK.tone(220, 0, .12, 'triangle', .05, 180); } catch (e) {} const b = P.aros[i].firstChild; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };
const acepta = i => {
  if (P.paso[i] === 2) return;
  if (P.paso[i] === 1) { P.paso[i] = 2; P.x.ready[id(i)] = true; guarda(i); suena('select'); acento(i,true); try { K.VOZ && K.VOZ.say(P.sobre[i].slice(3), 'elige', { cut: true }); } catch (e) {} pinta(); return; }
  if (P.sobre[i] === 'az') { const S = P.cosas.filter(c => c !== 'az' && libre(i, c)); if (!S.length) return niega(i); P.sobre[i] = S[Math.floor(Math.random() * S.length)]; }
  if (!libre(i, P.sobre[i])) return niega(i);
  P.paso[i] = 1; suena('tap'); pinta(); acento(i,false);
};
const deshace = i => { P.paso[i] = 0; P.x.ready[id(i)] = false; suena('back'); pinta(); };
const mueve = (i, dx, dy) => {
  if (P.paso[i] === 2) return; const n = P.cosas.length, q = P.cosas.indexOf(P.sobre[i]), f = Math.floor(q / COLUMNAS), F = Math.ceil(n / COLUMNAS); let r = q;
  if (dx) { const a = f * COLUMNAS, w = Math.min(COLUMNAS, n - a); r = a + (q - a + dx + w) % w; } else { const g = (f + dy + F) % F; r = Math.min(n - 1, g * COLUMNAS + q % COLUMNAS); }
  if (r === q) return; P.paso[i] = 0; P.sobre[i] = P.cosas[r]; suena('move'); pinta();
};
// Un mando de más: entra como persona en el primer lugar que tenía la compu.
const entra = () => { const s = P.x.slots, i = s.findIndex(z => z.kind !== 'human'); if (i < 0) return; const usados = s.filter(z => z.kind === 'human').map(z => z.pid), pid = K.order().find(p => !usados.includes(p) && K.state.profiles[p]); if (!pid) return; s[i] = { kind: 'human', pid }; P.x.ready[pid] = false; P.paso[i] = 0; P.sobre[i] = P.cosas.find((u, q) => q && libre(i, u)) || 'az'; suena('select'); pinta(); };
const nivel = () => { const C = P.x.slots.filter(s => s.kind === 'cpu'); if (!C.length) return; const v = ((C[0].lvl ?? 1) + 1) % 3; P.x.slots.forEach((s, i) => { if (s.kind === 'cpu') { s.lvl = v; P.x.LV0[i] = v; } }); P.x.saveLv(); suena('move'); pinta(); };
const cierra = () => { clearTimeout(P.reloj); P.placas.forEach(e => reposo(e._p)); P.x.ov.classList.remove('el-on','con-viaje'); P = null; };
const sale = () => { const x = P.x; cierra(); suena('back'); x.salir(); };
const sigue = () => { const x = P.x, A = {}; lista().forEach((g, n) => { A[g.index] = n; }); G.FZ_ASIENTO = A; suena('start'); cierra(); x.seguir(); };

const manda = (gp, k, now) => {
  const yo = P; if (!yo.x.ov.isConnected) { cierra(); return false; }
  const M = lista(); if (M.length !== yo.mandos.length || M.some((g, n) => g.index !== yo.mandos[n])) { yo.mandos = M.map(g => g.index); pinta(); }
  // Lo que ya venía apretado al abrir la pantalla no cuenta.
  const B = gp.buttons, A = gp.axes, c = yo.st[gp.index] || (yo.st[gp.index] = { h: Array.from(B, apretado), nav: '*', t: 0 });
  const toca = j => { const p = apretado(B[j]), a = c.h[j]; c.h[j] = p; return p && !a; };
  let x = A[0] || 0, y = A[1] || 0; if (apretado(B[14])) x = -1; if (apretado(B[15])) x = 1; if (apretado(B[12])) y = -1; if (apretado(B[13])) y = 1;
  const d = Math.max(Math.abs(x), Math.abs(y)) > .55 ? Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)] : null, eA = toca(0), eB = toca(1), eX = toca(2), eY = toca(3), eM = toca(9);
  const n = yo.mandos.indexOf(gp.index), i = activa(n);
  if (i == null) { if (yo.todos && eM) sigue(); else if (eA) entra(); else if (eB) sale(); return true; }
  if (!d) c.nav = null; else if (c.nav !== '*') { const w = d.join(), nuevo = c.nav !== w; if (nuevo || now - c.t > 130) { c.t = nuevo ? now + 210 : now; c.nav = w; mueve(i, d[0], d[1]); } }
  // «¡Listo!» espera un instante: el toque que confirmó al último no debe pasar de largo.
  if (eA || eM) { if (!yo.todos) acepta(i); else if (performance.now() - yo.desde > 400) sigue(); return true; }
  if (eB) { const S = suyas(n).filter(j => yo.paso[j]); if (S.length) deshace(S[S.length - 1]); else sale(); return true; }
  if (eX || eY) nivel(); return true;
};
const antes = G.GP_SEL; G.GP_SEL = (gp, k, now) => P ? manda(gp, k, now) : antes ? antes(gp, k, now) : false;

G.FZ_ELIGE = x => {
  if (!G.FZ_SEL || !G.FZ_SEL.bust || x.slots.some(s => s.dev)) return false;
  P = { x, calma: window.matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.kFzMonturas === '0' || localStorage.kFzPaso === '0', st: {}, paso: {}, sobre: {}, turno: {}, todos: false, desde: 0, mandos: lista().map(g => g.index) }; const H = personas();
  P.cosas = ['az', ...x.opens(K.state.profiles[id(H[0])]).filter(k => x.PJ[k]).map(k => 'pj:' + k)];
  H.forEach((i, n) => { const p = id(i), u = x.chosen[p]; x.ready[p] = false; P.sobre[i] = u && x.rz[p] === false && P.cosas.includes(u) ? u : P.cosas[Math.min(n + 1, P.cosas.length - 1)]; });
  const viaje=!!G.FZ_HUELLAS?.texto('neko');
  x.ov.classList.add('el-on');x.ov.classList.toggle('con-viaje',viaje);
  const margen=P.cosas.length<=COLUMNAS?(COLUMNAS-P.cosas.length)*PASO/2:0;
  x.ov.classList.toggle('pocos',P.cosas.length<=7);
  x.ov.innerHTML = '<img class="el-noche" src="img/tele/sala.webp" alt=""><h2 class="el-t"></h2><div class="el-rej">' + P.cosas.map((u, q) => '<button class="el-f" style="left:' + (margen+(q % COLUMNAS) * PASO) + 'px;top:' + Math.floor(q / COLUMNAS) * PASO + 'px">' + (u === 'az' ? DADO : '<img src="' + G.FZ_SEL.bust(u.slice(3)) + '" alt="' + esc(x.PJ[u.slice(3)]) + '">') + '</button>').join('')
    + [0, 1, 2, 3].map(i => '<div class="el-aro a' + i + '" style="--c:' + x.COLS[i] + '" hidden><b>' + (i + 1) + 'P</b></div>').join('') + '</div><div class="el-pls">'
    + [0, 1, 2, 3].map(i => '<div class="el-pl" style="--c:' + x.COLS[i] + '"><img class="el-chispa" src="img/tele/destello.webp" alt=""><div class="el-foto"><img alt="" hidden><div class="el-dado">' + DADO + '</div></div><b class="el-num"></b><strong></strong><div class="el-tipo"></div><div class="el-premio"></div><span><i hidden>' + PALOMA + '</i><u></u></span></div>').join('')
    + '</div>' + (viaje ? '<div class="el-regla">'+esc(G.FZ_HUELLAS.regla())+'</div>' : '')
    + '<button id="ok" class="el-listo" tabindex="-1">' + L('¡Listo!', 'Ready!') + '</button>';
  const $$ = s => [...x.ov.querySelectorAll(s)]; P.titulo = $$('.el-t')[0]; P.listo = $$('#ok')[0]; P.fichas = $$('.el-f'); P.aros = $$('.el-aro'); P.placas = $$('.el-pl');
  P.placas.forEach(e => { const z = s => e.querySelector(s); e._p = { luz:z('.el-chispa'),foto: z('.el-foto img'), dado: z('.el-dado'), num: z('.el-num'), nom: z('strong'), tipo:z('.el-tipo'),don:z('.el-premio'), est: z('u'), ok: z('i') }; });
  // Con el dedo o el ratón (iPad): elige la primera persona que falte.
  P.fichas.forEach((f, q) => { f.onclick = () => { const i = P ? personas().find(j => P.paso[j] !== 2) : null; if (i == null) return; if (P.sobre[i] !== P.cosas[q]) { P.sobre[i] = P.cosas[q]; P.paso[i] = 0; } acepta(i); }; });
  P.placas.forEach((e, i) => { e.onclick = () => { if (!P) return; if (P.x.slots[i].kind !== 'human') nivel(); else if (P.paso[i] === 1) acepta(i); else if (P.paso[i]) deshace(i); }; });
  P.listo.onclick = () => { if (P && P.todos) sigue(); };
  pinta(); return true;
};
// Ayuda de abajo: qué hace cada botón ahora mismo.
G.FZ_ELIGE.barra = () => { if (!P) return null; const H = personas(), a = P.todos ? L('¡Listo!', 'Ready!') : H.some(i => P.paso[i] === 1) ? L('Confirmar', 'Confirm') : L('Elegir', 'Choose');
  return [[[0], a], [[1], H.some(i => P.paso[i]) ? L('Cambiar', 'Change') : L('Volver', 'Back')], ...(P.x.slots.some(s => s.kind === 'cpu') ? [[[3], L('Nivel de la compu', 'CPU level')]] : [])]; };
// Para las pruebas automáticas: elige y confirma por todos, y sigue.
G.FZ_ELIGE.prueba = () => { if (!P) return false; personas().forEach(i => { while (P.paso[i] !== 2) { if (!libre(i, P.sobre[i])) P.sobre[i] = 'az'; acepta(i); } }); sigue(); return true; };
})();
