#!/bin/bash
# Genera todo Datos/ desde cero, solo con lo que hay en el repositorio, y comprueba que esté completo. Tarda menos de un minuto.
# Si existe Exportar/grabado.tar.xz (o la ruta en GRABADO), repone además horno/ y fondos/: cuentas y dibujos ya hechos en el simulador. Sin él la app funciona igual, pero la primera vez carga más despacio.
set -eo pipefail
cd "$(dirname "$0")/.."; F="$PWD"
for x in python3 swift sips rsync; do command -v $x > /dev/null || { echo "error: falta $x"; exit 1; }; done
xcrun --find TextureConverter > /dev/null 2>&1 || { echo "error: este Xcode no trae TextureConverter"; exit 1; }
rm -rf Datos; bash Exportar/juego.sh > "${REGISTRO:-/dev/null}" 2>&1 || { echo "error: juego.sh falló"; exit 1; }
G="${GRABADO:-Exportar/grabado.tar.xz}"; [ -f "$G" ] && tar xJf "$G" -C Datos/juego
D=Datos/juego; mal=0; pide() { [ "$2" -ge "$3" ] && echo "bien: $1 ($2)" || { echo "error: $1: hay $2 y hacen falta $3"; mal=1; }; }
cuenta() { find "$1" -name "$2" 2>/dev/null | wc -l | tr -d ' '; }
while read -r g; do [ -s "$D/$g.js" ] || { echo "error: falta el guion $g.js"; mal=1; }; done < <(cat "$D/guiones.txt"; echo)
pide "modelos" "$(cuenta $D/modelos '*.glb')" 27; pide "texturas ASTC" "$(cuenta $D/modelos '*.ktx')" 61; pide "fotos de minijuegos" "$(cuenta $D/ui/img/fiesta/fotos '*.jpg')" 83
pide "imágenes HEIC" "$(cuenta $D/ui '*.heic')" 100; pide "voces y música" "$(cuenta $D/snd '*.mp3')" 300; pide "ícono y franja" "$(cuenta Datos/Marca.xcassets '*.png')" 13
for w in $D/modelos $D/ui; do n=$(cuenta $w '*.webp'); [ "$n" = 0 ] || { echo "error: $n imágenes sin convertir en $w"; mal=1; }; done
[ "$(stat -f %z $D/modelos/cocido.bin 2>/dev/null || echo 0)" -gt 15000000 ] || { echo "error: faltan las animaciones (cocido.bin)"; mal=1; }
echo "horno: $(cuenta $D/horno '*') · fondos: $(cuenta $D/fondos '*') · total $(du -sh Datos | cut -f1)"; exit $mal
