#!/usr/bin/env python3
# Mandos en la edición de tele: control remoto con símbolos propios, botones remapeados y solo los símbolos de lo que está conectado.
import sys
D = sys.argv[1]
def v(f, *P):
    t = open(D + '/' + f).read()
    for a, b in P:
        assert t.count(a) == 1, (f, a[:90], t.count(a)); t = t.replace(a, b)
    open(D + '/' + f, 'w').write(t)
v('gamepad.js',
  ("gen: ['D', 'R', 'L', 'U'] };", "gen: ['D', 'R', 'L', 'U'], sr: ['*', 'B', '-', '-'] };"),
  ("const posOf = (gp, j) => (POS[famOf(gp)] || POS.xb)[j];", "const posOf = (gp, j) => (POS[famOf(gp)] || POS.xb)[gp.kG ? gp.kG[j] : j];\n"
   "  // Control remoto: sin palanca en pantalla, el aro elige por su lado y el centro es la opción de en medio; con palanca, el aro mueve, el centro es el botón principal y «atrás» el segundo.\n"
   "  const srCod = (pos, palanca) => { if (!pos || pos[0] === '*') return pos; if (!palanca) return pos.map(P => P === 'D' ? '*' : P); const o = pos.map((P, q) => [('DRUL').indexOf(P), q]).sort((a, b) => a[0] - b[0]), r = []; o.forEach(([, q], n) => { r[q] = ['*', 'B'][n] || '-'; }); return r; };"),
  ("const btnFor = (T, gp, j) => {", "const btnFor = (T, gp, j) => { if (famOf(gp) === 'sr' && T.pos) { const q = srCod(T.pos, !!T.stick).indexOf(posOf(gp, j)); return q >= 0 ? T.btns[q] : null; }"),
  ("    if (/054c|dualsense", "    if (/siri remote/i.test(id)) return 'sr';\n    if (/054c|dualsense"),
  ("gen: 'Genérico' };", "gen: 'Genérico', sr: 'Control remoto' };"),
  ("    if (mine) { map.forEach(", "    if (famOf(gp) === 'sr' && T.pos && !T.stick) { const C = srCod(T.pos); [['L', 14], ['U', 12], ['R', 15], ['*', 13]].forEach(([P, j], q) => { const b = T.btns[C.indexOf(P)]; if (C[0] !== '*' || C.length > 1) hold('r' + P, pressed(B[j]) && !!b && !Object.values(T.arw).includes(b), b, 160 + k * 4 + q); }); }\n    if (mine) { map.forEach("),
  ("G.GP = { setFocus,", "G.GP = { srCod, setFocus,"))
v('gamepad-ayuda.js',
  ("  const one = (j, fam) => `<svg", """  // Control remoto, dibujo propio: un aro con centro; se enciende lo que hay que tocar. '*' centro, L U R lados, B atrás, P pausa.
  const sr = P => { const on = '#ffd451', off = 'url(#d)'; const marco = x => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">${DEF}${x}</svg>`;
    if (P === '-' || P == null) return marco('');
    if (P === 'B' || P === 'P') return marco(darkB(25, 23, 21, P === 'B' ? `<path d="M29 13l-10 10 10 10" fill="none" stroke="${on}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M13 15l12 8-12 8z" fill="${on}"/><path d="M30 15v16M37 15v16" stroke="${on}" stroke-width="4.4" stroke-linecap="round"/>`));
    const Q = P === '*' ? [] : [...P].map(x => ({ R: 0, D: 90, L: 180, U: 270 })[x]).filter(x => x != null), lado = Q.length ? 1 : null, a = (lado, d) => { const r = (lado + d) * Math.PI / 180; return [25 + 21 * Math.cos(r), 23 + 21 * Math.sin(r)].map(n => n.toFixed(2)).join(' '); };
    return marco(darkB(25, 23, 21, (lado == null ? '' : Q.map(l => `<path d="M25 23L${a(l, -42)}A21 21 0 0 1 ${a(l, 42)}Z" fill="${on}"/>`).join('')) + `<circle cx="25" cy="23" r="11.5" fill="${lado == null ? on : off}" stroke="${lado == null ? '#fff3bd' : 'url(#s)'}" stroke-width="2"/>`)); };
  const mandoDe = fam => { const L = pads().filter(p => famOf(p) === fam), a = active(); return L.includes(a) ? a : L[0]; };
  // El dibujo es la letra que el sistema da a ese botón, aunque la persona lo haya cambiado de lugar.
  const one = (j, fam) => { if (fam === 'sr') return sr(['*', 'B', '-', '-'][j]); const g = mandoDe(fam)?.kG; return dib(g ? g[j] : j, fam); };
  const dib = (j, fam) => `<svg"""),
  ("const pos = (P, fam) => one((IDX[fam] || IDX.xb)[P] ?? 0, fam);", "const pos = (P, fam) => fam === 'sr' ? sr(P) : P === '*' ? one(0, fam) : dib((IDX[fam] || IDX.xb)[P] ?? 0, fam);"),
  ("const actFam = () => { const p = active(); return p ? famOf(p) : ''; };", "const actFam = () => { const p = active(); return p ? famOf(p) : 'sr'; };\n"
   "  // Un dibujo por cada tipo de mando conectado: nunca los tres de siempre.\n"
   "  const familias = () => { const L = [...new Set(pads().map(famOf))]; return L.length ? L : ['sr']; };\n"
   "  const juntos = P => { const L = familias(), w = 50 * L.length; return `<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 132 50\">${DEF}<g transform=\"translate(${66 - w / 2} 0)\">${L.map((f, i) => `<g transform=\"translate(${i * 50} 0)\">${pos(P, f).replace(/^<svg[^>]*>/, '').replace(DEF, '').replace(/<\\/svg>$/, '')}</g>`).join('')}</g></svg>`; };"),
  ("  const trio = (j, caps) => {", "  const trio = (j) => juntos(typeof j === 'number' ? STD[j] : j), trioViejo = (j, caps) => {"),
  ("im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(trio(j, false)).replace(/'/g, '%27');", "const pon = () => { im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(trio(j, false)).replace(/'/g, '%27'); }; pon(); const cambia = () => { if (!s.parent) return removeEventListener('kotodama-pad', cambia); pon(); }; setTimeout(() => addEventListener('kotodama-pad', cambia), 0);"),
  ("c.getContext('2d').drawImage(im, 0, 0, 528, 200);", "const x = c.getContext('2d'); x.clearRect(0, 0, 528, 200); x.drawImage(im, 0, 0, 528, 200);"),
  ("  const posList = (m) => { const n = (m.b || []).length; return", "  const posList = (m) => { const L = posList0(m); return actFam() === 'sr' && G.GP.srCod ? G.GP.srCod(L, !!m.s) : L; };\n  const posList0 = (m) => { const n = (m.b || []).length; return"),
  ("const PO = (b) => T.pos ? T.pos[T.btns.indexOf(b)] : null;", "const lug = famOf(pads()[k]) === 'sr' ? G.GP.srCod(T.pos, !!T.stick) : T.pos, PO = (b) => lug ? lug[T.btns.indexOf(b)] : null;"))
v('fiesta-sel-pad.js',
  ("gen: ['5','6','7','8','10']", "gen: ['5','6','7','8','10'], sr: []"),
  ("  const [l,r,zl,zr,start] = labels[f];", "  if (f === 'sr') { d.innerHTML = [['*', 'Elegir'], ['B', 'Volver'], ['P', 'Siguiente']].map(([P, t]) => '<span><img alt=\"\" src=\"data:image/svg+xml,' + encodeURIComponent(G.FZ_GPSVG.pos(P, 'sr')) + '\">' + t + '</span>').join(''); return; }\n  const [l,r,zl,zr,start] = labels[f];"))

v('gamepad-ayuda.js',
  ("keep.add(tag(T.arw[d], 'a' + d, img('dp' + d, () => dpadSvg(d)), 'gph-a'))", "{ const z = f === 'sr' ? 's' : ''; keep.add(tag(T.arw[d], 'a' + z + d, img('dp' + z + d, () => z ? sr(d) : dpadSvg(d)), 'gph-a')); }"),
  ("if (T.stick) keep.add(tag(T.stick, 'st', img('st', stickSvg), 'gph-s'));", "if (T.stick) keep.add(f === 'sr' ? tag(T.stick, 'sts', img('sts', () => sr('UDLR')), 'gph-s') : tag(T.stick, 'st', img('st', stickSvg), 'gph-s'));"),
  ("G.FZ_GPFAM = actFam;", "G.FZ_GPFAM = actFam; G.FZ_ARO = L => sr(L);"))
v('fiesta-como.js',
  ("return S ? ico('fzm-s', 'st', S.stickSvg, 'palanca')", "return S ? f === 'sr' ? ico('fzm-s', 'sts', () => G.FZ_ARO('UDLR'), 'aro') : ico('fzm-s', 'st', S.stickSvg, 'palanca')"),
  ("ico('fzm-s', 'lr', () => S.dpadSvg('LR')", "f === 'sr' ? ico('fzm-s', 'lrs', () => G.FZ_ARO('LR'), 'lados del aro') : ico('fzm-s', 'lr', () => S.dpadSvg('LR')"),
  ("ico('fzm-s', 'dp', () => S.dpadSvg('UDLR')", "f === 'sr' ? ico('fzm-s', 'dps', () => G.FZ_ARO('UDLR'), 'aro') : ico('fzm-s', 'dp', () => S.dpadSvg('UDLR')"))
# El mapa y la pausa: el control remoto pausa con «reproducir» y abre el mapa desde la pausa. «Estabilidad» es una herramienta de pruebas: fuera de la tele.
v('fiesta-mando.js',
  ("const stickG = () => SVf() ?", "const stickG = () => SVf() && f3() === 'sr' ? svgI(() => G.FZ_ARO('UDLR'), 'sts') : SVf() ?"),
  ("const mapG = () => f3() === 'ps'", "const mapG = () => f3() === 'sr' ? '' : f3() === 'ps'"),
  ("const pzG = () => g('pz-' + f3());", "const pzG = () => f3() === 'sr' ? svgI(() => SVf().pos('P', 'sr'), 'osrP') : g('pz-' + f3());"),
  ("    return [it(stickG(), 'Moverte'),", "    if (f3() === 'sr') return [it(stickG(), 'Moverte'), it(okG(), 'Siguiente jugador'), it(bkG(), 'Volver')].join('');\n    return [it(stickG(), 'Moverte'),"),
  ("h2.innerHTML = `<span>${mapG()} Mapa</span>", "h2.innerHTML = `${f === 'sr' ? '' : `<span>${mapG()} Mapa</span>`}"),
  ("if(!S().test && !imagen)out.push({k:'medir',t:'Estabilidad'});", ""))
v('fiesta-mapa.js', ("fam==='xb' ? ['LB','RB'] : ['L','R']", "fam==='xb' ? ['LB','RB'] : fam==='sr' ? ['',''] : ['L','R']"))
v('fiesta-arcade-sala.js', ("fam==='gen'?'Pulsa 1':'Pulsa A'", "fam==='gen'?'Pulsa 1':fam==='sr'?'Pulsa el centro':'Pulsa A'"))

# La ayuda de Tanuki enseña el botón del mando, no un dedo tocando la pantalla.
v('tutorial.js', ("const mock = (g) => `", """const mock = (g) => { const GG = K.games, V = GG && GG.FZ_GPSVG; if (!V || !document.documentElement.classList.contains('kfj-tv')) return mock0(g); const f = V.actFam(), aro = f === 'sr', R = GG.GP && GG.FZ_CURM ? (() => { try { const T = GG.GP.targetsOf(GG.GP.playerOf(0)), L = aro ? GG.GP.srCod(T.pos, !!T.stick) : T.pos; return L || []; } catch (e) { return []; } })() : [];
  const S = g === 'stick' ? [aro ? GG.FZ_ARO('UDLR') : V.stickSvg()] : g === 'arrows' ? [aro ? GG.FZ_ARO('LR') : V.dpadSvg('LR')] : g === 'draw' || g === 'swipe' ? [aro ? GG.FZ_ARO('UDLR') : V.stickSvg(), V.one(0, f)] : [V.pos(R.length === 1 ? R[0] : '*', f)];
  return `<span class="tv-mk ${g === 'tap' || g === 'hold' ? 'late' : ''}">${S.map(s => `<i style='background-image:url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s).replace(/'/g, '%27')}")'></i>`).join('')}</span>`; };
const mock0 = (g) => `"""))

# Inglés: trozos cortos de «Cómo se juega» que salían a medias.
EN = {
 "apuesta": "betting",
 "apostó": "bet",
 "§ min hoy": "§ min today",
 "min hoy": "min today",
 "Fiesta Japan": "Fiesta Japan",
 "¡Oh!": "Oh!",
 "Palanca y pulsa": "Stick and press",
 "lados del aro": "sides of the ring",
 "¡Roa!": "Roar!",
 "¡Gong!": "Gong!",
 "¡GONG!": "GONG!",
 "¡Ari!": "Ari!",
 "¡Wasshoi!": "Wasshoi!",
 "¡Extra!": "Extra!",
 "¡Men!": "Men!",
 "¡Oni!": "Oni!",
 "¡Go-shoot!": "Go-shoot!",
 "¡Mrr!": "Mrr!",
 "¡Grr!": "Grr!",
 "¡Craa!": "Craa!",
 "¡Eep!": "Eep!",
 "¡Daruma!": "Daruma!",
 "¡Ding!": "Ding!",
 "¡Don, don!": "Don, don!",
 "¡Arigatō!": "Arigatō!",
 "¡Splash!": "Splash!",
 "¡Jop!": "Hup!",
 "¡Uff!": "Phew!",
 "¡Dosu!": "Dosu!",
 "¡Olé!": "Olé!",
 "Pulsa el centro": "Press the center",
 "§ a unos §": "§ in about §",
 "Templo a unos §": "Temple in about §",
 "Avanza con": "Go with",
 "3 contra 1": "3 vs 1",
 "2 contra 1": "2 vs 1",
 "Desliza sobre la fruta o pulsa": "Swipe over the fruit or press",
 "para empujar": "to push",
 "Ve con": "Go with",
 "en el centro": "in the center",
 "Sigue la sombra": "Follow the shadow",
 "con el gato": "with the cat",
 "para subir": "to rise",
 "en verde": "on green",
 "en oro": "on gold",
 "o toca una flecha antes de que caiga la comida.": "or tap an arrow before the food falls.",
 "Al parar busca un aro": "When it stops, find a ring",
 "en dorado": "on gold",
 "Sube con": "Rise with",
 "Lanza con": "Throw with",
 "Lancen con": "Throw with",
 "Primero pulsa": "First press",
 "Sigue la flecha de tu zona con": "Follow the arrow in your zone with",
 "en tu número": "on your number",
 "Busca al distinto": "Find the odd one",
 "Dispara con": "Fire with",
 "Voltea con": "Flip with",
 "en el agua": "in the water",
 "Cambia de flor": "Change flower",
 ". Si lees «Derecha ×2», pulsa dos veces.": ". If you read “Right ×2”, press twice.",
 "Sigue las ondas": "Follow the waves",
 "Elige verde": "Choose green",
 "en «¡Ahora!»": "on “Now!”",
 "Corta la fruta o pulsa": "Slice the fruit or press",
 "Pulsa sin parar": "Keep pressing",
 # «Te queda§ §» partía el plural y dejaba «You have left:n 2 steps».
 "Te quedan §": "You have left: §", "¿Qué quieren hacer ahora?": "What do you want to do now?"
}
# «Awesome!» no cabía en los letreros pequeños.
v('fiesta-japon-en.js', ('"¡Genial!":"Awesome!"', '"¡Genial!":"Great!"'))
import json
v('fiesta-japon-en.js', ("const DIC = {", "const DIC = {" + json.dumps(EN, ensure_ascii=False)[1:-1] + ","))
v('fiesta-como.js', ("<i>Meta</i>", "<i>${window.KFJ && KFJ.en ? 'Goal' : 'Meta'}</i>"))

# Los aplausos y el aliento de la grada se fabrican una sola vez: durante la carga, no en el primer resultado.
v('fiesta-oido.js', ("G.FZ_OIDO = { ", "G.FZ_OIDO_LISTO = [(a) => soplo(a), (a) => fila(a, false), (a) => fila(a, true), (a) => { aliento(a, 0); aliento(a, 1); }].map(f => () => { try { f(G.FZK.ac()); } catch (e) {} });\nG.FZ_OIDO = { "))

# Las rutas del cruce se llaman 一, 二, 三: con A y B se confundían con los botones del mando.
v('fiesta.js', ("o.letter = String.fromCharCode(65 + k)", "o.letter = '一二三四五'[k] || String(k + 1)"))

# Palabras sueltas entre símbolos: van aquí y no en el diccionario (una «o» suelta en el diccionario cambiaba las letras del logo).
v('fiesta-como.js', ("const fill = (s, M) => esc(s).replace(", "const fill = (s, M) => esc(window.KFJ && KFJ.en ? s.replace(/\\} o \\{/g, '} or {').replace('{A} rápido', '{A} fast') : s).replace("))
v('fiesta-mando.js', ("${informe?'Volver':'Seguir'}</span>`", "Volver</span>`"))

# Memoria: al salir a medio minijuego quedaban puestas dos escuchas de errores que retenían la partida entera.
v('fiesta.js', ("addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);\n", "addEventListener('error', onErr); addEventListener('unhandledrejection', onErr); G._fzQuita = () => { removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr); G._fzQuita = null; };\n"))
v('fiesta.js', ("const leave = () => { if (!S) return;", "const leave = () => { if (!S) return; G._fzQuita && G._fzQuita();"))

# La envoltura del conteo se creaba dentro de la primera escena y la retenía toda la sesión: se arma fuera.
v('fiesta-escena.js', ("let pendingDress = null;\n", "let pendingDress = null;\nconst envuelveConteo = C => { const cd = C.countdown; C.countdown = function () { if (pendingDress) pendingDress(); return cd.apply(this, arguments); }; C._dz = 1; };\n"))
v('fiesta-escena.js', ("""      const cd = C.countdown;
      C.countdown = function () { if (pendingDress) pendingDress(); return cd.apply(this, arguments); };
      C._dz = 1;
""", "      envuelveConteo(C);\n"))
v('fiesta-ritmo.js', ("const init = () => { wrapCpu(); wrapRuns(); };", "const init = () => { wrapCpu(); wrapRuns(); };\nR.limpia = () => { ronda = undefined; R.pl = null; };"))
v('fiesta.js', ("G._fzClash = (i) => clashSpace(i);", "G._fzClash = (i) => clashSpace(i); G._vs = (i) => vsSpace(i);"))

# Lista de minijuegos: una foto de cada juego en lugar del mando genérico (las saca Exportar/fotos.swift).
v('fiesta.js', ("const art = glyph && G.FZ_GLYPHH && G.FZ_GLYPHH(glyph);", "const vid = G.FZ_CLIP && G.FZ_CLIP(x.M), art = `<img src=\"img/fiesta/fotos/${vid ? vid.split('/').pop().replace('.mp4', '') : x.t + '-' + x.k}.jpg\" alt=\"\">`;"))
# En la lista de minijuegos todos los botones están a la vista: medir los 83 en cada paso del foco costaba 60 ms.
v('gamepad.js', ("return $$('button:not(:disabled):not(#fztx)', sala).filter(visible);", "return $$('button:not(:disabled):not(#fztx)', sala);"))

# En el remate en pareja el lanzamiento ya no existe y la gema enlazada cortaba el dibujo.
v('fiesta-shuriken.js', ("limitar((f.t-.185)*4)", "limitar(((f?f.t:9)-.185)*4)"))
