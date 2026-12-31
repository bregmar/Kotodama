#!/usr/bin/env python3
# Interfaz de decisiones de Apple TV. Las cuentas usan el tiempo de la propia partida.
import sys
D = sys.argv[1]
def v(f, *P):
    t = open(D + '/' + f).read()
    for a, b in P: assert t.count(a) == 1, (f, a[:90], t.count(a)); t = t.replace(a, b)
    open(D + '/' + f, 'w').write(t)
# Jan-ken-pon ya tiene una ventana de 7 s (2 s después de tres rondas sin
# pulsaciones). Un único reloj por ronda y limpieza incluso al salir por pausa.
v('fiesta-minis-janken.js',
 ("el.classList.add('jk-pad');", "el.classList.add('jk-pad'); for(const b of el.querySelectorAll('button'))b.dataset.secreto='1';"),
 ("await F.runLoop(st, t => { if (fuera()) return true; P.forEach((p, i) => { if (p.cpu && p.sel < 0", """const relojTV=F.clock(tope);
        try { await F.runLoop(st, t => { if (fuera()) return true; relojTV.set(t); P.forEach((p, i) => { if (p.cpu && p.sel < 0"""),
 ("|| t > tope; });", "|| t >= tope; }); } finally { relojTV.rm(); }"))
# Mantener el centro libre durante el guiño. El tiempo del papel y el del
# voto ocupan el margen superior, sin dar pistas de quién pulsó.
v('fiesta-eq-mascaras.js',
 ("""      else if(juego){
        const R=d*.043;
        oval(g,w/2,centro,R,R,tinta,oro,d*.004);
        texto(g,String(cuenta),w/2,centro,fs,oro);
      }""",""),
 ("(destapa?'+'+s.aciertos:cuenta+' s')","(destapa?'+'+s.aciertos:trad('Elige una dirección y confirma'))"),
 ("    etiqueta(aviso,w*.5,h*.067,c,fs*1.08,w*.80);","""    const eligeTV=(m===1||m===3)&&juego||s.fase==='papel';
    etiqueta(aviso,w*.5,h*.067,c,fs*1.08,eligeTV?w*.64:w*.80);
    if(eligeTV)etiqueta(cuenta+' s',w*.855,h*.067,cuenta<=2?rojo:oro,fs*1.05,w*.126);"""))
# El mando virtual no debe moverse ni animar el botón durante el voto.
v('fiesta-eq-festival.js',
 ("if(pads)for(const b of Object.values(pads.btns)){","""if(pads)for(const b of Object.values(pads.btns)){
        if(modo===1||modo===3){
          b.dataset.secreto='1';
          const palanca=b.parentElement.parentElement.querySelector('.stick');
          if(palanca)palanca.dataset.secreto='1';
        }"""))
v('fiesta-equipos.js',
 ("knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;", "if(!st.dataset.secreto)knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;"),
 ("knob.classList.add('on'); st.classList.add('on');","if(!st.dataset.secreto){knob.classList.add('on'); st.classList.add('on');}"),
 ("b.classList.add('hit'); onBtn(i, true);","if(!b.dataset.secreto)b.classList.add('hit'); onBtn(i, true);"))
# El reloj común de Arcade indica la duración del minijuego. En las rondas
# cortas de dirección queda también la fracción de segundo en la barra.
v('fiesta-arcade-pista.js',
 ("const d=w*.72,z=x-d/2;", "const decide=guia||color||ninja,d=w*.72-(decide?24:0),z=x-d/2+(decide?12:0);"),
 ("r(z-1,118,d+2,6,tinta);r(z,119,d*fase(),4,q.color);","""const fraccion=fase();
          const falta=Math.max(0,inicios[tanda+1]-A.t);
          r(z-1,118,d+2,6,tinta);r(z,119,d*(decide?1-fraccion:fraccion),4,decide&&falta<=.4?coral:q.color);
          if(decide&&!q.ya)texto((Math.ceil(falta*10)/10).toFixed(1)+' s',z-14,121,blanco,9,24);"""),
 ("if(margen)r(z+d*margen[0],119", "if(margen)r(z+d*(decide?1-margen[1]:margen[0]),119"))
v('fiesta-arcade-pista.js',
 ("x,color?109:129,blanco,9", "x,109,blanco,9"))
