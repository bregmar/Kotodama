#!/bin/bash
# Copia a Datos/juego el código original de los minijuegos; la app lo ejecuta sin cambiarlo.
cd "$(dirname "$0")/../../.." && D=apple/FiestaNativa/Datos/juego && mkdir -p "$D" && cp vendor/three.js caras.js fiesta-rig.js fiesta-anim.js fiesta-zancada.js img/fiesta/caras.json fiesta-boards.js fiesta-scene.js fiesta-minis.js fiesta-fx.js fiesta-aves.js fiesta-fx2.js fiesta-paisaje2.js fiesta-paisaje.js fiesta-escena.js fiesta-look.js fiesta-cesped.js fiesta-daruma3d.js fiesta-caballo.js fiesta-vista.js fiesta-minis3.js fiesta-minis-grupo.js fiesta-minis-taru.js fiesta-minis-sumo.js fiesta-minis-mochi.js fiesta-solo-yabusame.js "$D/" && cp apple/FiestaNativa/App/motor/*.js "$D/" && python3 - "$D/sonidos-web.js" <<'P'
import re,sys
t=open('fiesta.js').read(); a=t.index('const sfx = {'); b=t.index('\n};',a)+3
extra=[re.search(r'^const '+k+r' *=.*$',t,re.M).group(0) for k in ('PENTA','bell') if re.search(r'^const '+k+r' *=.*$',t,re.M)]
open(sys.argv[1],'w').write("// Efectos originales de fiesta.js; la app solo pone los osciladores.\nvar rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>b==null?Math.floor(Math.random()*a):Math.floor(a+Math.random()*(b-a+1)),ac=()=>null,tone=(f,t,d,q,v,f2)=>nTono(f||0,t||0,d||.1,String(q||'sine'),Math.min(.2,v==null?.1:v),f2||0),fxNoise=(t,d,v,f)=>nTono(f||900,t||0,d||.1,'ruido',v||.1,0);\n"+'\n'.join(extra)+'\n'+t[a:b]+'\n')
P
# fiesta.js original con una ventanita para la app
python3 - "$D/fiesta.js" <<'P'
import sys
t=open('fiesta.js').read(); a='G._fzPjMon = '; assert t.count(a)==1
open(sys.argv[1],'w').write(t.replace(a,'G._ktv = { makeMon: (c, h) => makeMon(c, h), face: (v) => { FACE = v; }, S: (v) => { S = v; } }; '+a))
P
# ventanitas para guardar y reponer resultados ya calculados
python3 - "$D" <<'P'
import sys
D=sys.argv[1]
def v(f,a,b):
    t=open(f).read(); assert t.count(a)==1,(f,a); open(D+'/'+f.split('/')[-1],'w').write(t.replace(a,b))
v('fiesta-look.js','const relieves = new Map(), pendientes = new Map();','const relieves = new Map(), pendientes = new Map(); L._relieves = relieves; L._huecos = d => calcularHuecos(d);')
v('vendor/three.js','window.THREE={','window.THREE={AnimationClip:Ui,QuaternionKeyframeTrack:Jn,VectorKeyframeTrack:pi,NumberKeyframeTrack:jn,')
P
# la página completa: los mismos guiones y en el mismo orden que fiesta-japon.html
python3 - "$D" <<'P'
import re,sys,shutil
D=sys.argv[1]; L=[f for f in re.findall(r'<script[^>]*src="([^"?]*)',open('fiesta-japon.html').read()) if f!='guard.js']; N=[]
for f in L:
    n=f.split('/')[-1]; N.append(n[:-3])
    if n not in ('three.js','fiesta.js','fiesta-look.js'): shutil.copyfile(f,D+'/'+n)
i=N.index('three')+1; N[i:i]=['pantalla']
open(D+'/guiones.txt','w').write('\n'.join(['nav','dom']+N+['cocido','glsl','estandar','dibujo','mandos']))
P
mkdir -p "$D/modelos"; [ -f "$D/modelos/mono.glb" ] || /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc apple/FiestaNativa/Exportar/modelos.js -- "$PWD" "$PWD/$D/modelos" "$PWD/$D/nav.js"
# texturas de personajes en ASTC, que la gráfica lee sin descomprimir
pasa() { f="$1"; t=$(mktemp -d); sips -s format png "$f" --out "$t/a.png" > /dev/null && xcrun TextureConverter --compression_format=ASTC5x5 --compressor=ARM --compression_quality=Normal --max_extent=2048 --wrap_mode=Repeat --output="${f%.webp}.ktx" "$t/a.png" > /dev/null 2>&1 && rm "$f"; rm -r "$t"; }; export -f pasa
ls "$D"/modelos/*.webp 2>/dev/null | xargs -P 4 -I{} bash -c 'pasa {}'
ls "$D" "$D/modelos" | wc -l
[ "$D/modelos/cocido.bin" -nt fiesta-anim.js ] || /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc apple/FiestaNativa/Exportar/cocina.js -- "$PWD/$D" "$PWD/$D/modelos/cocido.bin"
