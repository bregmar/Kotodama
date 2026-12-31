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
# El papel se entrega solo a las personas. Hay tiempo para pasar el mando
# y las pulsaciones durante el aviso previo no abren el sobre.
v('fiesta-eq-oni.js',
 ("s.fase='papel';s.reloj=10;", "s.fase='ojos';s.reloj=4;"),
 ("else cambiar(s,'papel',10);", "else cambiar(s,'ojos',4);"),
 ("if(baja&&s.t-s.cambio>.35){s.ver=true;s.reloj=3.5;}", "if(baja&&!s.ver){s.ver=true;s.reloj=5;}"),
 ("s.ver=false;cambiar(s,'ocultar',.55);", "s.ver=false;cambiar(s,'ocultar',1.65);"),
 ("if(s.fase==='papel'){if(!s.reloj)siguientePapel(s);return;}", """if(s.fase==='ojos'){if(!s.reloj)cambiar(s,'papel',10);return;}
  if(s.fase==='papel'){
    if(!s.reloj){s.ver=false;cambiar(s,'ocultar',1.65);}
    return;
  }"""),
 ("s.m>1?.85:Math.min", "s.m>1?1.75:Math.min"),
 ("const textos=[","const tv=(a,b)=>window.KFJ?.en?b:a;\nconst textos=["),
 ("'Solo mira tu papel. Los demás apartan la vista.','Elige a alguien con la palanca y pulsa para guiñar o acusar.','Un ojo cerrado delata al oni. Cada detective tiene una acusación.'",
  """tv('En tu turno, mira tu papel a solas.','Look at your role when your turn comes.'),
   tv('Oni, señala una cara y confirma para dormirla. Duerme a todos para ganar.','Oni, point at a face and confirm to put it to sleep. Put everyone to sleep to win.'),
   tv('Detectives, acusen al que cierra un solo ojo. Un voto por persona. Basta un acierto.','Detectives, accuse the one who closes just one eye. One vote each. One correct vote wins.')"""),
 ("'Evita el farol del oni.','Elige una dirección en secreto.','ELEGIR','Confirma antes de que suene la campana.'",
  """tv('Escóndete del oni durante 5 noches.','Hide from the oni for 5 nights.'),tv('Señala un farol en secreto.','Point at a lantern in secret.'),tv('ELEGIR','PICK'),tv('Confirma a tiempo o el oni te atrapa.','Confirm in time or the oni catches you.')"""),
 ("'Adivina dónde se esconden.','Elige un farol con la palanca.','BUSCAR','Cada coincidencia suma una captura.'",
  """tv('Busca a los viajeros durante 5 noches.','Hunt for travelers for 5 nights.'),tv('Señala dónde buscar.','Point where to look.'),tv('BUSCAR','SEARCH'),tv('Atrapas a todos los de ese farol.','Catch everyone at that lantern.')"""))
v('fiesta-como.js',
 ("const t=card(side,rol,meta,mover,boton,accion);","""const objetivo=M.festival===1&&side===1?
        (window.KFJ?.en?'Make '+(n===3?4:3)+' captures in 5 nights.':'Logra '+(n===3?4:3)+' capturas en 5 noches.'):meta;
      const t=card(side,rol,objetivo,mover,boton,accion);"""))
v('fiesta-eq-festival.js',
 ("if(s.fase==='jugar'){","""if(modo===3&&(s.fase==='papel'||s.fase==='ocultar'||s.fase==='ojos')){
            // Señal de entrega y de apertura de ojos igual para ambos bandos.
            G.FZK.tone?.(s.fase==='ocultar'?820:s.fase==='papel'?610:440,0,.12,'sine',.055);
            decorado.dibuja(s);
          }
          if(s.fase==='jugar'){"""),
 ("s.ver=false;\n        s.reloj=8;", "s.ver=false;\n        s.fase='ojos';s.cambio=s.t;s.reloj=4;"))
from pathlib import Path
caras = Path(D, 'fiesta-eq-mascaras.js').read_text()
tarjeta = caras[caras.index('    if(tarjeta){'):caras.index('    }else if(m===0){',caras.index('    if(tarjeta){'))]
v('fiesta-eq-mascaras.js',
 ("function teatro(cv,pl,m){",Path(__file__).with_name('sobre.js').read_text()+"\nfunction teatro(cv,pl,m){"),
 ("const tarjeta=s.fase==='papel'||s.fase==='ocultar';","const tarjeta=s.fase==='ojos'||s.fase==='papel'||s.fase==='ocultar';"),
 (tarjeta,"""    if(tarjeta){
      sobreTV(g,s,carga,cara,w,h,quieto);return;
"""),
 ("if(s.fase==='inicio'){", """if(m===3&&s.fase==='jugar'){
      nota=window.KFJ?.en?'Point at a face and confirm. One vote each.':'Señala una cara y confirma. Un voto por detective.';
    }
    if(s.fase==='inicio'){"""),
 ("aviso=trad(nombres[m]);nota=trad('Prepárate')+'  '+cuenta;",
  """aviso=m===3?(window.KFJ?.en?'Everyone open your eyes':'Todos abran los ojos'):trad(nombres[m]);
      nota=m===3?(window.KFJ?.en?'One eye is a wink. Two eyes are a blink.':'Un ojo es un guiño. Dos ojos son un parpadeo.'):trad('Prepárate')+'  '+cuenta;"""),
 ("s.fase==='papel';\n    etiqueta(aviso", "s.fase==='inicio'&&m===3;\n    etiqueta(aviso"),
 ("const radio=d*(guino?v?.147:.135:v?.103:.107);","const radio=d*(guino?v?.147:.144:v?.103:.111);"),
 ("g.translate(-1.49,0);","""g.translate(-1.49,0);
  oval(g,.115,.034,.373,.373,'#100f2eb8');
  oval(g,.115,0,.343,.343,banda(g,-.32,.64,'#57476e','#231c44'),oro,.029);"""),
 ("[.096,-.126,.19,-.13,.19,-.16,.364,0,.19,.16,.19,.13,.096,.126,.2,0]","[-.057,-.102,.15,-.102,.15,-.20,.378,0,.15,.20,.15,.102,-.057,.102,.024,0]"),
 ("linterna(g,0,radio*.51,radio*.49,tono);g.restore();","""linterna(g,0,radio*.51,radio*.49,tono);
          oval(g,0,radio*.49,radio*.30,radio*.30,'#ffedb9',tinta,2);
          if(i===0)estrella(g,0,radio*.49,radio*.225,tinta);
          else if(i===1){
            oval(g,0,radio*.49,radio*.19,radio*.19,tinta);
            oval(g,radio*.078,radio*.435,radio*.15,radio*.15,'#ffedb9');
          }else if(i===2){
            for(let k=0;k<5;k++)oval(g,Math.sin(k*tau/5)*radio*.118,radio*(.49-Math.cos(k*tau/5)*.118),radio*.085,radio*.085,tinta);
          }else forma(g,[-radio*.21,radio*.62,0,radio*.30,radio*.21,radio*.62],tinta);
          g.restore();"""))
# Separar las dos flechas del eje vertical. El retrato superior lleva
# nombre en su borde inferior y el oni ocupa el centro de Cuatro faroles.
v('fiesta-eq-mascaras.js',
 ("if(!p?.fuera)flecha(g,x,y,radio,ang,tono);","""if(!p?.fuera){
          if(i%2===0)flecha(g,x,y,radio,ang,tono);
          else{
            const signo=i===1?-1:1;
            // El símbolo apunta hacia el propio retrato sin tocar la etiqueta.
            flecha(g,x+d*(guino?.224:.195),y+signo*(guino?.195:.146)*d,radio,ang,tono);
          }
        }"""),
 ("h*.216:centro", "h*.223:centro"),
 ("const radio=d*(guino?v?.147:.144:v?.103:.111);","const radio=d*(guino?v?.147:.139:v?.103:.102);"),
 ("if(!guino)actor(rey,w/2,centro+d*.093,d*.19,true);","if(!guino)actor(rey,w/2,centro+d*.095,d*.18,true);"))
