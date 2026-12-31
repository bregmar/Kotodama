// fiesta-equipos.js — minijuegos por equipos de la Fiesta: 2 contra 2 y 3 contra 1 (pedido de Mario, 2026-12-20:
// «no hemos agregado ningún minijuego de 2vs2 ni 3vs1»). Al final de cada ronda, como en las fiestas de consola, a veces
// toca minijuego de todos contra todos y a veces por equipos. Los equipos salen del color de la casilla donde está
// cada quien: los de casilla roja juntos, los de casilla azul juntos; los que están en otra casilla caen al azar.
// En 3 contra 1, el solitario es quien quedó en el color que nadie más tiene (si no hay, al azar).
// Con 3 jugadores también hay «2 contra 1» (usa los minijuegos de 3 contra 1). Con 2 jugadores no hay equipos.
//   G.FZ_TEAM = { clave: { n, d, sz:['2v2'] | ['3v1','2v1'], how(k, pl, S0), run(S0) → { win: 0|1|-1 } } }
//   S0.teams = [[índices del equipo 0], [índices del equipo 1]]  (en 3 contra 1, el equipo 1 es el solitario)
//   G.FZ_EQ.plan(S) → { mode, teams, cols, k } o null · announce(tp, x) → pantalla «2 contra 2» · sim(pl, teams) → 0|1
// localStorage.kFzEq = '0' apaga los minijuegos por equipos (vuelve a ser todos contra todos siempre).
(() => {
const G = K.games = K.games || {};
const TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tone = (...a) => { try { G.FZK?.tone(...a); } catch (e) { } };
const RED = '#ff4d6d', BLUE = '#3d8bff';
const SIDE = [{ c: RED, kj: '赤', nm: 'Rojo' }, { c: BLUE, kj: '青', nm: 'Azul' }];
// Retratos de los modelos de Fiesta renderizados sin suelo ni fondo. Sólo
// descargamos los de esta ronda como respaldo del estudio compartido.
const retratos = new Set('buda fenix geisha grulla hakuryu inoshishi kappa kitsune kodama komaa komaun monje neko raijin ryu samurai tanuki tengu zumian'.split(' '));
const retrato = (c, j, x) => {
  const pj = c && c.pj, propio = retratos.has(pj);
  const src = x.cutImg(c);
  const respaldo = propio ? pj === 'tanuki' ? 'img/fiesta/pj/tanuki-cut.webp' : 'img/fiesta/pj-busto/' + pj + '.webp' : x.img(c);
  return `<div class="fq-pic" style="--j:${j}"><img src="${esc(src)}" data-respaldo="${esc(respaldo)}" alt=""></div>`;
};
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const keysFor = (mode) => Object.keys(TEAM).filter(k => TEAM[k] && TEAM[k].run && (TEAM[k].sz || []).includes(mode));
const label = (mode) => mode === '2v2' ? '2 CONTRA 2' : mode === '3v1' ? '3 CONTRA 1' : mode === '2v1' ? '2 CONTRA 1' : 'EQUIPOS';
// color de la casilla: 0 roja, 1 azul (y cruce/salida), null = otra (se reparte al azar)
const tileSide = (S, p) => { const t = S.nodes && S.nodes[p.pos] && S.nodes[p.pos].k; return t === 'red' ? 0 : t === 'blue' || t === 'jct' || t === 'start' ? 1 : null; };
const split = (S, mode) => { const n = S.pl.length, sd = S.pl.map(p => tileSide(S, p));
  if (mode === '2v2') { // rojos primero, luego los de otra casilla (al azar), luego azules
    const o = S.pl.map((p, i) => i).sort((a, b) => ((sd[a] ?? .5) - (sd[b] ?? .5)) || (Math.random() - .5)); const A = o.slice(0, 2), B = o.slice(2);
    return { teams: [A, B], cols: [0, 1] }; }
  // 3 contra 1 (o 2 contra 1): el solitario es el único de su color, si lo hay
  const reds = S.pl.map((p, i) => i).filter(i => sd[i] === 0), blues = S.pl.map((p, i) => i).filter(i => sd[i] === 1);
  let solo, sc; if (reds.length === 1) { solo = reds[0]; sc = 0; } else if (blues.length === 1 && reds.length !== 1) { solo = blues[0]; sc = 1; } else { solo = Math.floor(Math.random() * n); sc = sd[solo] ?? (Math.random() < .5 ? 0 : 1); }
  return { teams: [S.pl.map((p, i) => i).filter(i => i !== solo), [solo]], cols: [1 - sc, sc] }; };
// Guardar solo datos del sorteo. Las versiones anteriores no tenían este campo.
const rotacion = s => {
  const tbag = {}, tcuando = {};
  for (const mode of modeFor(s.pl.length)) {
    const ks = keysFor(mode), bolsa = s.tbag?.[mode];
    if (Array.isArray(bolsa)) tbag[mode] = [...new Set(bolsa.filter(k => ks.includes(k)))];
    for (const k of ks) {
      const ronda = s.tcuando?.[k];
      if (Number.isInteger(ronda) && ronda > 0 && ronda <= s.round) tcuando[k] = ronda;
    }
  }
  return { tbag, tcuando, lastTeam:s.lastTeam, lastMode:s.lastMode };
};
// Dar una vuelta completa a cada modalidad. Un juego de equipo descansa
// diez rondas entre apariciones, incluso si se cierra y se reanuda la app.
const pickKey = (S, mode) => {
  const ks = keysFor(mode);
  if (!ks.length) return null;
  const bolsas = S.tbag ||= {}, cuando = S.tcuando ||= {};
  if (!bolsas[mode]?.length) bolsas[mode] = shuffle(ks);
  const bolsa = bolsas[mode];
  for (let i = bolsa.length - 1; i >= 0; --i) {
    const k = bolsa[i];
    if (cuando[k] && S.round - cuando[k] < 10) continue;
    if (k === S.lastTeam && bolsa.length > 1) continue;
    bolsa.splice(i,1);
    cuando[k] = S.round;
    return k;
  }
  return null;
};
const modeFor = (n) => n === 4 ? ['2v2', '3v1'] : n === 3 ? ['2v1'] : [];
const EQ = G.FZ_EQ = {
  rotacion,
  on: () => localStorage.kFzEq !== '0', label, SIDE, keysFor,
  // ¿qué toca esta ronda? Con 4: mitad todos contra todos, un cuarto 2 contra 2 y un cuarto 3 contra 1. Con 3: un tercio 2 contra 1.
  plan: (S) => { if (!EQ.on() || !S || !S.pl) return null; const n = S.pl.length, ms = modeFor(n); if (!ms.length) return null;
    const r = Math.random(); let mode = null; if (n === 4) mode = r < .25 ? '2v2' : r < .5 ? '3v1' : null; else mode = r < .34 ? '2v1' : null;
    if (S.lastMode && S.lastMode === mode && Math.random() < .5) mode = null; // que no se repita tanto el mismo tipo
    // Si en el formato elegido ya jugaron todos, aprovechar el otro
    // antes de volver al sorteo de todos contra todos.
    if (mode) for (const m of [mode, ...ms.filter(x => x !== mode)]) {
      const k = pickKey(S,m);
      if (k) {
        S.lastMode = m;
        return Object.assign({ mode:m, k }, split(S,m));
      }
    }
    S.lastMode = null;
    return null;
  },
  // prueba: forzar un minijuego de equipos con los jugadores que haya
  force: (S, k) => { const M = TEAM[k]; if (!M || !S) return null; const n = S.pl.length; let mode = (M.sz || [])[0]; if (n === 3 && (M.sz || []).includes('2v1')) mode = '2v1';
    if (n < 3 || (mode === '2v2' && n !== 4) || (mode === '3v1' && n !== 4)) { /* con menos jugadores se arma lo que se pueda */ const t = n >= 2 ? [S.pl.map((p, i) => i).slice(0, Math.ceil(n / 2)), S.pl.map((p, i) => i).slice(Math.ceil(n / 2))] : [[0], []]; return { mode, k, teams: t, cols: [0, 1] }; }
    return Object.assign({ mode, k }, split(S, mode)); },
  name: (S, tp, t) => tp.teams[t].length === 1 ? S.pl[tp.teams[t][0]].name : 'Equipo ' + SIDE[tp.cols[t]].nm,
  col: (tp, t) => SIDE[tp.cols[t]].c,
  // si todos son compu y se salta: gana el equipo más fuerte (con su poquito de suerte)
  sim: (pl, teams) => { const f = (t) => t.reduce((s, i) => s + [.6, 1, 1.6][pl[i].kind === 'human' ? 1 : (pl[i].lvl ?? 1)], 0) / Math.max(1, t.length) * (t.length === 1 ? 1.05 : 1);
    const a = f(teams[0]) * (.6 + Math.random() * .8), b = f(teams[1]) * (.6 + Math.random() * .8); return a >= b ? 0 : 1; },
  // pantalla de anuncio: dos mitades del color de cada equipo, retratos y «2 VS 2» dorado
  announce: (S, tp, x) => new Promise(res => { const o = document.createElement('div'); o.className = 'fq-ov';
    const sideH = (t) => { const ids = tp.teams[t], c = SIDE[tp.cols[t]], solo = ids.length === 1;
      return `<div class="fq-side fq-s${t}" style="--c:${c.c}"><div class="fq-kj">${solo ? '独' : c.kj}</div><div class="fq-strk">${Array.from({ length: 12 }, () => `<i style="top:${(Math.random() * 100).toFixed(1)}%;width:${(20 + Math.random() * 40).toFixed(0)}%;--d:${(Math.random() * .6).toFixed(2)}s"></i>`).join('')}</div>
        <div class="fq-pics n${ids.length}">${ids.map((i, j) => retrato(S.pl[i].c, j, x)).join('')}</div>
        <div class="fq-nm"><b>${esc(solo ? 'Contra todos' : 'Equipo ' + c.nm)}</b><small>${solo ? esc(S.pl[ids[0]].name) + ' va solo' : ids.map(i => esc(S.pl[i].name)).join(' y ')}</small></div></div>`; };
    const nums = tp.teams.map(t => t.length);
    o.innerHTML = `<div class="fq-bg"></div>${sideH(0)}${sideH(1)}<div class="fq-slash"></div>
      <div class="fq-vs"><span>${nums[0]}</span><em>VS</em><span>${nums[1]}</span></div>
      <div class="fq-title"><b>¡Minijuego por equipos!</b><small>${tp.mode === '2v2' ? 'Los de casilla roja contra los de casilla azul' : 'Uno solo contra todos los demás'}</small></div>`;
    // Un dispositivo sin conexión puede tener aún sólo el busto de selección.
    o.querySelectorAll('.fq-pic img').forEach(img => {
      img.onerror = () => {
        img.onerror = () => { img.hidden = true; };
        img.parentNode.classList.add('fq-busto');
        img.src = img.dataset.respaldo;
      };
    });
    document.body.appendChild(o);
    let despedir;
    try { despedir = G.FZ_RES?.desafio?.(o, tp.teams.map(ids => ids.map(i => S.pl[i]))); }
    catch (_) { /* Se conservan las siluetas si no se puede abrir el estudio. */ }
    try { const C = G.KCINE && G.KCINE.SND; if (C) { C.whoosh(0, .4, .2); C.rise(.05, .5); C.clash(.55); C.taiko(.55, .5); C.taiko(.95, .3); } else { tone(196, 0, .4, 'sawtooth', .05, 392); tone(98, .5, .5, 'sine', .25, 50); } } catch (e) { }
    const human = S.pl.some(p => p.kind === 'human'); let done = false; const t0 = performance.now();
    const go = () => { if (done || performance.now() - t0 < 700) return; done = true; despedir?.(); o.classList.add('out'); try { G.KCINE && G.KCINE.SND && G.KCINE.SND.back(0); } catch (e) { } setTimeout(() => o.remove(), 520); setTimeout(res, 300); };
    if (human) setTimeout(() => { if (done) return; const b = document.createElement('button'); b.className = 'btn kc-go fzq-go fq-go'; b.id = 'ok'; b.innerHTML = '<span>Seguir</span><i aria-hidden="true"></i>'; b.onclick = (e) => { e.stopPropagation(); go(); }; o.appendChild(b);
      const RT = G.FZ_RITMO, au = RT && RT.autoMs && RT.autoMs(); if (au) setTimeout(go, au + 1200); }, 700);
    else setTimeout(go, 2600);
    o.addEventListener('pointerdown', () => { if (performance.now() - t0 > 1300) go(); }); }),
};

// ---------- ayudas para los minijuegos de equipo ----------
// color de cada equipo en 3D, nombre corto y quién es compañero de quién
// Cada escena es dueña de su marcador. Una salida anticipada no debe arrastrar
// a la escena siguiente ni el texto del premio ni los jugadores de la ronda.
const jornadas = new WeakMap();
EQ.kit = S0 => {
  const tp = { teams:S0.teams, cols:S0.tcols || [0,1] };
  const kit = {
    teams: S0.teams, teamOf: S0.pl.map((p,i) => S0.teams[0].includes(i) ? 0 : 1),
    col: t => SIDE[tp.cols[t]].c, hex: t => parseInt(SIDE[tp.cols[t]].c.slice(1),16),
    kj: t => S0.teams[t].length === 1 ? '独' : SIDE[tp.cols[t]].kj,
    nm: t => EQ.name(S0,tp,t)
  };
  if (S0.st?.s) jornadas.set(S0.st.s,{kit,pl:S0.pl});
  return kit;
};

// Abanico de papel con el emblema de la jugada. Indica el motivo del
// resultado mientras aún se ve el juego. El podio mostrará nombres y fichas.
EQ.sello = (titulo, detalle, tono) => {
  const padre = document.getElementById('fzov');
  if (!padre?.appendChild) return;
  const cinta = document.createElement('div');
  cinta.className = 'fq-sello';
  cinta.setAttribute('role','status');
  cinta.style.setProperty('--tono',tono || '#6430ac');
  cinta.innerHTML = `<i aria-hidden="true"><svg viewBox="0 0 56 56" fill="none">
    <path d="M5 22 Q28 -2 51 22 L28 47Z" fill="#ffefb0" stroke="#632831" stroke-width="2"/>
    <path d="M6 22 Q28 0 50 22 M11 28 Q28 11 45 28" stroke="#f59a28" stroke-width="2"/>
    <path d="M16 16L28 47 40 16M28 12V47M7 23L28 47 49 23" stroke="#ad522a" stroke-width="1.5"/>
    <path d="M18 37 Q28 23 38 37 L28 48Z" fill="#b63629"/>
    <path d="M10 15V5M5 10H15M46 15V5M41 10H51" stroke="#ffec96" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="28" cy="44" r="2" fill="#fff5aa"/>
    </svg></i><div><strong>${esc(titulo)}</strong><small>${esc(detalle)}</small></div>`;
  padre.appendChild(cinta);
  return cinta;
};

// Inclinación final, giro respecto al eje del juego y apertura mínima.
// Conservar la silueta del mazo, la pareja bajo las varas y la puerta del ninja.
const encuadres = {
  kanabo: [.53, .23, .36], ninja: [.54,-.22,.47], mamoru: [.65, .30, .58],
  taue: [.38, -.26, .33], kemari: [.33,.16,.53], mikoshi: [.38,-.11,.75],
  saludo: [.35,.05,.80]
};
const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u*u*(3-2*u);
const enfoque = (st,grupo,id) => {
  if (!grupo.length || !encuadres[id] || st.free || st.render2 || localStorage.kFzCam === '0' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const TH = window.THREE, foco = st.camAt.clone(), eje = st.camP.clone().sub(foco);
  const origen = eje.length();
  if (origen < .1) return;
  const inicio = Math.atan2(eje.x,eje.z), alza = Math.atan2(eje.y,Math.hypot(eje.x,eje.z));
  const [inclinacion,desvio,apertura] = encuadres[id];
  const centro = new TH.Vector3(), escala = new TH.Vector3();
  const figuras = grupo.map(mon=>{
    const v = mon.getWorldPosition(new TH.Vector3());
    mon.getWorldScale(escala);
    const h = Math.abs(escala.y) * (mon.userData.h || 1.3);
    const r = Math.max(.56*h, (mon.userData.w || 0) * Math.max(Math.abs(escala.x),Math.abs(escala.z)) * .64);
    // El salto en Kanabō termina sobre el tatami durante este mismo plano.
    if (id==='kanabo') v.y=0;
    v.y += h * (mon.userData.flyer ? 1.10 : .79);
    centro.add(v);
    return {mon,v,h,r};
  });
  centro.divideScalar(figuras.length);
  const gigante = id==='kanabo' && figuras[0].h > 3;
  // En el contraplano del superviviente dejamos al gigante por detrás
  // del borde superior, sin media cara cortada al fondo.
  const alto = gigante ? .23 : id==='kanabo' && grupo.length===1 ? .79 : inclinacion;
  // Para compañeros en fila, probar los dos lados de cámara y conservar
  // el que mejor separe sus caras en la imagen. Solo se calcula al entrar.
  const separar = giro => {
    let minimo=Infinity;
    for(let i=0;i<figuras.length;i++) for(let j=0;j<i;j++){
      const d=figuras[i].v.clone().sub(figuras[j].v);
      const x=d.x*Math.cos(giro)-d.z*Math.sin(giro);
      const y=d.y*Math.cos(alto)-(d.x*Math.sin(giro)+d.z*Math.cos(giro))*Math.sin(alto);
      minimo=Math.min(minimo,Math.hypot(x,y));
    }
    return minimo;
  };
  const arco = separar(inicio-desvio)>separar(inicio+desvio)+.06 ? -desvio : desvio;
  const angulo = inicio + arco, sx = Math.sin(angulo), sz = Math.cos(angulo);
  const tan = Math.tan(st.cam.fov*Math.PI/360);
  let distancia = apertura*origen;
  for (const f of figuras) {
    const d=f.v.clone().sub(centro), fondo=d.x*sx+d.z*sz;
    const cerca=fondo*Math.cos(alto)+d.y*Math.sin(alto);
    const x=Math.abs(d.x*sz-d.z*sx)+f.r;
    const y=Math.abs(d.y*Math.cos(alto)-fondo*Math.sin(alto))+f.h*.92;
    distancia=Math.max(distancia,cerca+f.r+Math.max(x/(.84*tan*st.cam.aspect),y/(.72*tan)));
  }
  const ojo=centro.clone();
  ojo.x+=sx*distancia*Math.cos(alto); ojo.y+=distancia*Math.sin(alto); ojo.z+=sz*distancia*Math.cos(alto);
  for(const f of figuras) {
    const e=ojo.clone().sub(f.v);
    if(f.mon.parent && f.mon.parent!==st.s) e.applyQuaternion(f.mon.parent.getWorldQuaternion(new TH.Quaternion()).invert());
    f.yaw=f.mon.rotation.y;
    const delta=Math.atan2(e.x,e.z)-f.yaw;
    f.giro=id==='saludo' ? 0 : Math.atan2(Math.sin(delta),Math.cos(delta));
  }
  return k=>{
    const paso=suave((k-.06)/.88);
    // Interpolar el tamaño aparente. Cambiar la inclinación sin atravesar
    // el escenario y cerrar con una pausa breve antes de la entrega.
    const avance=paso*origen/(paso*origen+(1-paso)*distancia);
    const radio=origen+(distancia-origen)*avance;
    const yaw=inicio+paso*arco, pitch=alza+(alto-alza)*paso;
    st.camAt.lerpVectors(foco,centro,avance);
    st.camP.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(radio).add(st.camAt);
    st.camT.copy(st.camP);
    // Mikoshi controla el paso y el giro al soltar las varas en su propio cierre.
    if(id==='mikoshi') return;
    for(let i=0;i<figuras.length;i++){
      const f=figuras[i];
      f.mon.rotation.y=f.yaw + f.giro*suave((k-.08-i*.045)/.69);
    }
  };
};
EQ.cierre = async (st, grupo, ms, terminar, saludo=false) => {
  const escena=st.s;
  if(st.dead) return;
  const id=saludo ? 'saludo' : Object.keys(TEAM).find(k=>TEAM[k]===G.FZ_CURM);
  const mover=enfoque(st,grupo,id);
  const jornada=!saludo && jornadas.get(escena);
  let sello;
  if(jornada && id){
    const {kit,pl,marcador}=jornada;
    // La carrera del mikoshi tiene su propia barra y no usa EQ.score.
    const i=grupo.length ? pl.findIndex(p=>p.c===grupo[0].userData.pc) : -1;
    const t=marcador?.win ?? (kit.teamOf[i] ?? -1);
    const detalle=marcador?.detalle || kit.marca || 'Carrera de mikoshi';
    sello=EQ.sello(t<0?'¡Empate!':kit.nm(t),detalle,t<0?null:kit.col(t));
    if(sello && marcador) marcador.el.style.display="none";
    for(const o of grupo) o.userData.mood?.('smile', ms/1000);
  }
  try {
    await st.tween(ms, k => {
      if (st.dead || st.s!==escena) return;
      terminar?.(k*ms*.001);
      mover?.(k);
    }, k=>k);
  } finally {
    sello?.remove();
    if(jornada) jornadas.delete(escena);
  }
};
EQ.score = (S0, opt = {}) => { const k = EQ.kit(S0), el = document.createElement('div'); el.className = 'fq-score' + (opt.cls ? ' ' + opt.cls : '');
  el.innerHTML = [0, 1].map(t => `<div class="fq-sc t${t}" style="--c:${k.col(t)}"><i>${k.kj(t)}</i><b>0</b><small>${esc(opt.lbl ? opt.lbl(t) : '')}</small></div>`).join('<em>VS</em>');
  (document.getElementById('fzov') || document.body).appendChild(el); const bs = el.querySelectorAll('.fq-sc b'), sm = el.querySelectorAll('.fq-sc small');
  // En tres contra uno los contadores miden cosas distintas.
  // La condición del juego decide quién gana, nunca el número mayor.
  const cards = el.querySelectorAll('.fq-sc');
  const tantos=[0,0];
  if (S0.st?.grada) cards.forEach((card,t)=>{
    const hueco=card.querySelector('i');
    hueco.classList.add('fq-caras');
    hueco.textContent='';
    for(const i of [...S0.teams[t]].reverse()) S0.st.grada.colocar(i,hueco);
  });
  const reaccion=(t,v)=>{
    const puntos=parseInt(v,10);
    if(!S0.st?.grada || !Number.isFinite(puntos) || puntos===tantos[t]) return;
    // «En pie» cuenta supervivientes, no puntos. El impacto se indica
    // directamente sobre el corredor, no sobre los tres compañeros.
    if(!(G.FZ_CURM===TEAM.kanabo&&t===0)){
      const gesto=puntos<tantos[t]?'pena':puntos-tantos[t]>=2?'triunfo':'alegria';
      for(const i of S0.teams[t]) S0.st.grada.dar(i,gesto);
    }
    tantos[t]=puntos;
  };
  const finish = (win, reason) => {
    S0.teams.forEach((lista,t)=>lista.forEach(i=>S0.st?.grada?.dar(i,win<0?'atento':t===win?'triunfo':'pena')));
    const jornada=jornadas.get(S0.st?.s);
    if(jornada) {
      const vs = win===1 ? [1,0] : [0,1];
      const tanto = i => bs[i].textContent;
      const iguales = S0.teams[0].length===S0.teams[1].length;
      const logro = win<0 ? 'Misma puntuación' : reason;
      const dato = iguales ? vs.map(tanto).join(' a ') : tanto(win);
      // En tres contra uno la victoria por tiempo no exige capturar a todos.
      const reloj = win===1 && reason==='¡A salvo!';
      jornada.marcador = {el,win,detalle:reloj?'¡Resistió hasta el final!':logro+' · '+dato};
    }
    cards.forEach((card,t) => {
      card.classList.toggle('fq-champ', win === t);
      if (win < 0) sm[t].textContent = 'Empate';
      else if (win === t) sm[t].textContent = reason;
    });
  };
  return { finish, set: (t, v, sub) => { reaccion(t,v); const s = String(v); if (bs[t].textContent !== s) { bs[t].textContent = s; bs[t].classList.remove('pop'); void bs[t].offsetWidth; bs[t].classList.add('pop'); } if (sub != null && sm[t].textContent !== sub) sm[t].textContent = sub; }, el, rm: () => el.remove() }; };
// controles: un botón grande por persona (label sin emojis); devuelve { off, el: {i: elemento} }
EQ.tapPads = (pl, onTap, label = '¡TOCA!') => { const C = G.FZK, box = document.createElement('div'); box.className = 'fz-pads'; const hs = pl.map((p, i) => i).filter(i => pl[i].kind === 'human'); const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']], el = {};
  hs.forEach((i, k) => { const [x, y] = cs[k]; const d = document.createElement('div'); d.className = `fz-pad tap ${x} ${y}`; d.style.setProperty('--c', C.COLS[i]); d.innerHTML = `<b>${esc(typeof label === 'function' ? label(i) : label)}</b><img src="${C.pjCut && pl[i].c.pj ? C.pjCut(pl[i].c.pj) : C.img(pl[i].c)}" alt="">`; box.appendChild(d); el[i] = d;
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); onTap(i); }); });
  const kd = (e) => { if (e.repeat) return; if (e.key === ' ' && hs[0] != null) onTap(hs[0]); if (e.key === 'Enter' && hs[1] != null) onTap(hs[1]); };
  addEventListener('keydown', kd); document.getElementById('fzov').appendChild(box); return { el, off: () => { box.remove(); removeEventListener('keydown', kd); } }; };
// palanca + un botón (koban) por persona: onStick(i, x, y) con x,y en -1..1; onBtn(i, down) al apretar y soltar
EQ.stickPads = (pl, onStick, onBtn, label = 'Acción') => { const C = G.FZK, box = document.createElement('div'); box.className = 'fz-pads'; const hs = pl.map((p, i) => i).filter(i => pl[i].kind === 'human'); const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']], wl = [], btns = {};
  hs.forEach((i, k) => { const [x, y] = cs[k], d = document.createElement('div'); d.className = `fz-spad ${x} ${y}`; d.style.setProperty('--c', C.COLS[i]);
    const lb = typeof label === 'function' ? label(i) : label; d.innerHTML = `<div class="fz-pad stick"><div class="knob"><img src="${C.pjCut && pl[i].c.pj ? C.pjCut(pl[i].c.pj) : C.img(pl[i].c)}" alt=""></div></div>${lb && onBtn ? `<div class="fz-sbtns"><button class="fz-spush"><small>${esc(lb)}</small></button></div>` : ''}`; box.appendChild(d);
    const st = d.querySelector('.stick'), knob = d.querySelector('.knob'); let id = null, c0 = null; const RR = 46;
    const mv = (e) => { if (e.pointerId !== id || !c0) return; let dx = e.clientX - c0[0], dy = e.clientY - c0[1]; const l = Math.hypot(dx, dy); if (l > RR) { dx *= RR / l; dy *= RR / l; } knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; const m = Math.min(1, l / RR), kk = m < .1 ? 0 : (m - .1) / .9 / (m || 1); onStick(i, dx / RR * kk, dy / RR * kk); };
    const up = (e) => { if (e.pointerId !== id) return; id = null; c0 = null; knob.classList.remove('on'); st.classList.remove('on'); knob.style.transform = ''; onStick(i, 0, 0); };
    st.addEventListener('pointerdown', (e) => { if (id != null && id !== e.pointerId) return; e.preventDefault(); id = e.pointerId; try { st.setPointerCapture(id); } catch (_) { } const r = st.getBoundingClientRect(); c0 = [r.left + r.width / 2, r.top + r.height / 2]; knob.classList.add('on'); st.classList.add('on'); mv(e); });
    st.addEventListener('pointermove', mv); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('lostpointercapture', up); addEventListener('pointermove', mv); addEventListener('pointerup', up); wl.push(mv, up);
    const b = d.querySelector('.fz-spush'); if (b) { btns[i] = b; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onBtn(i, true); }); const u = () => onBtn(i, false); b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); } });
  const keys = {}; const kd = (e) => { keys[e.key] = e.type === 'keydown'; if (!e.repeat && onBtn) { if (e.key === ' ' && hs[0] != null) onBtn(hs[0], e.type === 'keydown'); if (e.key === 'Enter' && hs[1] != null) onBtn(hs[1], e.type === 'keydown'); }
    const ax = (a, b) => (keys[b] ? 1 : 0) - (keys[a] ? 1 : 0); if (hs[0] != null && e.key.startsWith('Arrow')) onStick(hs[0], ax('ArrowLeft', 'ArrowRight'), ax('ArrowUp', 'ArrowDown')); if (hs[1] != null && 'wasd'.includes(e.key)) onStick(hs[1], ax('a', 'd'), ax('w', 's')); };
  addEventListener('keydown', kd); addEventListener('keyup', kd); document.getElementById('fzov').appendChild(box);
  const aviso = (i, fase, texto) => {
    const b = btns[i];
    if (!b || (b.dataset.fase === fase && b.getAttribute('aria-label') === texto)) return;
    b.dataset.fase = fase;
    b.setAttribute('aria-label', texto);
    b.querySelector('small').textContent = texto;
  };
  return { btns, aviso, cd: (i, k) => { const b = btns[i]; if (b) { b.style.setProperty('--cd', Math.round(k * 360) + 'deg'); b.classList.toggle('wait', k < 1); } },
    off: () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); for (let k = 0; k < wl.length; k += 2) { removeEventListener('pointermove', wl[k]); removeEventListener('pointerup', wl[k + 1]); } } }; };
// materiales premium compartidos por los minijuegos de equipo (reflejo de estudio pintado: el dorado y la laca brillan sin HDR)
let ENV = null; EQ.env = () => { const TH = window.THREE; if (ENV) return ENV; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.42, '#f6e4c6'); gr.addColorStop(.52, '#b88f62'); gr.addColorStop(1, '#4a3424'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#ffffff'; [[60, 60], [250, 120], [420, 50]].forEach(([x, w]) => g.fillRect(x, 28, w, 54)); ENV = new TH.CanvasTexture(c); ENV.mapping = TH.EquirectangularReflectionMapping || 303; ENV.colorSpace = 'srgb'; ENV.userData = { keep: 1 }; return ENV; };
EQ.M = (c, o = {}) => new (window.THREE.MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
EQ.gold = (o = {}) => EQ.M(0xe2b13c, Object.assign({ metalness: .85, roughness: .28, envMap: EQ.env(), envMapIntensity: 1.25 }, o));
EQ.lacq = (c = 0x16100e, o = {}) => EQ.M(c, Object.assign({ metalness: .15, roughness: .22, envMap: EQ.env(), envMapIntensity: .9 }, o));
EQ.mesh = (geo, mat, x = 0, y = 0, z = 0, sh = true) => { const m = new (window.THREE.Mesh)(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; return m; };
// textito que sube y se desvanece (en pantalla, sobre un punto 3D)
EQ.pop = (st, pos, html, col = '#fff', cls = '') => { const v = pos.clone().project(st.cam), r = G.FZK.localRect(st.r.domElement), e = document.createElement('div'); e.className = 'fq-pop ' + cls; e.style.cssText = `left:${r.left + (v.x + 1) / 2 * r.width}px;top:${r.top + (1 - (v.y + 1) / 2) * r.height}px;--c:${col}`; e.innerHTML = html;
  (document.getElementById('fzov') || document.body).appendChild(e);
  // Mantener la llamada dentro del campo visible al pasar por los extremos de la pista.
  const margen = Math.min(r.width / 2, e.offsetWidth / 2 + 8);
  e.style.left = (r.left + Math.max(margen, Math.min(r.width - margen, (v.x + 1) / 2 * r.width))) + 'px';
  setTimeout(() => e.remove(), 900); };
// íconos 3D (ruleta, pantalla previa) y «Cómo se juega» de cada minijuego de equipo
if (G.FZ_ICON_ADD) { const PI = Math.PI, gold = 0xf2b632, red = 0xd7261e, dark = 0x1e1814, white = 0xfafafa, wood = 0xd6b68a;
  G.FZ_ICON_ADD('mikoshi', B => { B.add('box', 0, .5, 0, 1.8, .25, 1.8, dark).add('box', 0, .64, 0, 1.95, .06, 1.95, gold).add('box', 0, 1.15, 0, 1.1, .9, 1.1, red); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => B.add('cyl12', x * .55, 1.15, z * .55, .12, .95, .12, gold));
    B.add('cone', 0, 1.9, 0, 2.5, .6, 2.5, dark, PI / 4).add('cone', 0, 2.35, 0, 1, .4, 1, dark, PI / 4).add('sph', 0, 2.7, 0, .5, .35, .3, gold).add('cone', -.35, 2.8, 0, .12, .5, .12, gold, 0, 0, 1).add('cone', .3, 2.9, 0, .2, .3, .1, gold, 0, 0, -.6);
    [-.62, .62].forEach(z => B.add('cyl12', 0, .4, z, .14, 4.2, .14, wood, 0, 0, PI / 2)); });
  G.FZ_ICON_ADD('kemari', B => { B.add('sph', 0, 1.2, 0, 1.6, 1.6, 1.6, 0xf6f1e4).add('tor', 0, 1.2, 0, 1.62, 1.62, 1.5, 0x5b2a86, 0, PI / 2).add('tor', 0, 1.2, 0, 1.6, 1.6, 1.2, 0xc8a46a, PI / 2, 0, 0); for (let k = 0; k < 4; k++) B.add('sph', Math.cos(k * 1.6) * 1.3, .3 + k * .1, Math.sin(k * 1.6) * .5, .18, .18, .18, 0xff9ad0); });
  G.FZ_ICON_ADD('taue', B => { B.add('box', 0, .15, 0, 3, .3, 2.2, 0x6a5236).add('box', 0, .32, 0, 2.9, .04, 2.1, 0x4f8a8a); for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z += 2) for (let k = 0; k < 5; k++) { const a = k * 1.25; B.add('cone', x * .9 + Math.sin(a) * .08, .75, z * .5 + Math.cos(a) * .08, .08, .9, .08, k % 2 ? 0x7ad05a : 0x9ae06a, 0, Math.cos(a) * .4, -Math.sin(a) * .4); }
    B.add('box', -1.3, .7, -.9, .06, .9, .06, 0x5a3a20).add('box', -1.12, .95, -.9, .36, .26, .03, 0xff4d6d).add('box', 1.3, .7, .9, .06, .9, .06, 0x5a3a20).add('box', 1.48, .95, .9, .36, .26, .03, 0x3d8bff); });
  G.FZ_ICON_ADD('ninja', B => { B.add('box', 0, .5, -.4, 3, 1, .7, 0x4a4640).add('box', 0, 1.15, -.4, 3, .3, .5, 0xf2efe6).add('cone', 0, 1.6, -.4, 3.3, .5, 1.2, 0x2c2f36, PI / 4); B.add('cone', 0, 1.4, .5, .9, 2.8, .9, 0xfff0c0).add('cyl12', 0, .05, .9, 1.6, .05, 1.6, 0xfff2c0);
    B.add('sph', .9, .55, 1.1, .5, .55, .5, 0x1e1e2a).add('box', .9, .62, 1.36, .4, .1, .05, 0xf2d0b0).add('cyl6', .9, .5, 1.1, .08, .02, .08, red); });
  G.FZ_ICON_ADD('kanabo', B => { B.add('cyl12', 0, 1.6, 0, .9, 2.8, .9, 0x2a1a12, 0, 0, -.5).add('cyl12', -.85, .1, 0, .3, 1, .3, 0xb0201a, 0, 0, -.5); for (let k = 0; k < 18; k++) { const a = k * 1.9, y = .8 + (k % 6) * .38; B.add('cone', Math.cos(a) * .48 + y * .42, y + .1, Math.sin(a) * .48, .12, .3, .12, 0x8a8a92, 0, Math.sin(a), -Math.cos(a)); }
    B.add('cyl12', .4, .03, .6, 2.4, .05, 2.4, 0xff2a1a); });
  G.FZ_ICON_ADD('mamoru', B => { B.add('sph', 0, 1, 0, 1.7, 1.8, 1.6, 0xc8161d).add('sph', 0, 1.15, .62, 1, .9, .5, 0xf6efe0).add('sph', -.22, 1.2, .82, .2, .2, .1, dark).add('sph', .22, 1.2, .82, .2, .2, .1, white);
    B.add('cyl12', 1.3, 1.4, .6, 1.5, .08, 1.5, 0x3d8bff, 0, PI / 2 - .3, 0).add('tor', 1.3, 1.4, .6, 1.5, 1.5, .4, gold, .3, 0, 0).add('cyl6', 1.3, .4, .6, .1, 1, .1, wood);
    B.add('sph', -1.3, .4, .9, .35, .28, .35, 0xffc21a).add('sph', -1.6, .9, .3, .3, .24, .3, 0x5ad1ff); }); }
G.FZ_COMO = Object.assign(G.FZ_COMO || {}, {
  'e:mikoshi': ['Lleguen primero al torii. Si se acaba el tiempo, gana la pareja que avanzó más.', 'Pulsa {A} cuando tu botón diga «¡Ahora!». Busca el aro a tus pies.', 'Después le toca a tu compañero: tóquenlo por turnos, uno y otro, «¡Wa-sshoi!».', 'Si pulsas dos veces seguidas, el mikoshi se tambalea y frena.'],
  'e:kemari': ['Sumen más puntos que la otra pareja. Si empatan, gana la mejor racha.', 'Cuando la pelota viene hacia ti, un aro de tu color se cierra a tus pies.', 'Pulsa {A} cuando el aro llegue al círculo. Un pase perfecto vale 2.', 'Cada cuarto pase es dorado. Si es perfecto vale 3.'],
  'e:taue': ['Planten más cuadros del arrozal que la otra pareja.', 'Camina con {P}: donde pisas, brota arroz de tu color.', 'Pisa lo del otro equipo para volverlo tuyo.', 'Pulsa {A} para saltar y salpicar. Las flores recargan el doble de rápido.'],
  'e:ninja': ['En 15 segundos basta con que un ninja llegue al pergamino.', 'Usa {P} para correr o mover el foco.', 'Ninja, corre sobre las flechas y pulsa {A} para esconderte con humo.', 'Guardia, sigue al ninja con la luz un instante. Si lo atrapas, queda fuera.', 'Pulsa {A} para atraparlos al instante con el destello, incluso con humo.'],
  'e:kanabo': ['Gigante: saca a todos de la plaza. Equipo: que alguien siga en pie a los 30 segundos.', 'Todos se mueven con {P} (el gigante mueve la mira).', 'Gigante: pulsa {A} para golpear; el círculo se pone rojo y luego cae el mazo.', 'Equipo: pulsa {A} para saltar justo antes del golpe y ganar impulso. En el centro no se salva nadie.'],
  'e:mamoru': ['Equipo: peguen al daruma las veces que pide el marcador. Guardián: protégelo.', 'Equipo: muévete por el borde con {P} y pulsa {A} para lanzar una bolsita.', 'Guardián: gira el abanico con {P} hacia las bolsas. El centro dorado recarga la ráfaga.', 'Guardián: pulsa {A} para la ráfaga, que regresa las bolsitas de ese lado.'] });
})();
