#!/bin/bash
# Ejecutar desde la raíz con la app de simulador instalada y el dispositivo encendido.
# Se puede repartir en dos lotes, sin interrumpir los ensayos habituales de Hermes.
set -eu
sim=$1
lote=$2
salida=$3
[[ "$lote" == 0 || "$lote" == 1 ]] || exit 2
mkdir -p "$salida"
app=jp.kotodama.fiestanativa
cierra() {
  xcrun simctl terminate "$sim" "$app" >/dev/null 2>&1 || true
  kill "$pid" 2>/dev/null || true
  wait "$pid" || true
}
fallos=0
for ((bi=lote; bi<10; bi+=2)); do
  f="$salida/ruta-$bi.txt"
  j=$(sed "s/bi = TABLERO/bi = $bi/;s|^ *//.*||" apple/FiestaNativa/PruebaFluidez/recorrido.js)
  # Tras cerrar un proceso el simulador puede dejar el siguiente en segundo plano.
  # Sólo reabrir si ni siquiera comenzó el guion. Conservar también el primer registro.
  for v in 1 2; do
    xcrun simctl launch --console-pty --terminate-running-process "$sim" "$app" --js 2 "$j" >"$f" 2>&1 &
    pid=$!
    trap cierra EXIT
    for ((t=0; t<150; t++)); do
      sleep 2
      if grep -Eq 'RUTA (FIN|ROTA)|KTV JS ' "$f" || ! kill -0 "$pid" 2>/dev/null; then break; fi
      if ((t>=25)) && ! grep -q 'RUTA INICIO' "$f"; then break; fi
    done
    cierra
    trap - EXIT
    if [[ "$v" == 2 ]] || grep -Eq 'RUTA |KTV JS ' "$f"; then break; fi
    mv "$f" "$f.arranque"
    sleep 10
  done
  grep -E 'KTV .*RUTA |KTV ritmo |KTV tirón|KTV JS ' "$f" | cut -c1-650 || true
  if ! grep -q "RUTA FIN $bi " "$f" || grep -Eq 'RUTA ROTA|KTV JS ' "$f" ||
     [[ $(grep -c "RUTA FASE $bi " "$f") != 6 || $(grep -c "RUTA PASOS $bi " "$f") != 3 ]]; then
    echo "Falló el recorrido $bi" >&2
    tail -5 "$f" | cut -c1-350
    fallos=$((fallos+1))
  fi
  sleep 5
done
test "$fallos" = 0
