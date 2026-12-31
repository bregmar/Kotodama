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
let turnos = TurnosMetal()
for _ in 0..<3 { precondition(turnos.pide(0)) }
for i in 0..<600 { precondition(!turnos.pide(Double(i) / 60)) }
precondition(turnos.repetidas == 600)
turnos.suelta()
precondition(turnos.pide(10))
precondition(turnos.corta(10) == 10)
precondition(turnos.repetidas == 0)
for i in 0..<12000 {
  precondition(!turnos.pide(Double(i)))
  turnos.suelta()
  precondition(turnos.pide(Double(i)))
  precondition(turnos.corta(Double(i)+0.5) == 0.5)
}
for _ in 0..<3 { turnos.suelta() }
let ocupado = Ritmo()
ocupado.pant = 4
for i in 0..<60 {
  if i%2 == 0 { ocupado.repetida = true }
  ocupado.cierra(arranque + Double(i)/60, 1/60, media:false)
}
precondition(ocupado.cortes() == "4,60,30,30,0,17")
precondition(ocupado.tabla(60)[0].contains("30 tarde"))
precondition(ocupado.tabla(60)[0].contains("repetidas 30"))
precondition(ocupado.linea(false).contains("30 fps · 33 ms"))
print("Tres envíos simultáneos, 600 intentos sin hueco y 12.000 recuperaciones correctas.")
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

# Ejercitar el anillo real sin exigir una GPU en el Mac de compilación.
{
cat <<'SWIFT'
import Foundation
enum Opciones { case storageModeShared }
final class MTLBuffer {
  let length: Int
  let ptr: UnsafeMutableRawPointer
  init(_ n: Int) { length = n; ptr = .allocate(byteCount: n, alignment: 16) }
  deinit { ptr.deallocate() }
  func contents() -> UnsafeMutableRawPointer { ptr }
}
final class MTLDevice {
  var pedidos = 0
  func makeBuffer(length: Int, options: Opciones) -> MTLBuffer? {
    pedidos += 1
    return length <= 4096 ? MTLBuffer(length) : nil
  }
}
SWIFT
sed -n '/^  final class Turnos {/,/^  var recogidas = /p' Motor.swift
cat <<'SWIFT'
let dev = MTLDevice(), anillo = Turnos()
var ultimos: [MTLBuffer] = []
let tamanos = [4096, 8, 128, 16, 3000, 256, 80, 3200, 4096, 4096, 4096, 4096]
for i in 0..<12000 {
  let n = tamanos[i % tamanos.count]
  let dato = UInt8(i % 251)
  let b = [UInt8](repeating: dato, count: n).withUnsafeBytes { anillo.pon(dev, $0.baseAddress!, n, envio: UInt64(i)) }!
  precondition(b.length >= max(16, n))
  precondition(b.contents().load(fromByteOffset: n - 1, as: UInt8.self) == dato)
  precondition(!ultimos.contains { $0 === b })
  ultimos.append(b)
  if ultimos.count > 3 { ultimos.removeFirst() }
}
precondition(dev.pedidos == 9)
let huellas = ultimos.map { $0.contents().load(as: UInt8.self) }
for i in 0..<600 {
  let b = [UInt8](repeating: UInt8(i%251), count: 64).withUnsafeBytes {
    anillo.pon(dev, $0.baseAddress!, 64, envio: 12000)
  }!
  precondition(!ultimos.contains { $0 === b })
  precondition(huellas == ultimos.map { $0.contents().load(as: UInt8.self) })
}
precondition(dev.pedidos == 9)
let noCabe = [UInt8](repeating: 0, count: 5000).withUnsafeBytes { anillo.pon(dev, $0.baseAddress!, 5000, envio: 12001) }
precondition(noCabe == nil)
let libre: UInt64 = 512 * 1024 * 1024
let casos: [(Double, Double, UInt64, Bool)] = [(800.0,700.0,libre,true),(810,700,libre,false),(821,700,libre,false),
                               (821,700,libre,true),(869,700,libre,true),(869,700,1,true),(680,700,libre,false),
                               (900,700,libre,true),(900,0,libre,true),(901,700,libre,true)]
for (m, k, espacio, toca) in casos {
  precondition(recogidas.toca(m, umbral: k, libre: espacio) == toca)
  if toca && k > 0 { recogidas.base = m }
}
print("12.000 cambios de tamaño, asignación fallida y recolección con distintos márgenes correctos.")
SWIFT
} > "$d/anillo.swift"
swift "$d/anillo.swift"
