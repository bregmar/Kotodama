#!/bin/bash
# Arma Hermes (licencia MIT) para Apple TV. Uso: motor.sh carpeta plataforma...   (appletvos, appletvsimulator)
# Deja carpeta/hermesc (compila el juego), carpeta/include y carpeta/<plataforma>/libhjs.a
set -eo pipefail
V=0eb9b94e72438fa29e298f1756b96e38cfa3e033; S="$1"; shift; mkdir -p "$S"; S="$(cd "$S" && pwd)"; T="$(mktemp -d)"
git init -q "$T/h"; cd "$T/h"; git remote add o https://github.com/facebook/hermes.git; git fetch -q --depth 1 o $V; git checkout -q FETCH_HEAD; [ "$(git rev-parse HEAD)" = $V ]
G=""; command -v ninja > /dev/null && G="-G Ninja"; N=$(sysctl -n hw.ncpu)
cmake $G -S . -B host -DCMAKE_BUILD_TYPE=Release > /dev/null; cmake --build host --target hermesc hermes -j $N | tail -1; cp host/bin/hermesc host/bin/hermes LICENSE "$S/"
[ -f host/ImportHostCompilers.cmake ]
for P in "$@"; do
  cmake $G -S . -B $P -DHERMES_APPLE_TARGET_PLATFORM=$P -DCMAKE_OSX_ARCHITECTURES=arm64 -DCMAKE_OSX_DEPLOYMENT_TARGET=16.0 -DHERMES_ENABLE_DEBUGGER=OFF -DHERMES_ENABLE_INTL=ON -DHERMES_ENABLE_TEST_SUITE=OFF -DHERMES_ENABLE_TOOLS=OFF -DHERMES_BUILD_APPLE_FRAMEWORK=OFF -DHERMES_BUILD_SHARED_JSI=OFF -DIMPORT_HOST_COMPILERS="$PWD/host/ImportHostCompilers.cmake" -DCMAKE_BUILD_TYPE=Release > /dev/null
  cmake --build $P --target hermesvm_a jsi -j $N | tail -1; mkdir -p "$S/$P"
  find $P -name '*.a' ! -name '*compiler*' ! -name '*shermes*' ! -name '*Napi*' -print0 | xargs -0 libtool -static -no_warning_for_no_symbols -o "$S/$P/libhjs.a" 2>/dev/null; ls -la "$S/$P"
done
rm -rf "$S/include"; mkdir -p "$S/include/hermes" "$S/include/jsi"; cp API/jsi/jsi/*.h "$S/include/jsi/"; cp -R public/hermes/Public "$S/include/hermes/"; cp API/hermes/*.h "$S/include/hermes/"
