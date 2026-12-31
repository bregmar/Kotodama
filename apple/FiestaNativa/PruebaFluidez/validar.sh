#!/bin/bash
# Los mensajes de progreso no implican que el simulador terminase.
set -eu
d=$1
grep -q 'RULETAS FIN' "$d/ruletas.txt"
# El simulador alterna el catálogo de 91 pruebas entre los dos lotes.
n=$(sed -n 's/.*REPASO 91 juegos, lote de \([0-9]*\).*/\1/p' "$d/repaso.txt" | tail -1)
[[ "$n" == 45 || "$n" == 46 ]]
grep -Eq "REPASO FIN $n de $n( |$)" "$d/repaso.txt"
grep -q 'REPASO ARCADE 35 de 35' "$d/repaso.txt"
if grep -E 'REPASO ROTO|RULETA ROTA|RULETA [0-9]+ TIEMPO|KTV JS ' "$d/repaso.txt" "$d/ruletas.txt"; then
  echo 'Falló la simulación de Fiesta' >&2
  exit 1
fi
