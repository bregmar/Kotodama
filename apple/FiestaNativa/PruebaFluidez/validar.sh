#!/bin/bash
# Los mensajes de progreso no implican que el simulador terminase.
set -eu
d=$1
grep -q 'RULETAS FIN' "$d/ruletas.txt"
# Los índices pares incluyen el último juego cuando el catálogo es impar.
case "${2:-}" in
  0) n=48 ;;
  1) n=47 ;;
  *) echo 'Falta el lote del simulador (0 o 1)' >&2; exit 2 ;;
esac
grep -Eq "REPASO 95 juegos, lote de $n([[:space:]]|$)" "$d/repaso.txt"
grep -Eq "REPASO FIN $n de $n([[:space:]]|$)" "$d/repaso.txt"
grep -Eq 'REPASO ARCADE 36 de 36([,[:space:]]|$)' "$d/repaso.txt"
if grep -E 'REPASO ROTO|RULETA ROTA|RULETA [0-9]+ TIEMPO|KTV JS ' "$d/repaso.txt" "$d/ruletas.txt"; then
  echo 'Falló la simulación de Fiesta' >&2
  exit 1
fi
