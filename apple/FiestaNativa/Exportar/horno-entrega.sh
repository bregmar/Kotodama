#!/bin/bash
# Sólo para TestFlight en un Mac de compilación. La copia de grabado.tar.xz
# se aparta antes de restaurar la caché. Una coincidencia por prefijo no vale.
set -euo pipefail
cd "$(dirname "$0")/.."
version=${1:?falta la versión del horno}
[[ "$version" =~ ^[0-9a-f]{10}$ ]]
grep -Fq "var HORNOV='$version';" Datos/juego/horno-version.js

completo() {
  local pieza
  local archivos=(Datos/juego/horno/*.bin)
  [[ ${#archivos[@]} -ge 60 ]] || return 1
  # Kabuki y Shibuya crean su propio suelo fuera de los dos generadores.
  for pieza in suelo-{sensoji,chureito,katsuoji} alturas-{kinkakuji,ginkakuji,yasaka,nara,kasuga,zojoji} postura-{neko,tengu,buda}; do
    local grupo=(Datos/juego/horno/"$pieza"-*.bin)
    [[ -s "${grupo[0]}" ]] || return 1
  done
  echo "Horno $version listo con ${#archivos[@]} archivos"
}

if [[ ${2:-} == true ]] && completo; then
  echo "Recursos de la versión exacta restaurados"
  exit 0
fi

echo "Preparando el horno de esta entrega en el simulador"
if [[ -d Datos/juego/horno ]]; then mv Datos/juego/horno "$RUNNER_TEMP/horno-incompleto"; fi
xcodebuild -project FiestaNativa.xcodeproj -scheme FiestaNativa -configuration Release \
  CODE_SIGNING_ALLOWED=NO -sdk appletvsimulator -derivedDataPath "$RUNNER_TEMP/precarga" \
  ARCHS=arm64 build 2>&1 | grep -E 'error:|BUILD' | sort -u
sim=$(xcrun simctl list devices available | grep 'Apple TV 4K' | grep -v 1080p | grep -oE '[0-9A-F-]{36}' | sed -n '1p')
[[ -n "$sim" ]]
xcrun simctl boot "$sim"
trap 'xcrun simctl shutdown "$sim" || true' EXIT
xcrun simctl bootstatus "$sim" -b
xcrun simctl install "$sim" "$RUNNER_TEMP/precarga/Build/Products/Release-appletvsimulator/FiestaNativa.app"
SIM_HORNO="$sim" ESPERA=120 bash Exportar/hornea.sh
completo || { echo "::error::El simulador no preparó todos los terrenos y posturas"; exit 1; }
