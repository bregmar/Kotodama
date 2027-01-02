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
let lento = TurnosMetal()
var ayudas = 0, entregas = 0
for j in 1...100 {
  var listo = false
  lento.enviado(pantalla: true, alDemorarse: { ayudas += 1 }) {
    guard listo else { return false }
    entregas += 1
    return true
  }
  let base = Double(j)*20
  for i in 0..<5 { precondition(!lento.pide(base+Double(i)/60)) }
  precondition(ayudas == j-1)
  for i in 5..<600 {
    if i == 80 { _ = lento.corta(base+1.25) }
    precondition(!lento.pide(base+Double(i)/60))
  }
  precondition(ayudas == j && entregas == j-1)
  listo = true
  precondition(lento.haySitio() && lento.haySitio() && entregas == j)
  _ = lento.corta(base+10)
}
print("100 retenciones de 600 pulsos, una ayuda por envío sin adelantar la entrega.")
// Mantener el reloj del juego al día con una demora corta o una capa
// pequeña. Retenerlo sólo durante un atasco de la imagen principal.
for pantalla in 0...7 {
  for grande in [true,false] {
    let m = TurnosMetal()
    var lista = false
    m.enviado(pantalla: grande) { lista }
    m.repite(1)
    precondition(!m.conservaJugada(1.14,pantalla: pantalla))
    for i in 0..<600 {
      let t = 1.16 + Double(i)/30
      precondition(m.conservaJugada(t,pantalla: pantalla) == (grande && (1...5).contains(pantalla)))
      m.repite(t)
    }
    lista = true
    precondition(m.haySitio())
    precondition(!m.conservaJugada(22,pantalla: pantalla))
  }
}
print("Reloj y tiradas protegidos durante 16 retenciones, también con capas pequeñas.")
let atraso = TurnosMetal()
for i in 1...100 {
  var completo = false
  let t = Double(i)
  atraso.enviado(pantalla: true) { completo }
  precondition(!atraso.pide(t))
  for _ in 0..<600 { precondition(!atraso.haySitio()) }
  completo = true
  precondition(atraso.haySitio())
  _ = atraso.corta(t+0.9)
}
print("100 entregas tras esperas largas sin liberar la superficie antes de tiempo.")
// En Kasuga, las reglas mantenían el ritmo durante dos esperas de la GPU.
// Una sola espera, una carga o una pausa no deben cambiar la cadencia.
for pantalla in [1,2,3,4,5] {
  let c = Cadencia()
  func pulsos(_ n: Int, _ repetida: Bool, _ p: Int) {
    for _ in 0..<n {
      _ = c.mira(repetida ? 0.034 : 0.005, 1.0/60, pantalla: p, repetida: repetida)
    }
  }
  pulsos(1, false, pantalla)
  pulsos(38, true, pantalla)
  precondition(!c.media)
  pulsos(96, false, pantalla)
  pulsos(16, true, pantalla)
  precondition(!c.media)
  _ = c.mira(0.005, 1, pantalla: pantalla)
  pulsos(10, true, pantalla)
  precondition(!c.media)
  pulsos(1, false, pantalla)
  pulsos(6, true, pantalla)
  precondition(c.media)
  for _ in 0..<120 { _ = c.mira(0.005, 1.0/30, pantalla: pantalla) }
  precondition(!c.media)
  for p in [7,0,6] {
    pulsos(16, true, p); pulsos(1, false, p); pulsos(10, true, p)
    precondition(!c.media)
  }
}
print("Kasuga, ruletas y minijuegos · protección temporal y vuelta a 60.")
var inicialListo = false
turnos.enviado(pantalla: true) { inicialListo }
for _ in 0..<60 { precondition(!turnos.haySitio()) }
inicialListo = true
precondition(turnos.haySitio())
print("Una imagen grande en curso aplaza la segunda solicitud de superficie.")
// Una superficie sigue visible al terminar una ruleta. La tercera
// solicitud debe aplazarse antes de tocar nextDrawable.
precondition(TurnosMetal.superficies == 3)
var completos = 0
func enviar(_ k: Int) {
  precondition(turnos.pide(0))
  turnos.enviado { completos >= k }
}
enviar(1)
enviar(2)
for i in 0..<600 {
  precondition(!turnos.haySitio())
  precondition(!turnos.pide(Double(i)/60))
}
precondition(turnos.repetidas == 600)
completos = 1
for _ in 0..<600 { precondition(turnos.haySitio()) }
enviar(3)
precondition(turnos.corta(10) == 10)
precondition(turnos.repetidas == 0)
for i in 0..<12000 {
  precondition(!turnos.pide(Double(i)))
  completos += 1
  enviar(completos+2)
  precondition(turnos.corta(Double(i)+0.5) == 0.5)
}
completos += 2
for i in 0..<12000 {
  let t = Double(i) / 60
  precondition(turnos.pide(t)) // fallo de creación, no se registró nada
  enviar(completos+1)
  enviar(completos+2)
  precondition(!turnos.pide(t))
  completos += 2
  precondition(turnos.corta(t) == 0 && turnos.repetidas == 0)
}
// Independencia del orden de las notificaciones.
var terminaB = false, orden = [Int]()
turnos.enviado {
  if completos < 1_000_000 { return false }
  orden.append(1)
  return true
}
turnos.enviado {
  if !terminaB { return false }
  orden.append(2)
  return true
}
precondition(!turnos.haySitio())
terminaB = true
precondition(!turnos.haySitio() && orden.isEmpty)
completos = 1_000_000
for _ in 0..<60 { precondition(turnos.haySitio()) }
precondition(orden == [1,2])
for i in 0..<12000 {
  var listo = false
  turnos.enviado(pantalla: true) {
    if !listo { return false }
    orden.append(i+3)
    return true
  }
  precondition(!turnos.haySitio())
  listo = true
  precondition(turnos.haySitio() && turnos.haySitio())
  precondition(orden.count == i+3 && orden.last == i+3)
}
print("12.000 escenas entregadas una vez, sin adelantos por avisos tardíos.")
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
print("Dos envíos y una superficie de reserva, 600 intentos sin hueco y 12.000 recuperaciones correctas.")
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
let retenida = Calidad()
var tiempo = 0.0
func ventana(_ perdidos: Int, carga: Bool = false, media: Bool = false) {
  for i in 0..<60 {
    tiempo += 1.0 / 60
    if i < perdidos { retenida.repetida() } else { retenida.grafica(0.001) }
    retenida.cuadro(media ? 1.0 / 30 : 1.0 / 60, 0.006, tiempo, media: media, carga: carga)
  }
}
for _ in 0..<5 { ventana(20, carga: true) }
ventana(15); ventana(0); ventana(0)
precondition(retenida.nivel == 0)
for _ in 0..<4 { ventana(12) }
precondition(retenida.nivel == 2 && retenida.escala == 0.85)
for _ in 0..<10 { ventana(12) }
precondition(retenida.nivel == 2 && retenida.fondo)
for _ in 0..<4 { ventana(12, media: true) }
precondition(retenida.nivel == 3 && !retenida.fondo)
for _ in 0..<92 { ventana(0) }
precondition(retenida.nivel == 0 && retenida.escala == 1)
print("Saturación sostenida con GPU rápida, recuperación completa y sin rebajar por una sola pausa.")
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
  let maxBufferLength = 4096
  var pedidos = 0
  func makeBuffer(length: Int, options: Opciones) -> MTLBuffer? {
    pedidos += 1
    return length <= 4096 ? MTLBuffer(length) : nil
  }
}
SWIFT
sed -n '/^  final class Porcion {/,/^  var recogidas = /p' Motor.swift
sed -n '/^  struct Cargas {/,/^  \/\/ Fin de Cargas/p' Motor.swift
cat <<'SWIFT'
for i in 1...12000 {
  cargas.pide(i, false)
  cargas.pide(i, true)
  cargas.pide(i+1, false)
  cargas.retira(i+1)
  let lote = cargas.toma()
  precondition(lote == [i:true] && cargas.toma().isEmpty)
  cargas.pide(i, false)
  precondition(cargas.toma() == [i:false])
}
print("12.000 tandas de texturas, última versión, retirada y reintento correctos.")
let pdev = MTLDevice(), previsto = Turnos(Bloques(4096))
previsto.anticipa(pdev, 512)
previsto.anticipa(pdev, 512)
precondition(pdev.pedidos == 1)
var sitios: [Porcion] = []
for i in 0..<16 {
  let x = [UInt8](repeating: UInt8(i), count: 512).withUnsafeBytes {
    previsto.pon(pdev, $0.baseAddress!, 512, envio: UInt64(i))!
  }
  precondition(!sitios.contains { $0 === x })
  sitios.append(x)
  if sitios.count > 3 { sitios.removeFirst() }
}
precondition(pdev.pedidos == 1)
let dev = MTLDevice(), anillo = Turnos(Bloques(32))
var ultimos: [Porcion] = []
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
let gpu = MTLDevice(), rgb = Turnos(Bloques(4096)), fondos = Rellenos()
let blancoBase = fondos.dame(gpu, 100, blanco: true)!
let negroBase = fondos.dame(gpu, 100, blanco: false)!
for i in 0..<12000 {
  let claro = i % 2 == 0
  let fondo = fondos.dame(gpu, 4 + (i % 64) * 4, blanco: claro)!
  precondition(fondo === (claro ? blancoBase : negroBase))
  let f = fondo.contents().assumingMemoryBound(to: Float.self)
  precondition(f[i % 64] == (claro ? 1 : 0))
}
precondition(gpu.pedidos == 2)
var pendientes: [Porcion] = []
for i in 0..<12000 {
  let r = Float(i)
  let valores: [Float] = [r, 0.125, 0.5, 0, 1, r]
  let b = valores.withUnsafeBytes { rgb.rgb(gpu, $0.baseAddress!, bytes: $0.count, cantidad: 3, envio: UInt64(i)) }!
  let q = b.contents().assumingMemoryBound(to: SIMD4<Float>.self)
  precondition(q[0] == SIMD4(r, 0.125, 0.5, 1))
  precondition(q[1] == SIMD4(0, 1, r, 1) && q[2] == SIMD4(repeating: 1))
  for (j, anterior) in pendientes.reversed().enumerated() {
    precondition(b !== anterior && anterior.contents().load(as: Float.self) == Float(i-j-1))
  }
  pendientes.append(b)
  if pendientes.count > 3 { pendientes.removeFirst() }
}
precondition(gpu.pedidos == 3)
let ancho = fondos.dame(gpu, 2048, blanco: true)!
precondition(blancoBase !== ancho && ancho.length == 2048 && negroBase === fondos.dame(gpu, 128, blanco: false))
precondition(blancoBase.contents().load(as: Float.self) == 1)
print("12.000 actualizaciones RGB en cuatro reservas, tres imágenes anteriores intactas y 12.000 usos de dos rellenos.")
// Cientos de mallas, índices cortos y páginas de cuatro turnos.
let falso = MTLDevice(), piezas = Bloques(4096)
var lecturas: [Porcion] = []
for i in 0..<1024 {
  let n = [12, 128, 68, 255][i % 4]
  let datos = [UInt8](repeating: UInt8(i % 251), count: n)
  let x = datos.withUnsafeBytes { piezas.copia(falso, $0.baseAddress!, n) }!
  precondition(x.inicio % 256 == 0 && x.length == n && x.inicio + n <= x.metal.length)
  lecturas.append(x)
}
precondition(falso.pedidos == 64)
precondition(piezas.reserva(falso, 5000) == nil)
precondition(fondos.dame(falso, 5000, blanco: true) == nil)
for (i, x) in lecturas.enumerated() {
  let b = x.contents().assumingMemoryBound(to: UInt8.self)
  for j in 0..<x.length { precondition(b[j] == UInt8(i % 251)) }
}
print("1024 atributos en 64 páginas. Índices cortos, tamaño, alineación y datos comprobados.")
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

# Probar los mismos bytes que recibe la GPU sin requerir el televisor.
{
cat <<'SWIFT'
import Foundation
enum Lienzo {
SWIFT
sed -n '/^  static let aLineal:/,/^  static var colores:/{ /^  static var colores:/!p; }' Lienzo.swift
sed -n '/^  static func nivelesASTC(/,/^  \/\/ Fin de los niveles ASTC/p' Fiesta.swift
cat <<'SWIFT'
}
let paso = Lienzo.Franjas()
for (w,h) in [(1,1),(27,53),(1024,512),(1279,239),(12,5)] {
  let fila = w * 4 + 8
  for modo in 0..<3 {
    var datos = [UInt8](repeating: 0x35, count: fila * h)
    for y in 0..<h {
      for x in 0..<w {
        let i = y * fila + x * 4
        if modo == 0 { datos[i+3] = x % 2 == 0 ? 0 : 255 }
        else if modo == 1 { datos[i+3] = UInt8((i+y) % 256) }
        else { datos[i+3] = y == h-1 && x == w-1 ? 47 : 255 }
      }
    }
    var esperado = datos
    for y in 0..<h {
      for x in 0..<w {
        let i = y * fila + x * 4, a = Int(datos[i+3])
        if a > 0 && a < 255 {
          for k in 0..<3 { esperado[i+k] = Lienzo.aLineal[a*256+Int(datos[i+k])] }
        }
      }
    }
    var resultado = [UInt8](repeating: 0, count: fila*h)
    var filas = 0
    datos.withUnsafeBytes { src in
      paso.entrega(src.baseAddress!, w, h, fila) { y, n, ptr in
        precondition(y == filas && n > 0 && n+y <= h)
        if modo == 0 { precondition(ptr == src.baseAddress! && n == h) }
        else { precondition(n * fila <= 262144) }
        resultado.withUnsafeMutableBytes { dst in
          dst.baseAddress!.advanced(by:y*fila).copyMemory(from:ptr, byteCount:n*fila)
        }
        filas += n
      }
    }
    precondition(filas == h && resultado == esperado)
  }
}
for lado in [4,5,6] {
  var fichero = [UInt8](repeating: 0, count: 68)
  for i in 0..<6 {
    let bloques = ((37 >> i) + lado - 1) / lado
    let alto = (max(1, 15 >> i) + lado - 1) / lado
    let tam = bloques * alto * 16
    fichero += [UInt8(tam % 256),UInt8(tam / 256),0,0]
    fichero += [UInt8](repeating: UInt8(i+1), count: tam)
  }
  func leer(_ f: [UInt8]) -> Bool {
    f.withUnsafeBytes { p in
      var proximo = 0
      let ok = Lienzo.nivelesASTC(p,37,15,6,lado,68) { m,a,b,fila,inicio in
        let tam = fila * ((b+lado-1) / lado)
        precondition(m == proximo && a == max(1,37 >> m))
        precondition(inicio >= p.baseAddress! && inicio.advanced(by:tam) <= p.baseAddress!.advanced(by:p.count))
        precondition(inicio.load(as:UInt8.self) == UInt8(m+1))
        precondition(inicio.load(fromByteOffset:tam-1,as:UInt8.self) == UInt8(m+1))
        proximo += 1
      }
      return ok && proximo == 6
    }
  }
  precondition(leer(fichero))
  precondition(!leer(Array(fichero.dropLast())))
  precondition(!leer(Array(fichero.prefix(71))))
  fichero[68]=0; fichero[69]=0
  precondition(!leer(fichero))
}
print("15 lienzos idénticos, ASTC de 4, 5 y 6, tamaños impares y niveles truncados correctos.")
SWIFT
} > "$d/texturas.swift"
swift "$d/texturas.swift"

# Archivo temporal independiente del registro de la aplicación.
{
echo 'import Foundation'
sed -n '/^final class RegistroTV {/,/^}/p' Fiesta.swift
cat <<'SWIFT'
let path = URL(fileURLWithPath: CommandLine.arguments[1])
let registro = RegistroTV(path)
func lee() throws -> String { try String(contentsOf: path, encoding: .utf8) }
try "otra sesión".write(to: path, atomically: true, encoding: .utf8)
registro.agrega("principio")
let lector = try FileHandle(forReadingFrom: path)
registro.agrega("日本語")
let esperado = "principio\n日本語\n"
let enDisco = try lector.readToEnd()
try lector.close()
precondition(enDisco == Data(esperado.utf8))
try FileManager.default.removeItem(at: path)
registro.agrega("sigue")
let repuesto = try lee()
precondition(repuesto == esperado+"sigue\n")
try "cortado".write(to: path, atomically: true, encoding: .utf8)
registro.agrega("fin")
let trasCorte = try lee()
precondition(trasCorte == repuesto+"fin\n")
for i in 0..<4000 { registro.agrega("intervalos 1,300,299,300,0,32 · 状態 "+String(i)+String(repeating:"x",count:52)) }
let final = try lee()
precondition(final.utf8.count <= 200_000 && final.hasPrefix("intervalos ") && final.contains("3999x"))
registro.agrega(String(repeating: "語", count: 100_000))
let grande = try lee()
precondition(grande.utf8.count <= 100_000 && grande.hasSuffix("語\n"))
print("Registro de 4000 líneas, borrado, truncado y rotación UTF-8 correctos.")
SWIFT
} > "$d/registro.swift"
swift "$d/registro.swift" "$d/medidas.txt"

# Mismos selectores, especificidad y orden que las tres consultas por separado.
{
cat pagina/Estilo.swift
cat <<'SWIFT'
struct Linea {}
final class Capa {}
extension Hojas {
  func porSeparado(_ n: Nodo, _ ps: String) -> [Int] {
    var l = [Regla]()
    func mira(_ lista: [Regla]?) {
      for v in lista ?? [] where v.pseudo == ps && v.sel.req.allSatisfy({ arriba[$0] != nil }) && v.sel.casa(n) {
        l.append(v)
      }
    }
    for c in n.clases { mira(clase[c]) }
    if !n.ident.isEmpty { mira(ident[n.ident]) }
    mira(tag[n.tag])
    mira(todas)
    return l.sorted { ($0.sel.esp, $0.orden) < ($1.sel.esp, $1.orden) }.map { $0.orden }
  }
}
let hojas = Hojas(), panel = Nodo(5)
panel.tag = "div"
panel.ident = "fzhud"
panel.clases = ["fz-hud"]
panel.hijos = (0..<4).map { Nodo(10 + $0) }
for n in panel.hijos { n.padre = panel; n.tag = "div"; n.clases = ["fz-pc"] }
hojas.lee("""
div {color: #ff0} .fz-pc {opacity: 1}
.fz-pc::after { content: "a" } .fz-pc:focus::after { content: "b" }
#fzhud > .on::before { content: "c" } .on + div::before { content: "d" }
.fz-pc:first-child {color: white} .fz-hud .fz-pc:nth-child(2) {opacity: 0.5}
#fzhud:has(.on) .fz-pc {color: blue} .on ~ .fz-pc::after { content: "e" }
[data-turno]::before { content: "f" } * {margin: 1px}
""")
var activos = 0, delante = 0, detras = 0
for i in 0..<600 {
  if i == 300 { hojas.lee("div.fz-pc::after { content: 'extra' }") }
  for (j,n) in panel.hijos.enumerated() {
    n.foco = (i+1)%4 == j
    n.clases = i%4 == j ? ["fz-pc","on"] : ["fz-pc"]
    n.at = (i%3 == j) ? ["data-turno":"1"] : [:]
  }
  for n in panel.hijos {
    hojas.sube(n)
    let grupos = hojas.reglas(n)
    precondition(grupos.base.map { $0.orden } == hojas.porSeparado(n,""))
    precondition(grupos.antes.map { $0.orden } == hojas.porSeparado(n,"before"))
    precondition(grupos.despues.map { $0.orden } == hojas.porSeparado(n,"after"))
    activos += grupos.base.count
    delante += grupos.antes.count
    detras += grupos.despues.count
  }
}
precondition(activos >= 4800 && delante >= 600 && detras >= 2400)
print("2400 tarjetas con cambios de turno, foco y estilos, 7200 grupos idénticos.")
SWIFT
} > "$d/panel.swift"
swift "$d/panel.swift"
