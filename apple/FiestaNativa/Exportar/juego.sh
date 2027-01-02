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
# Las hojas compactas se leen como ArrayBuffer en la raíz de juego, sin pasar por HEIC.
cp img/fiesta/pixel3d/s1-*.bin "$D/" || exit 1
# la página completa: los mismos guiones y en el mismo orden que fiesta-japon.html
python3 - "$D" <<'P'
import re,sys,shutil
D=sys.argv[1]; L=[f for f in re.findall(r'<script[^>]*src="([^"?]*)',open('fiesta-japon.html').read()) if f not in ('guard.js','rewards.js')]; N=[]
for f in L:
    n=f.split('/')[-1]; N.append(n[:-3])
    if n not in ('three.js','fiesta.js','fiesta-look.js'): shutil.copyfile(f,D+'/'+n)
i=N.index('three')+1; N[i:i]=['geo','horno-version','horno','sueno','pantalla']
shutil.copyfile('fiesta-japon-en.js',D+'/fiesta-japon-en.js')
N.insert(N.index('fiesta-japon'),'entrada')
N.insert(N.index('fiesta-japon'),'coleccion')
N.insert(N.index('fiesta-japon'),'vestuario')
N.insert(N.index('fiesta-japon'),'cometa')
N.insert(N.index('fiesta-japon'),'diamante')
N.insert(N.index('fiesta-japon'),'farol')
N.insert(N.index('fiesta-japon'),'postal')
N.insert(N.index('fiesta-japon'),'retos')
N.insert(N.index('fiesta-japon'),'balizas')
N.insert(N.index('fiesta-japon'),'huellas')
N.insert(N.index('fiesta-japon'),'practica')
N.insert(N.index('fiesta-japon'),'kabukimaru')
N.insert(N.index('fiesta-japon'),'kabuki')
N.insert(N.index('fiesta-japon'),'kabuki-juegos')
N.insert(N.index('fiesta-japon'),'familia')
N.insert(N.index('fiesta-japon'),'festival')
N.insert(N.index('fiesta-japon'),'cruces')
N.insert(N.index('fiesta-japon'),'feria-tv')
N.insert(N.index('fiesta-japon'),'umbral')
for relato in ('latidos','relatos','biombos','verbena','pistas','paseo'): N.insert(N.index('fiesta-japon'),relato)
open(D+'/guiones.txt','w').write('\n'.join(['libera','nav','video','dom','extras','audio']+N+['cocido','glsl','estandar','dibujo','elige','apuesta','tele','mandos']))
P
# cuentas largas que se leen ya hechas (se graban con Exportar/hornea.sh)
python3 apple/FiestaNativa/Exportar/apoyos.py "$D"
python3 apple/FiestaNativa/Exportar/dorado.py "$D"
python3 apple/FiestaNativa/Exportar/estelas.py "$D"
python3 apple/FiestaNativa/Exportar/horno.py "$D"
python3 apple/FiestaNativa/Exportar/mandos.py "$D"
python3 apple/FiestaNativa/Exportar/carga.py "$D"
python3 apple/FiestaNativa/Exportar/elige.py "$D"
python3 apple/FiestaNativa/Exportar/apuesta.py "$D"
python3 apple/FiestaNativa/Exportar/azar.py "$D"
python3 apple/FiestaNativa/Exportar/tablero.py "$D"
python3 apple/FiestaNativa/Exportar/previa.py "$D"
python3 apple/FiestaNativa/Exportar/pixel.py "$D"
python3 apple/FiestaNativa/Exportar/elecciones.py "$D"
python3 apple/FiestaNativa/Exportar/equilibrio.py "$D"
python3 apple/FiestaNativa/Exportar/preguntas.py "$D"
python3 apple/FiestaNativa/Exportar/fluidez.py "$D"
python3 apple/FiestaNativa/Exportar/vestuario.py "$D"
python3 apple/FiestaNativa/Exportar/esperas.py "$D"
python3 apple/FiestaNativa/Exportar/huellas.py "$D"
python3 apple/FiestaNativa/Exportar/carrera.py "$D"
python3 apple/FiestaNativa/Exportar/retos.py "$D"
python3 apple/FiestaNativa/Exportar/balizas.py "$D"
python3 apple/FiestaNativa/Exportar/continuidad.py "$D"
python3 apple/FiestaNativa/Exportar/pasos.py "$D"
python3 apple/FiestaNativa/Exportar/naves.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/arcade35.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/eco-bronce.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/actores-arcade.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/dupla.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/pilotaje.py "$D" || exit 1
# voces: solo grabaciones y a su velocidad; sin sílabas ni murmullos fabricados
python3 - "$D" <<'P'
import sys
def v(f,a,b):
    p=sys.argv[1]+'/'+f; t=open(p).read(); assert t.count(a)==1,(f,a); open(p,'w').write(t.replace(a,b))
v('voces.js',"const NAT = () => { try { return localStorage.kVozNatural !== '0'; } catch (_) { return true; } };","const NAT = () => true;")
v('voces.js','if (NAT() && eco && !o.toma && !o.eco) return;','if (NAT() && eco && !o.toma) return;')
v('fiesta-oido.js','    if(voz){\n','    if(voz){ src.playbackRate.value=tasa=1;\n')
P
python3 apple/FiestaNativa/Exportar/salon.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/festival.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/relatos.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/latidos.py "$D" || exit 1
python3 apple/FiestaNativa/Exportar/voces-tv.py "$D" || exit 1 # voces de la tele: snd/voces5 con boca precalculada
python3 apple/FiestaNativa/Exportar/paseo.py "$D" || exit 1
mkdir -p "$D/modelos"; [ -f "$D/modelos/ciervo.glb" ] || /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc apple/FiestaNativa/Exportar/modelos.js -- "$PWD" "$PWD/$D/modelos" "$PWD/$D/nav.js"
# texturas de personajes en ASTC, que la gráfica lee sin descomprimir
pasa() { f="$1"; t=$(mktemp -d); sips -s format png "$f" --out "$t/a.png" > /dev/null && xcrun TextureConverter --compression_format=ASTC5x5 --compressor=ARM --compression_quality=Normal --max_extent=2048 --wrap_mode=Repeat --output="${f%.webp}.ktx" "$t/a.png" > /dev/null 2>&1 && rm "$f"; rm -r "$t"; }; export -f pasa
ls "$D"/modelos/*.webp 2>/dev/null | xargs -P 4 -I{} bash -c 'pasa {}'
ls "$D" "$D/modelos" | wc -l
[ "$D/modelos/cocido.bin" -nt apple/FiestaNativa/Exportar/cocina.js ] || /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc apple/FiestaNativa/Exportar/cocina.js -- "$PWD/$D" "$PWD/$D/modelos/cocido.bin"

# la interfaz: todas las hojas de estilo en su orden y las imágenes originales
python3 - "$D" <<'P'
import re,sys
t=open('fiesta-japon.html').read(); r=[]
for m in re.finditer(r'<style>(.*?)</style>|<link rel="stylesheet" href="(?!http)([^":?]+)[^"]*">',t,re.S): r.append(m.group(1) or open(m.group(2)).read())
open(sys.argv[1]+'/pagina.css','w').write('\n'.join(r))
P
mkdir -p "$D/ui/img/tele" && cp apple/FiestaNativa/Exportar/arte/tren.png "$D/ui/img/tele/" && find "$D/ui" -name '*.heic' -delete; rsync -a --include='*/' --include='*.webp' --include='*.png' --include='*.svg' --include='*.jpg' --include='*.mp4' --exclude='*' --exclude='pj3d' img/fiesta img/inicio img/titulo img/lugares "$D/ui/img/" && rm -rf "$D/ui/img/fiesta/pj3d" && cp img/*.png img/*.webp "$D/ui/img/" 2>/dev/null; du -sh "$D/ui"
# Animaciones propias de los tres logros de la edición de salón.
mkdir -p "$D/ui/img/fiesta/coleccion-tv" && cp apple/FiestaNativa/Exportar/arte/coleccion/*.webp "$D/ui/img/fiesta/coleccion-tv/" || exit 1
# El retrato antiguo de Kodama recorta la hoja y conserva un suelo blanco.
# También los lectores antiguos de la silueta deben recibir el cuerpo completo.
cp "$D/ui/img/fiesta/pj-cut/kodama-luz.webp" "$D/ui/img/fiesta/pj-cut/kodama.webp" || exit 1
actor=apple/FiestaNativa/Exportar/arte/kabuki
arte="$D/ui/img/fiesta"
mkdir -p "$arte/gestos458" "$arte/dialogo467" &&
cp "$actor/gestos.webp" "$arte/gestos458/kabukimaru.webp" &&
cp "$actor/dialogo.webp" "$arte/dialogo467/kabukimaru.webp" &&
cp "$actor/luz.webp" "$arte/pj-cut/kabukimaru-luz.webp" &&
cp "$actor/luz.webp" "$arte/pj-cut/kabukimaru.webp" &&
cp "$actor/tinta.webp" "$arte/coleccion-tv/kabukimaru-tinta.webp" &&
cp "$actor/busto.webp" "$arte/pj-busto/kabukimaru.webp" &&
cp "$actor/viaje.webp" "$arte/viajes-tv/kabukimaru.webp" &&
cp "$actor/mapa.webp" "$arte/maps/kabuki.webp" || exit 1
swift apple/FiestaNativa/Exportar/postales.swift "$arte/maps" || exit 1
cp apple/FiestaNativa/Exportar/arte/{telon,destello,sala}.webp "$D/ui/img/tele/" || exit 1
# tvOS no siempre abre WebP: pasan a HEIC con transparencia
heic() { sips -s format heic -s formatOptions 85 "$1" --out "${1%.webp}.heic" > /dev/null 2>&1 && rm "$1"; }; export -f heic
swift apple/FiestaNativa/Exportar/fotos.swift img/fiesta/clips "$D/ui/img/fiesta/fotos" && cp apple/FiestaNativa/Exportar/fotos/*.jpg "$D/ui/img/fiesta/fotos/" # fotos de la lista: de los videos y, los juegos sin video, de la pantalla
find "$D/ui" -name '*.webp' -print0 | xargs -0 -P 4 -I{} bash -c 'heic "$1"' _ {}; du -sh "$D/ui"; find "$D/ui" -name '*.webp' | wc -l
mkdir -p "$D/fonts" && cp fonts/baloo2.woff2 fonts/potta-digits.woff2 "$D/fonts/"
# voces, música y efectos originales, con su misma carpeta (sin la música de la aventura)
rsync -a --delete --filter='H /termino.mp3' --include='*/' --exclude='rpg-*' --exclude='j-rpg-*' --exclude='/voces4/' --exclude='/voces4-es/' --include='*.mp3' --exclude='*' --prune-empty-dirs snd/ "$D/snd/"; du -sh "$D/snd"
cp apple/FiestaNativa/Exportar/voz-tv/*.mp3 "$D/snd/" || exit 1
cp apple/FiestaNativa/Exportar/arte/jinrikisha.mp3 "$D/snd/" || exit 1
cat apple/FiestaNativa/Exportar/tele.css apple/FiestaNativa/Exportar/tele-menu.css apple/FiestaNativa/Exportar/elige.css apple/FiestaNativa/Exportar/apuesta.css apple/FiestaNativa/Exportar/cometa.css apple/FiestaNativa/Exportar/sorteo.css >> "$D/pagina.css"
# ícono por capas y franja superior de tvOS
swift apple/FiestaNativa/Exportar/icono.swift . apple/FiestaNativa/Datos/Marca.xcassets
# página inicial de la tele
python3 apple/FiestaNativa/Exportar/portada.py "$D"
