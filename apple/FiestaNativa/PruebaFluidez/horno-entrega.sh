#!/bin/bash
# Comprueba la selección del lote sin Xcode, red, credenciales ni simuladores.
set -eu
cd "$(dirname "$0")/.."
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
mkdir -p "$d/Exportar" "$d/Datos/juego/horno" "$d/bin" "$d/run"
cp Exportar/horno-entrega.sh "$d/Exportar/"
cd "$d"
export RUNNER_TEMP="$d/run" PATH="$d/bin:$PATH"
echo "var HORNOV='123456789a';" > Datos/juego/horno-version.js
cat > bin/xcrun <<'RUN'
#!/bin/bash
echo "$*" >> "$RUNNER_TEMP/llamadas"
echo 'Apple TV 4K (00000000-1111-2222-3333-444444444444)'
RUN
printf '#!/bin/bash\necho BUILD\n' > bin/xcodebuild
chmod +x bin/*
cat > Exportar/hornea.sh <<'RUN'
set -eu
[[ "$SIM_HORNO" == 00000000-1111-2222-3333-444444444444 ]]
mkdir -p Datos/juego/horno
cd Datos/juego/horno
for i in {1..60} suelo-{sensoji,chureito,katsuoji} alturas-{kinkakuji,ginkakuji,yasaka,nara,kasuga,zojoji} postura-{neko,tengu,buda}; do
  echo recurso > "$i-prueba.bin"
done
if [[ ${incompleto:-} == 1 ]]; then : > postura-neko-prueba.bin; fi
RUN
prueba() { bash Exportar/horno-entrega.sh "$@" > "$d/salida" 2>&1; }
if prueba 9999999999 true; then exit 1; fi
test ! -e run/llamadas
# Un acierto parcial debe regenerarse aunque haya muchos archivos.
SIM_HORNO=00000000-1111-2222-3333-444444444444 bash Exportar/hornea.sh
prueba 123456789a false
mv run/horno-incompleto run/apartado
grep -q shutdown run/llamadas
n=$(wc -l < run/llamadas)
prueba 123456789a true
test "$n" = "$(wc -l < run/llamadas)"
: > Datos/juego/horno/alturas-nara-prueba.bin
if incompleto=1 prueba 123456789a true; then exit 1; fi
grep -q 'no preparó todos' salida
test "$n" -lt "$(wc -l < run/llamadas)"
echo 'TestFlight · versión, generación, restauración y rechazo de archivos vacíos'
