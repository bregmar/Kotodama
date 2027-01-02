#!/bin/bash
# Comprueba, sin Mac, que los cambios de la tele siguen encajando en los guiones de la web. No compila ni toca Datos/juego.
# Uso: bash apple/FiestaNativa/Exportar/revisa.sh   (hacen falta python3 y node; termina en «BIEN» o en el texto que ya no se encuentra)
set -e
cd "$(dirname "$0")/../../.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Son los pasos de juego.sh hasta donde empiezan los que necesitan una Mac.
python3 - "$T" <<'P'
import sys
T=sys.argv[1]; s=open('apple/FiestaNativa/Exportar/juego.sh',encoding='utf8').read()
a='cd "$(dirname "$0")/../../.." && D=apple/FiestaNativa/Datos/juego'; assert s.count(a)==1,'cambió el comienzo de juego.sh'
f='\nmkdir -p "$D/modelos";'; assert s.count(f)==1,'cambió el corte de juego.sh'
open(T+'/pasos.sh','w',encoding='utf8').write(s[:s.index(f)].replace(a,'D="'+T+'/juego"')+'\n')
P
bash -e "$T/pasos.sh"
touch "$T/juego/pagina.css"; python3 -B apple/FiestaNativa/Exportar/portada.py "$T/juego"
# TestFlight vuelve a copiar App/motor antes de compilar Hermes. Las
# mejoras de esos guiones deben vivir en su fuente para sobrevivir al paso.
for f in apple/FiestaNativa/App/motor/*.js; do
  g="$T/juego/${f##*/}"
  if [ -f "$g" ] && ! cmp -s "$f" "$g"; then
    echo "El empaquetado de Hermes sobrescribiría $g"; exit 1
  fi
done
for f in "$T"/juego/*.js; do node --check "$f"; done
node apple/FiestaNativa/PruebaFluidez/capas.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/paseo.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/jinrikisha.cjs "$T/juego"
if command -v c++ >/dev/null; then
  c++ -std=c++17 -O2 apple/FiestaNativa/App/Geo.cpp apple/FiestaNativa/PruebaFluidez/camara.cpp -o "$T/camara" && "$T/camara" || exit 1
fi
node apple/FiestaNativa/PruebaGuardado/daruma.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/retos.cjs
node apple/FiestaNativa/PruebaGuardado/balizas.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/kabuki.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/kabuki-juegos.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/salon.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/lectura.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/festival.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/festival.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/ninjas.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/relatos.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/latidos.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/metal-viajes.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/metal-escenas.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/filas.cjs
node apple/FiestaNativa/PruebaFluidez/naves.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/pilotaje.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/arcade35.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/eco-bronce.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/actores-arcade.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/dupla.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/sorteo.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/pixel-tv.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/salon-tv.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/voces5.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/independiente.cjs "$T/juego"
node apple/FiestaNativa/PruebaGuardado/coleccion.cjs "$T/juego"
node apple/FiestaNativa/PruebaFluidez/entrada.cjs "$T/juego"
echo "BIEN: $(ls "$T"/juego/*.js | wc -l) guiones; horno $(sed "s/.*'\(.*\)'.*/\1/" "$T/juego/horno-version.js")"
