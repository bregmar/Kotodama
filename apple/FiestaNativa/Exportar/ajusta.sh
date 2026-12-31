#!/bin/bash
# Cambia los ajustes de medición sin firmar. Uso: ajusta.sh <aparato|simulador> '{"medir":true,"nivel":2,"sombras":false}'   ({} = normal)
# nivel 0-3 · escala 0.3-1 · muestras 1/2/4 (al abrir la app) · sombras/escena/efectos/interfaz true/false · medir true
B=jp.kotodama.fiestanativa; T=$(mktemp -d); printf '%s' "$2" > "$T/ajustes.json"; python3 -m json.tool "$T/ajustes.json" > /dev/null || exit 1
if [ "$1" = simulador ]; then cp "$T/ajustes.json" "$(xcrun simctl get_app_container booted $B data)/Library/Caches/ajustes.json"
else xcrun devicectl device copy to --device "$1" --user mobile --domain-type appDataContainer --domain-identifier $B --source "$T/ajustes.json" --destination Library/Caches/ajustes.json | tail -1; fi
