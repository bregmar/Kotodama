#!/bin/bash
# Copia a Datos/juego el código original de los minijuegos; la app lo ejecuta sin cambiarlo.
cd "$(dirname "$0")/../../.." && D=apple/FiestaNativa/Datos/juego && mkdir -p "$D" && cp vendor/three.js fiesta-boards.js fiesta-scene.js fiesta-minis.js fiesta-fx.js fiesta-aves.js fiesta-fx2.js fiesta-paisaje2.js fiesta-paisaje.js fiesta-escena.js fiesta-look.js fiesta-cesped.js fiesta-daruma3d.js fiesta-caballo.js fiesta-vista.js fiesta-minis3.js fiesta-minis-grupo.js fiesta-minis-taru.js fiesta-minis-sumo.js fiesta-minis-mochi.js fiesta-solo-yabusame.js "$D/" && cp apple/FiestaNativa/App/motor/*.js "$D/" && python3 - "$D/sonidos-web.js" <<'P'
import re,sys
t=open('fiesta.js').read(); a=t.index('const sfx = {'); b=t.index('\n};',a)+3
extra=[re.search(r'^const '+k+r' *=.*$',t,re.M).group(0) for k in ('PENTA','bell') if re.search(r'^const '+k+r' *=.*$',t,re.M)]
open(sys.argv[1],'w').write("// Efectos originales de fiesta.js; la app solo pone los osciladores.\nvar rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>b==null?Math.floor(Math.random()*a):Math.floor(a+Math.random()*(b-a+1)),ac=()=>null,tone=(f,t,d,q,v,f2)=>nTono(f||0,t||0,d||.1,String(q||'sine'),Math.min(.2,v==null?.1:v),f2||0),fxNoise=(t,d,v,f)=>nTono(f||900,t||0,d||.1,'ruido',v||.1,0);\n"+'\n'.join(extra)+'\n'+t[a:b]+'\n')
P
ls "$D" | wc -l
