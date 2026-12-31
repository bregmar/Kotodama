#!/bin/bash
# Los mensajes de progreso no implican que el simulador terminase.
set -eu
d=$1
grep -q 'RULETAS FIN' "$d/ruletas.txt"
grep -q 'REPASO FIN 44 de 44' "$d/repaso.txt"
grep -q 'REPASO ARCADE 35 de 35' "$d/repaso.txt"
if grep -E 'REPASO ROTO|RULETA ROTA|RULETA [0-9]+ TIEMPO|KTV JS ' "$d/repaso.txt" "$d/ruletas.txt"; then
  echo 'Falló la simulación de Fiesta' >&2
  exit 1
fi
