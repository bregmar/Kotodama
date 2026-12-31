#!/bin/bash
# Ejecuta las clases de producción en macOS sin Metal, con intervalos controlados.
set -eu
cd "$(dirname "$0")/../App"
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
{
cat <<'SWIFT'
import Foundation
enum Bitacora { static func di(_ s: String) {} }
struct Ajustes { static let ya = Ajustes(); var escala: Double?, efectos: Bool?, nivel: Int? }
let arranque = CACurrentMediaTime()
SWIFT
cat Ritmo.swift
sed -n '/^final class Calidad /,/^\/\/\/ El dibujante:/p' Fiesta.swift
cat <<'SWIFT'
let calidad = Calidad(), paso = Cadencia(), reloj = Ritmo()
var t = 0.0
for _ in 0..<600 {
  t += 1.0 / 30
  calidad.grafica(0.012)
  calidad.cuadro(1.0 / 30, 0.012, t, media: true, carga: false)
  reloj.cierra(t + arranque, 1.0 / 30, media: true)
  precondition(!paso.mira(0.08, 0.08, pantalla: 7))
}
precondition(calidad.nivel == 0 && reloj.tabla(60)[0].contains("600 cuadros, 0 tarde"))
precondition(reloj.cortes() == "0,600,600,0,0,33")
precondition(reloj.cortes().isEmpty)
reloj.pant = 5
for dt in [0.016, 0.031, 0.260] { reloj.cierra(t + arranque, dt, media: false) }
precondition(reloj.cortes() == "5,3,1,1,1,260")
for _ in 0..<240 {
  t += 1.0 / 30
  calidad.grafica(0.014)
  calidad.cuadro(1.0 / 30, 0.015, t, media: false, carga: false)
}
precondition(calidad.nivel == 1)
_ = paso.mira(0.012, 0.017, pantalla: 1)
for esperado in [120,240,360,360,360] {
  for i in 0..<360 { _ = paso.mira(0.021, 0.033, pantalla: i%2+1) }
  precondition(paso.media)
  var n = 0
  while paso.media && n < 500 { _ = paso.mira(0.010, 0.033, pantalla: 1); n += 1 }
  precondition(n == esperado)
}
print("Calidad y cadencia correctas. Recuperación en 4, 8 y 12 s con margen sostenido.")
SWIFT
} > "$d/main.swift"
swift "$d/main.swift"
