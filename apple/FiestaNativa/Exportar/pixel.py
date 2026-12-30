#!/usr/bin/env python3
# Shibuya Arcade (el tablero pixelado) en la tele, de lo que pidió Mario jugando el 2026-12-30.
import sys
D = sys.argv[1]
def v(f, *P):
    t = open(D + '/' + f).read()
    for a, b in P: assert t.count(a) == 1, (f, a[:90], t.count(a)); t = t.replace(a, b)
    open(D + '/' + f, 'w').write(t)
v('fiesta-pixel.js',
  # Dura la mitad de la partida y al menos tres rondas. Sin tormenta de tinta ya no hay que esquivar su ronda.
  ("const noches=Math.max(2,Math.round(n*.25));", "const noches=Math.min(n-1,Math.max(3,Math.round(n*.5)));"),
  ("const fechas=agenda(s.rounds,c?.tinta);", "const fechas=agenda(s.rounds);"),
  # Un cuadro que falla no acaba con el mundo pixelado; solo si falla un segundo entero seguido.
  ("    try{return escena.dibujar(now);}\n    catch(e){console.warn('Shibuya vuelve al tablero',e);st.sinPixel=true;quitar(s);return false;}",
   "    try{const r=escena.dibujar(now);st.fallosPixel=0;return r;}\n    catch(e){const n=st.fallosPixel=(st.fallosPixel||0)+1;if(n===1)console.warn('Shibuya pixelado: '+(e&&e.stack||e));if(n<60)return true;st.sinPixel=true;quitar(s);return false;}"),
  # El juego sale al azar, sin menú. No vuelve uno ya jugado (tampoco de otra partida) mientras queden nuevos.
  ("  if(indices.every(i=>!A.human(i)))return lista[0];\n", """  let vistos=[];
  try{vistos=JSON.parse(localStorage.kFzArcadeVistos||'[]');}catch(e){}
  if(!Array.isArray(vistos))vistos=[];
  let nuevos=lista.filter(m=>!vistos.includes(m.id)&&!s.mec.pixel.visitas.includes(m.id));
  if(!nuevos.length){
    // Se acabaron: vuelve a poder salir la mitad que hace más tiempo no se juega.
    const hace=lista.slice().sort((a,b)=>vistos.lastIndexOf(a.id)-vistos.lastIndexOf(b.id));
    nuevos=hace.slice(0,Math.ceil(hace.length/2));
  }
  const m=nuevos[Math.floor(Math.random()*nuevos.length)];
  localStorage.kFzArcadeVistos=JSON.stringify([...vistos.filter(id=>id!==m.id),m.id]);
  return m;
"""))
# Al elegir ruta, la que está marcada en las tarjetas se ve gruesa en el mapa y las demás se apagan.
v('fiesta.js',
  ("border.setAttribute('stroke-width', '11');\n      svg.append(border, line); lines.push({ nodes, border, line });\n      r.path.slice(0,-1).forEach((k,j) => pin(k, j + 1, 'fz-dot', r.col));",
   "border.setAttribute('stroke-width', '11');\n      svg.append(border, line); const desde = pins.length; lines.push({ nodes, border, line });\n      r.path.slice(0,-1).forEach((k,j) => pin(k, j + 1, 'fz-dot', r.col)); lines.at(-1).pasos = pins.slice(desde);"),
  ("  const draw = () => {\n    const W = layer.clientWidth, H = layer.clientHeight;\n    if (W !== w",
   """  let marcada = -1, mirada = 0;
  const marcar = () => {
    const ahora = performance.now(); if (overview || lines.length < 2 || ahora - mirada < 90) return; mirada = ahora;
    const b = panel.querySelector('.gp-focus'), j = b && b.dataset.k !== undefined && +b.dataset.k < lines.length ? +b.dataset.k : -1;
    if (j === marcada) return; marcada = j;
    lines.forEach((r, n) => { const si = j === n, no = j >= 0 && !si;
      r.line.setAttribute('stroke-width', si ? '13' : '6'); r.border.setAttribute('stroke-width', si ? '21' : '11'); r.border.setAttribute('stroke', si ? '#fff' : '#171342');
      r.line.setAttribute('opacity', no ? '.4' : '1'); r.border.setAttribute('opacity', no ? '.4' : '1'); r.pasos.forEach(({ el }) => { el.style.opacity = no ? '.45' : '1'; }); });
    if (j >= 0) svg.append(lines[j].border, lines[j].line);
  };
  const draw = () => {
    marcar();
    const W = layer.clientWidth, H = layer.clientHeight;
    if (W !== w"""))
# «Cuatro orillas»: cancha cuadrada, así todos defienden lo mismo, y los saques se reparten en vueltas: uno para cada quien, en orden al azar.
v('fiesta-arcade-juegos.js',
  ("  const b={}, largo=equipo?57:todos?48:62;\n", "  const b={}, largo=equipo?57:todos?48:62, X0=todos?(W-H)/2:0, X1=W-X0;\n  let vuelta=[];\n  const turnoSaque=()=>{if(!vuelta.length){vuelta=[0,1,2,3];for(let i=3;i>0;i--){const j=A.dado(i+1);[vuelta[i],vuelta[j]]=[vuelta[j],vuelta[i]];}}return vuelta.pop();};\n"),
  ("  saque(A.dado(todos?4:2));\n", "  saque(todos?turnoSaque():A.dado(2));\n"),
  ("saque(todos?A.dado(4):lado);", "saque(todos?turnoSaque():lado);"),
  ("    q.min=equipo?160*(i%2):0;\n    q.max=equipo?q.min+160:q.vertical?H:W;\n", "    q.min=equipo?160*(i%2):q.vertical?0:X0;\n    q.max=equipo?q.min+160:q.vertical?H:X1;\n"),
  ("    b[eje]=signo>0?13:(vertical?W:H)-13;\n", "    b[eje]=signo>0?(vertical?X0:0)+13:(vertical?X1:H)-13;\n"),
  ("const x=b.x<12?2:b.x>W-12?3:-1,y=", "const x=b.x<X0+12?2:b.x>X1-12?3:-1,y="),
  ("const tx=(x===2?12-b.x:b.x-W+12)/", "const tx=(x===2?X0+12-b.x:b.x-X1+12)/"),
  ("b.x=x===2?13:W-13;b.y=y===1", "b.x=x===2?X0+13:X1-13;b.y=y===1"),
  ("        const x=[160,160,6,314][i],y=[182,6,94,94][i];\n        r(x-(i<2?147:4),y-(i<2?4:81),i<2?294:8,i<2?8:162,p[i].color+'38');\n      }\n      for(const x of [14,306])",
   "        const x=[160,160,X0+6,X1-6][i],y=[182,6,94,94][i];\n        r(x-(i<2?81:4),y-(i<2?4:81),i<2?162:8,i<2?8:162,p[i].color+'38');\n      }\n      for(const [x,s] of [[0,1],[X1,-1]]){r(x,0,X0,H,'#0a0b2bd9');r(s>0?X0-3:X1,0,3,H,oro);r(s>0?X0-5:X1+4,0,1,H,'#ffe8be66');}\n      for(const x of [X0+14,X1-14])"),
  ("const x=v?(zona===2?4:W-4):marca,", "const x=v?(zona===2?X0+4:X1-4):marca,"),
  ("for(let k=0;k<29;k++)g.r(11*k,93,", "for(let k=0;k<29;k++)if(11*k>=X0&&11*k+6<=X1)g.r(11*k,93,"),
  ("const tx=((b.vx<0?12:W-12)-b.x)/b.vx,ty", "const tx=((b.vx<0?X0+12:X1-12)-b.x)/b.vx,ty"),
  ("const x=q.vertical?q.lado===2?4:W-10:q.pos", "const x=q.vertical?q.lado===2?X0+4:X1-10:q.pos"),
  ("const d=Math.min((W/2-12)/Math.abs(b.vx),", "const d=Math.min(((X1-X0)/2-12)/Math.abs(b.vx),"))
# Todos los juegos del salón se pueden practicar. Solo el jugador 1 elige entre practicar y jugar; la práctica no da fichas y se termina con volver.
v('fiesta-arcade-sala.js',
  ("    const fondo=q.vertical?W:H, pos=q.vertical?b.x:b.y;\n    const dist=hacia>0?fondo-12-pos:pos-12;", "    const borde=q.vertical&&A.id==='cuatro'?(W-H)/2:0, fondo=q.vertical?W-borde:H, pos=q.vertical?b.x:b.y;\n    const dist=hacia>0?fondo-12-pos:pos-12-borde;"),
  ("{x:q.lado===2?17:83,y:50,dir,color}", "{x:partida.id==='cuatro'?(q.lado===2?34:66):q.lado===2?17:83,y:50,dir,color}"),
  ("  const partida=simular(id,R.rivales(ficha,grupo),seed,sonido);\n", "  let partida=simular(id,R.rivales(ficha,grupo),seed,sonido),practica=false,elegido=0;\n  const en=()=>!!(window.KFJ&&KFJ.en);\n"),
  ('<button class="fxa-entrar" type="button"></butto', '<span class="fxa-elige" hidden></span><button class="fxa-practica" type="button" hidden></button><button class="fxa-entrar" type="button"></butto'),
  ("    if(grabable&&!cinta&&permitido", "    if(grabable&&!practica&&!cinta&&permitido"),
  ("  let red;\n  const ocultar=()=>{", """  const jefe=()=>{const k=G.GP?.jefe?.();return k==null?null:k;};
  const botones=()=>{
    const ver=modo==='guia'&&cuantos>0&&!opciones.demo,pr=$('.fxa-practica'),el=$('.fxa-elige');
    pr.hidden=!ver;pr.textContent=en()?'Practice':'Practicar';
    pr.classList.toggle('fxa-sel',ver&&elegido===0);continuar.classList.toggle('fxa-sel',ver&&elegido===1);
    const k=jefe(),j=k==null?null:G.GP.playerOf?.(k),q=ver&&cuantos>1&&j!=null?S.pl[j]:null;
    el.hidden=!q;if(q)el.textContent=en()?q.name+' chooses':'Elige '+q.name;
    if(practica&&(modo==='juego'||modo==='cuenta'))$('.fxa-pista').textContent=en()?'Practice, no coins. Press back to finish.':'Práctica, sin fichas. Pulsa volver para terminar.';
  };
  const nueva=sem=>{partida=simular(id,R.rivales(ficha,grupo),sem,sonido);partida.reducido=reducido;for(const c of tarjetas)c.antes=undefined;};
  const practicar=()=>{if(fin||modo!=='guia')return;practica=true;nueva(seed+77);cambiar('cuenta');};
  const acabar=()=>{practica=false;elegido=1;nueva(seed);cambiar('guia');};
  let red;
  const ocultar=()=>{"""),
  ("    ocultar();instruccion();\n    quitarSitios?.()", "    ocultar();instruccion();botones();\n    quitarSitios?.()"),
  ("    if(modo==='guia')cambiar('cuenta');\n", "    if(modo==='guia'){if(elegido===0&&!$('.fxa-practica').hidden)practicar();else cambiar('cuenta');}\n"),
  ("    if(modo==='pausa')accion();\n    else if(modo!=='resultado')", "    if(practica){acabar();return;}\n    if(modo==='pausa')accion();\n    else if(modo!=='resultado')"),
  ("    if(modo==='guia'&&e.code==='KeyR')", "    if(modo==='guia'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){elegido=e.code==='ArrowRight'?1:0;botones();return;}\n    if(modo==='guia'&&e.code==='KeyR')"),
  ("    lectores.set(gp.index,{a:datos.a,plus,volver,cambio});\n", "    lectores.set(gp.index,{a:datos.a,plus,volver,cambio,x:Math.sign(datos.x)});\n"),
  ("    if(old){\n      if(modo==='guia'&&cambio", "    if(old){\n      if(modo==='guia'){\n        if(jefe()!=null&&k!==jefe())return true;\n        const lado=Math.sign(datos.x);\n        if(lado&&lado!==old.x&&!$('.fxa-practica').hidden){elegido=lado>0?1:0;botones();window.sonInicio?.('mover',.45);return true;}\n      }\n      if(modo==='guia'&&cambio"),
  ("        if(partida.fin){\n          if(cinta?.activa){", "        if(partida.fin&&practica)acabar();\n        else if(partida.fin){\n          if(cinta?.activa){"),
  ("  continuar.onclick=accion;", "  continuar.onclick=()=>{if(modo==='guia')elegido=1;accion();};$('.fxa-practica').onclick=practicar;"),
  ("  G.GP_SEL=mando;instruccion();bucle(", "  G.GP_SEL=mando;instruccion();botones();bucle("))
# Tren de medianoche: una sola pregunta. Antes seguían la liebre Mio, «¿Dónde te bajas?», islas y cartas, y nadie entendía qué ganaba.
v('fiesta-pasajes.js',
  ("ficha:['夜','El último tren de Shibuya',billete,null,'Andén de medianoche','Próxima parada desconocida'],",
   "ficha:window.KFJ&&KFJ.en?['夜','The midnight train','Your ticket: '+(acierto?'the SUN':'the MOON'),null,'Which car do you board?','']:['夜','El tren de medianoche','Tu boleto: '+(acierto?'el SOL':'la LUNA'),null,'¿A qué vagón subes?',''],"),
  ("return id==='shibuya'?'Recuerda el billete del último tren.'", "return id==='shibuya'?(window.KFJ&&KFJ.en?'On the midnight train, board the car that matches your ticket.':'En el tren de medianoche, sube al vagón que tiene el dibujo de tu boleto.')"),
  ("shibuya:'Recuerda el dibujo del billete. Si ves un gato en el tren, síguelo hasta su barrio.'", "shibuya:window.KFJ&&KFJ.en?'On the midnight train, board the car that matches your ticket.':'En el tren de medianoche, sube al vagón que tiene el dibujo de tu boleto.'"))
v('fiesta-rutas.js',
  ("    }else plan.texto=p.ficha[2]+'. Si aciertas, todos ganan 2 fichas.';\n", """    }
    const E=(x,y)=>window.KFJ&&KFJ.en?y:x,sol=p.acierto===1;
    plan.texto=E('Tu boleto tiene '+(sol?'un SOL':'una LUNA')+'. Sube al vagón con ese mismo dibujo y todos ganan 2 fichas.','Your ticket shows '+(sol?'a SUN':'a MOON')+'. Board the car with the same picture and everyone wins 2 coins.');
    plan.opciones=[E('Vagón de la luna','Moon car'),E('Vagón del sol','Sun car')];
"""),
  ("      e.rotulo(plan.opciones[op],'Busca a '+nombres[op]);\n", "      e.rotulo(plan.opciones[op],p.ficha[2]);\n"),
  ("      e.rotulo(nombres[op],acierta?'Tu billete coincide':'Tu billete es del otro vagón');\n", """      viaje.auxilio=!acierta;
      plan.resultados[op]=acierta?E('¡Es tu vagón! +2 fichas para todos','That is your car! +2 coins for everyone'):E('Era el otro vagón. +1 ficha para todos','It was the other car. +1 coin for everyone');
      e.util?.bell?.(acierta?970:640,.12,.62,.054);
      return op;
"""),)
v('fiesta-arcade-sala.js', ("modo==='resultado'?'Fin':Math.max(0,", "modo==='resultado'?'Fin':(practica?(en()?'Practice · ':'Práctica · '):'')+Math.max(0,"))
# De quién es el turno: medallón con la cara y el nombre en los menús del tablero y al tirar el dado.
v('fiesta.js', ("const ask = (html, btns, dis = [], cls = '') => new Promise(res => {\n", """G.FZ_QUIEN = () => { const i = S?.who, p = S?.pl?.[i]; if (!p) return '';
  const n = String(p.name || '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  return `<div class="fz-quien" style="--qc:${COLS[i % 4]}"><img src="${img(p.c)}" alt=""><b>${n}</b></div>`; };
"""+"const ask = (html, btns, dis = [], cls = '') => new Promise(res => {\n"),
  ("  G.FZ_CUADRO && G.FZ_CUADRO.ask(o);\n  let hecho", "  G.FZ_CUADRO && G.FZ_CUADRO.ask(o);\n  if (/fz-bolsa|fz-fork|fz-encuentro/.test(cls)) o.querySelector('.fz-ask')?.insertAdjacentHTML('beforeend', G.FZ_QUIEN());\n  let hecho"))
v('fiesta-dado.js', ("  box.innerHTML = `<button class=\"fz-roll fz-hit\">", "  box.innerHTML = `${window.K?.games?.FZ_QUIEN?.() || ''}<button class=\"fz-roll fz-hit\">"))
# En el turno de alguien manda solo su control. Antes, si llevaba 90 s sin tocarlo, cualquier otro podía tirar su dado.
# Si su control se desconecta, o nunca lo eligió ni lo usó, los demás pueden seguir para no trabar la partida.
v('gamepad.js', ("return w < 0 || w >= n || w === k || !(st[w] && performance.now() - (st[w].used || -1e9) < 90000); };",
  "return w < 0 || w >= n || w === k || locals(s).length < 2 || !(st[w]?.used || G.FZ_ASIENTO?.[plazas.get(s)?.indices[w]] === seat); };"))
# El tesoro del ciervo, rehecho (ciervo.js): gema en el centro, embestida para tirarla y final que vale doble.
import os
CIERVO = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ciervo.js')).read()
v('fiesta-arcade-juegos.js',
  ("juego('coronas','El tesoro del ciervo','Toca al portador para quitarle la gema. Cada medio segundo que la conserves ganas un punto.','Persigue','bosque',22,patio);",
   CIERVO + "juego('coronas','El tesoro del ciervo',window.KFJ&&KFJ.en?'Grab the gem in the center: you score while you hold it. If a rival has it, dash into them and it returns to the center.':'Toma la gema del centro: sumas mientras la llevas. Si la tiene un rival, embístelo y la gema vuelve al centro.',window.KFJ&&KFJ.en?'Dash':'Embiste','bosque',30,ciervo);"))
v('fiesta-arcade-sala.js',
  ("'foco','coronas','paquetes'", "'foco','paquetes'"),
  ("new Set(['cometa',", "new Set(['coronas','cometa',"),
  ("  coronas:['Atrapa la gema','Consérvala para sumar'],", "  coronas:window.KFJ&&KFJ.en?['Get the gem in the center','Dash to knock it loose']:['Toma la gema del centro','Embiste para tirarla'],"))
# Gran tambor del río (tambor.js): canción propia y círculos que llegan al compás.
TAMBOR = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tambor.js')).read()
v('fiesta-arcade-pista.js',
  ("juego('pulso','Gran tambor del río','Cuando el aro dorado coincida con el tambor, toca una vez. El golpe exacto vale tres.','Toca','noche',23,feria);",
   TAMBOR + "juego('pulso','Gran tambor del río',window.KFJ&&KFJ.en?'Follow the song: hit when each circle reaches your drum. Gold counts double. On the long bar, drum as fast as you can!':'Sigue la canción: golpea cuando cada círculo llegue a tu tambor. El dorado vale doble. En la barra larga, ¡golpea muy rápido!',window.KFJ&&KFJ.en?'Hit':'Golpea','noche',35,tamborRio);"))
v('fiesta-arcade-sala.js',
  ("  pulso:['Espera que cierre','Golpe exacto +3'],", "  pulso:window.KFJ&&KFJ.en?['Hit when the circle arrives','Follow the music']:['Golpea al llegar el círculo','Sigue la música'],"),
  ("  function paso(ahora) {\n    if(fin)return;\n", "  const festival=R.festival?.(id);festival?.prepara();\n  function paso(ahora) {\n    if(fin)return;\n    const musica=festival?.sigue(modo==='juego'&&!window.kPause?.paused&&!document.hidden&&!partida.fin,partida.t,suave?.84:1);\n"),
  ("        acum+=dt*(suave?.84:1);\n", "        acum+=dt*(suave?.84:1);\n        if(musica!=null)acum=L(musica-partida.t,0,.25);\n"),
  ("    fin=true;cancelAnimationFrame(raf);observador.disconnect();", "    fin=true;festival?.para();cancelAnimationFrame(raf);observador.disconnect();"))
