#!/usr/bin/env python3
# Pedidos de la familia de Mario tras jugar (2026-12-30): quién manda antes del minijuego, premio de equipos y tormenta de tinta.
import sys
D = sys.argv[1]
def v(f, a, b):
    t = open(D + '/' + f).read(); assert t.count(a) == 1, (f, a[:90], t.count(a)); open(D + '/' + f, 'w').write(t.replace(a, b))
# Tormenta de tinta fuera (confusa y poco divertida). Una partida guardada a medias la cierra sin preguntas y recupera sus colores.
v('fiesta-cuentos.js', "if(c.sumi&&!c.sumi.fin&&s.round>c.sumi.inicio)await terminar(A,c.sumi);", "if(c.sumi&&!c.sumi.fin){c.sumi.fin=true;colorTablero(s,c.sumi);}")
v('fiesta-cuentos.js', "if(c.dias.tinta===s.round&&vivo(s)&&!G.FZ_COLOR?.tablero(s))await sumi(A,c);", "")
# Tanuki promete 9 fichas por ganar el minijuego: ganar en equipo paga lo mismo (antes 7).
v('fiesta.js', "const premioEquipo = victoria => (victoria ? 7 : 2)", "const premioEquipo = victoria => (victoria ? 9 : 2)")
# Antes del minijuego, solo el jugador 1 elige Practicar o Empezar. Los demás confirman «¡Listo!» con cualquier botón y lo quitan con «atrás».
v('gamepad.js', "  const previewPad = (mi, gp, k, i, c, ax, ay, now) => {", """  // El mando del primer jugador que tenga uno.
  const conectados = () => (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean);
  const jefe = () => { let q = 0, m = Infinity; conectados().forEach((g, k) => { const i = playerOf(k); if (i != null && i < m) { m = i; q = k; } }); return q; };
  const pon = (b, si) => { if (b && visible(b) && !b.disabled && b.classList.contains('on') !== si) b.click(); };
  const previewPad = (mi, gp, k, i, c, ax, ay, now) => {""")
v('gamepad.js', """    // Los demás mandos solo confirman su plaza. Un control sin plaza no lanza la partida.
    if (k) { if (hit && ready && visible(ready)) ready.click(); return; }
    const pool = introPool(mi, ready);
""", """    const atras = hit && c.held[1] && !c.held[0] && !c.held[9];
    if (k !== jefe()) { if (hit) pon(ready, !atras); return; }
    if (atras) return pon(ready, false);
    // Quien juega sin mando propio confirma con el del jugador 1.
    const conMando = conectados().map((g, q) => playerOf(q)).filter(q => q != null).map(q => introReady(mi, q));
    const pool = introPool(mi, ready).concat($$('[data-rd]', mi).filter(b => b !== ready && !conMando.includes(b) && visible(b) && !b.disabled));
""")
v('gamepad.js', "    if (hit && focus && pool.includes(focus)) focus.click();", "    if (hit && focus && pool.includes(focus)) { if (focus === ready) pon(ready, true); else focus.click(); }")
v('gamepad.js', "G.GP = { srCod, setFocus,", "G.GP = { jefe, srCod, setFocus,")
v('fiesta-previa.js', """          <button class="btn ghost" id="pr" data-tacto="opt">Practicar</button>""", """          ${(() => { const s = G._fz?.(), P = G.GP, i = allCpu || !P?.jefe ? null : P.playerOf(P.jefe()), q = i == null ? null : s?.pl[i]; return q && s.pl.filter(w => w.kind === 'human').length > 1 ? `<span class="fz-mp-jefe" style="--c:${G._fzCOLS?.[i] || '#ffd451'}">${window.KFJ && KFJ.en ? `<b>${esc(q.name)}</b> chooses` : `Elige <b>${esc(q.name)}</b>`}</span>` : ''; })()}<button class="btn ghost" id="pr" data-tacto="opt">Practicar</button>""")
# Tienda: al bajar se llega a «Salir de la tienda». Antes solo se salía con «atrás» y nadie lo sabía.
v('gamepad.js', "!(el.id === 'bk' && el.closest('.ar-ov'))", "!(el.id === 'bk' && el.closest('.ar-ov')) && !(el.id === 'out' && el.closest('.tn-shop'))")
# La estrella dorada siempre deja premio: si lo que pasa en el mapa no dio fichas ni artículo, +5 fichas (también a la compu).
v('fiesta.js', "    if (!await G.FZ_VIAJES?.visitar(i, A) && S === turno) {\n      if (S.nodes[p.pos].ev === 'ruleta')", "    const f0 = p.f, n0 = p.items.length;\n    if (!await G.FZ_VIAJES?.visitar(i, A) && S === turno) {\n      if (S.nodes[p.pos].ev === 'ruleta')")
v('fiesta.js', "    if (S !== turno) return;\n    hud();\n  } // casilla especial del tablero", "    if (S !== turno) return;\n    if (p.f <= f0 && p.items.length <= n0) { await banner(`<b>${window.KFJ && KFJ.en ? 'Golden star!' : '¡Estrella dorada!'}</b><small>${esc(p.name)}: +5 ${window.KFJ && KFJ.en ? 'coins' : 'fichas'}</small>`, 1700, 'gold'); if (S !== turno) return; addF(i, 5); }\n    hud();\n  } // casilla especial del tablero")
# Tanuki: voz de niño, grabada para él (tools/tanuki1), limpia: sin timbre añadido, sin cambios de velocidad y sin eco.
v('fiesta-premio.js', "snd/premio-v2/${id}.mp3", "snd/tanuki-v1/${id}.mp3")
v('fiesta-premio.js', "    K.VOZ?.narrar?.(src,k,t,0,b.duration);\n", "")
v('fiesta-tienda.js', "const getV = (k) => {", "const getV = (k0) => { const k = (K.VOZ?.lang?.() === 'en' ? 'en-' : 'es-') + k0;")
v('fiesta-tienda.js', "snd/tienda-tanuki/${k}.mp3", "snd/tanuki-v1/${k}.mp3")
v('fiesta-tienda.js', "const tomas={hola:[[0,1.35],[1.465,1.28]],gracias:[[0,.80],[.88,1.46]]};", "const tomasDe={hola:[[[0.08,2.364],[2.684,1.387]],[[0.08,1.927],[2.247,1.261]]],gracias:[[[0.08,1.405],[1.725,1.507]],[[0.08,1.461],[1.781,1.353]]]};\nconst tomas={get hola(){return tomasDe.hola[K.VOZ?.lang?.()==='en'?1:0]},get gracias(){return tomasDe.gracias[K.VOZ?.lang?.()==='en'?1:0]}};")
v('fiesta-tienda.js', "tomas[k][es?turnos[k]:0];\n  if(es)turnos[k]", "tomas[k][turnos[k]];\n  turnos[k]")
v('fiesta-tienda.js', "vel=k==='hola'?1.085:1.062", "vel=1")
v('fiesta-tienda.js', "  K.VOZ?.narrar?.(n,k==='hola'?'bienvenida':'gracias',t,inicio,dur,vel);\n", "")
import re
t = open(D + '/voces.js').read(); t, n = re.subn(r'const viajeCortes=.*', 'const viajeCortes=[[[0.08,2.863],[3.183,2.497],[5.92,1.995],[8.155,1.298],[9.693,1.74],[11.673,1.356],[13.269,1.402],[14.911,1.629],[16.78,1.48],[18.5,2.058],[20.798,2.519],[23.557,0.91]],[[0.08,1.871],[2.191,2.226],[4.657,1.131],[6.029,1.544],[7.813,1.325],[9.378,1.117],[10.735,1.039],[12.014,0.985],[13.238,1.002],[14.48,1.262],[15.982,1.51],[17.732,0.962]]];', t); assert n == 1; open(D + '/voces.js', 'w').write(t)
v('voces.js', "'snd/travesia-v1/'+id.slice(0,2)+'.mp3'", "'snd/tanuki-v1/'+id.slice(0,2)+'-viaje.mp3'")
v('voces.js', "velocidad=grulla?1.105:1.027;", "velocidad=1;")
v('voces.js', "f.gain.value=grulla?1.6:1.8;", "f.gain.value=0;")
v('voces.js', "    const curva=narrar(n,oficio,inicio,desde,duracion,velocidad);\n", "    const curva=null;\n")
# Artículos: fila de íconos grandes y, al lado, la explicación del que está elegido.
v('fiesta.js', "const useItem = async (i) => {\n", """const UN_DADO = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="udA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffe7c2"/></linearGradient></defs><path d="M32 4 58 17v29L32 60 6 46V17z" fill="#b8202e"/><path d="M32 5 57 17.5 32 30 7 17.500z" fill="url(#udA)"/><path d="M7 18.5 31 31v28L7 45.500z" fill="#f0503f"/><path d="M57 18.5 33 31v28l24-13.500z" fill="#d3303a"/><ellipse cx="32" cy="17.5" rx="6" ry="3.2" fill="#d3303a"/><g fill="#fff"><ellipse cx="14" cy="31" rx="2.8" ry="3.8"/><ellipse cx="24" cy="46" rx="2.8" ry="3.8"/><ellipse cx="39" cy="50" rx="2.6" ry="3.6"/><ellipse cx="45" cy="38.5" rx="2.6" ry="3.6"/><ellipse cx="51" cy="28" rx="2.6" ry="3.6"/></g></svg>';
const opBolsa = (L) => L.map(([ico, nom, exp, pre]) => `<i class="bo-i">${ico}${pre ? `<em><i class="fzq-coin"></i>${pre}</em>` : ''}</i><span class="bo-t" style="left:${L.length * 116 + 14}px"><b>${nom}</b><small>${exp}</small></span>`);
const useItem = async (i) => {
""")
v('fiesta.js', "p.items.map(id => `${G.FZ_ICO(id, 'sm')} Usar ${IT[id].n}<small>${IT[id].d}</small>`);", "p.items.map(id => [G.FZ_ICO(id), IT[id].n, IT[id].d]);")
f = D + '/fiesta.js'; t = open(f).read(); a = t.index('        opciones.push(`<span class="fz-doble">'); b = t.index('\n', a)
t = t[:a] + "        opciones.push([G.FZ_ICO('dado'+o.nd), window.KFJ && KFJ.en ? (o.nd === 3 ? 'Three dice' : 'Two dice') : (o.nd === 3 ? 'Tres dados' : 'Dos dados'), window.KFJ && KFJ.en ? `${o.coste} coins. Move ${factor*o.nd} to ${factor*6*o.nd} spaces. You keep ${o.quedan}.` : `Cuesta ${o.coste} fichas. Avanzas de ${factor*o.nd} a ${factor*6*o.nd} casillas. Te quedan ${o.quedan}.`, o.coste]);" + t[b:]; open(f, 'w').write(t)
v('fiesta.js', "[oferta?'Tirar un dado · Gratis':'Tirar un dado<small>Guarda tus artículos para después</small>', ...opciones, G.FZ_JUICE.mapBtn('')], [], 'fz-bolsa');", "opBolsa([[UN_DADO, 'Tirar un dado', p.items.length ? 'Guarda tus artículos para después' : (window.KFJ && KFJ.en ? 'It is free' : 'Es gratis')], ...opciones, [G.FZ_JUICE.mapIco(), 'Ver mapa', window.KFJ && KFJ.en ? 'Look at the board, then come back and choose' : 'Mira el tablero y vuelve aquí a elegir']]), [], 'fz-bolsa');")
