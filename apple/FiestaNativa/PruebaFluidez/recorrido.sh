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
# Guardar sólo programas traducidos por esta app y códigos de fallo.
# No publicar un volcado de diagnóstico completo ni rutas de usuario.
recursos() {
  local contenedor
  contenedor=$(xcrun simctl get_app_container "$sim" "$app" data) || return 0
  local shaders="$contenedor/Library/Caches/sombras"
  if [[ -d "$shaders" ]]; then
    mkdir -p "$salida/sombras"
    find "$shaders" -type f \( -name '*.metal' -o -name '*.uso' \) -exec cp {} "$salida/sombras/" \;
  fi
}
diagnostico() {
  local codigo=0
  if ! kill -0 "$pid" 2>/dev/null; then
    wait "$pid" || codigo=$?
    echo "RUTA SALIDA $bi proceso de simulación terminado, estado=$codigo"
  else
    echo "RUTA SALIDA $bi sin final al agotar el tiempo"
  fi
  sleep 4
  python3 - "$inicio" <<'PYTHON'
import json,pathlib,sys
for f in (pathlib.Path.home()/'Library/Logs/DiagnosticReports').glob('FiestaNativa*.ips'):
    if f.stat().st_mtime < int(sys.argv[1]): continue
    try:
        datos=json.loads(f.read_text().split('\n',1)[1])
        e=datos.get('exception',{}); t=datos.get('termination',{})
        print('RUTA DIAGNÓSTICO',e.get('type'),e.get('signal'),t.get('namespace'),t.get('code'))
        for h in datos.get('threads',[]):
            if h.get('triggered'):
                for marco in h.get('frames',[])[:12]:
                    print('RUTA TRAZA',str(marco.get('symbol',''))[:140],marco.get('imageOffset'))
    except (OSError,ValueError,IndexError):
        print('RUTA DIAGNÓSTICO no disponible')
PYTHON
}
fallos=0
for ((bi=lote; bi<10; bi+=2)); do
  f="$salida/ruta-$bi.txt"
  j=$(sed "s/bi = TABLERO/bi = $bi/;s|^ *//.*||" apple/FiestaNativa/PruebaFluidez/recorrido.js)
  # Tras cerrar un proceso el simulador puede dejar el siguiente en segundo plano.
  # Sólo reabrir si ni siquiera comenzó el guion. Conservar también el primer registro.
  for v in 1 2; do
    inicio=$(date +%s)
    xcrun simctl launch --console-pty --terminate-running-process "$sim" "$app" --js 2 "$j" >"$f" 2>&1 &
    pid=$!
    trap cierra EXIT
    for ((t=0; t<150; t++)); do
      sleep 2
      if grep -Eq 'RUTA (FIN|ROTA)|KTV JS ' "$f" || ! kill -0 "$pid" 2>/dev/null; then break; fi
      if ((t>=25)) && ! grep -q 'RUTA INICIO' "$f"; then break; fi
    done
    if grep -q 'RUTA INICIO' "$f" && ! grep -Eq 'RUTA (FIN|ROTA)|KTV JS ' "$f"; then
      diagnostico > "$salida/fallo-$bi.txt"
      cat "$salida/fallo-$bi.txt"
    fi
    cierra
    trap - EXIT
    recursos
    if [[ "$v" == 2 ]] || grep -Eq 'RUTA |KTV JS ' "$f"; then break; fi
    mv "$f" "$f.arranque"
    sleep 10
  done
  grep -E 'KTV .*RUTA |KTV sombreador nuevo |KTV ritmo |KTV tirón|KTV JS ' "$f" | cut -c1-650 || true
  if ! grep -q "RUTA FIN $bi " "$f" || grep -Eq 'RUTA ROTA|KTV JS ' "$f" ||
     [[ $(grep -c "RUTA FASE $bi " "$f") != 6 || $(grep -c "RUTA PASOS $bi " "$f") != 3 ]]; then
    echo "Falló el recorrido $bi" >&2
    tail -5 "$f" | cut -c1-350
    fallos=$((fallos+1))
  fi
  sleep 5
done
test "$fallos" = 0
