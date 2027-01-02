// Motor de minijuegos: corre el código original en JavaScriptCore y dibuja su escena con Metal.
import UIKit
import os
import Metal
import simd
#if !HERMES
import JavaScriptCore
#endif
import AVFoundation

struct Trozo { var m = simd_float4x4(1); var c = SIMD4<Float>(), e = SIMD4<Float>(), uv = SIMD4<Float>(), k = SIMD4<Float>(); var f: UInt32 = 0, a: UInt32 = 0, b: UInt32 = 0, d: UInt32 = 0 }
#if HERMES
let conHermes = true
#else
let conHermes = false
#endif
struct Foco { var p = SIMD4<Float>(), c = SIMD4<Float>() }


struct Esc { var vp, v, p: simd_float4x4; var ojo, niebla, aj: SIMD4<Float> }
final class Motor {
  let pagina = Pagina(); weak var mandos: Mandos?; var recarga: (() -> Void)?, alVer: (() -> Void)?, peorPag = 0.0, nPag = 0, fMandos: JSValue!, fRefresca: JSValue!, fFin: JSValue!, audio: Audio!
  struct Prog { let v, f: MTLFunction; let nt, na: Int }; var progs: [Int: Prog] = [:], atr: [String: Porcion] = [:], atrDe: [Int: Set<String>] = [:], uni: UnsafeMutablePointer<Float>!, tus: UnsafeMutablePointer<Float>!, hue: UnsafeMutablePointer<Float>!, uBuf: [MTLBuffer] = [], hBuf: [MTLBuffer] = [], pieles: [Int: [MTLBuffer]] = [:], fotos: [Int: Data] = [:], vez = 0, tProg: [Int: MTLRenderPipelineState] = [:]
  final class Malla { var caja: [Double]?; var p, n, u, c: Porcion, i: Porcion?; init(_ p: Porcion, _ n: Porcion, _ u: Porcion, _ c: Porcion, _ i: Porcion?) { self.p = p; self.n = n; self.u = u; self.c = c; self.i = i } }
  let dev: MTLDevice, lib: MTLLibrary, cola: MTLCommandQueue, js = JSContext()!; unowned let pintor: Pintor; var mallas: [Int: Malla] = [:], copias: [Int: (Porcion, Porcion)] = [:], tex: [Int: MTLTexture] = [:], tubos: [Int: MTLRenderPipelineState] = [:], somb: [MTLRenderPipelineState] = [], tFondo: MTLRenderPipelineState!, sam: [MTLSamplerState] = []
  var turnos: [Int: Turnos] = [:], tomas: UnsafeMutablePointer<Float>!, hul: UnsafeMutablePointer<Float>!, hulHechos = 0, inversas: [Int: [simd_float4x4]] = [:], fotoAca: Acabado?, fotoTex: MTLTexture?; var fCuadro: JSValue!, lista: UnsafeMutablePointer<Float>!, luz: UnsafeMutablePointer<Float>!, airV: UnsafeMutablePointer<Float>!, med: UnsafeMutablePointer<Float>!, vivo = false, tJS = 0.0, nJS = 0, peorJS = 0.0, nDib = 0; var fin: ((String) -> Void)?; var piel: [String: MTLRenderPipelineState] = [:]
  init(_ p: Pintor) { pintor = p; dev = p.dev; lib = p.lib; cola = p.cola; let a = CACurrentMediaTime()
    for i in 0..<4 { let d = MTLSamplerDescriptor(); d.minFilter = .linear; d.magFilter = .linear; d.mipFilter = .linear; d.maxAnisotropy = 4; d.sAddressMode = i & 1 == 1 ? .repeat : .clampToEdge; d.tAddressMode = i & 2 == 2 ? .repeat : .clampToEdge; sam.append(dev.makeSamplerState(descriptor: d)!) }
    for i in 0..<3 { let q = MTLRenderPipelineDescriptor(); q.depthAttachmentPixelFormat = pintor.sViva.pixelFormat; q.vertexFunction = i == 2 ? lib.makeFunction(name: "vSombraPiel") : try! lib.makeFunction(name: "vEscenaSombra", constantValues: Motor.consts(0, false, false, false, i == 1)); somb.append(try! dev.makeRenderPipelineState(descriptor: q)) }
    let q = MTLRenderPipelineDescriptor(); q.rasterSampleCount = pintor.muestras; q.colorAttachments[0].pixelFormat = Acabado.color; q.depthAttachmentPixelFormat = .depth32Float; q.vertexFunction = lib.makeFunction(name: "vFondo"); q.fragmentFunction = lib.makeFunction(name: "fFondo"); tFondo = try! dev.makeRenderPipelineState(descriptor: q)
    puentes(); js.exceptionHandler = { c, e in Bitacora.di("JS \(e?.toString() ?? "") \((e?.objectForKeyedSubscript("stack")?.toString() ?? "").prefix(300))") }
    let L = ((try? String(contentsOf: Bundle.main.url(forResource: "guiones", withExtension: "txt", subdirectory: "juego")!, encoding: .utf8)) ?? "").split(separator: "\n").map(String.init), es = Bundle.main.preferredLocalizations.first?.hasPrefix("es") ?? true
    func corre(_ f: String) { guard let u = Bundle.main.url(forResource: f, withExtension: "js", subdirectory: "juego"), var c = try? String(contentsOf: u, encoding: .utf8) else { Bitacora.di("sin guion \(f)"); return }; if ["nav", "dibujo"].contains(f) { c = c.replacingOccurrences(of: #"(?m)^(const|let) "#, with: "var ", options: .regularExpression) }; if f == "core" { js.evaluateScript("document.body.innerHTML='<main id=app></main>'") }; js.evaluateScript(c, withSourceURL: URL(string: "app://\(f).js")) }
    #if HERMES
    // Todo el juego va en un solo archivo ya compilado (Exportar/une.py).
    let ni: @convention(block) (Int) -> String = { $0 == 0 ? (es ? "es-MX" : "en-US") : Guardado.todo() }; pon("nInicio", ni)
    if !js.correArchivo(Bundle.main.url(forResource: "todo", withExtension: "hbc", subdirectory: "juego")!) { Bitacora.di("el juego no arrancó") }
    #endif
    for f in L where !conHermes { corre(f); if f == "dom" { js.evaluateScript("window.KFJ_TV=1;navigator.language='\(es ? "es-MX" : "en-US")';repon(\(Guardado.todo()))") } else if f == "fiesta-japon-ini", js.evaluateScript("!!(window.KFJ&&KFJ.en)")!.toBool() { corre("fiesta-japon-en") } }
    fMandos = js.objectForKeyedSubscript("mandosEntra"); fRefresca = js.objectForKeyedSubscript("refresca"); fFin = js.objectForKeyedSubscript("finAnim")
    fCuadro = js.objectForKeyedSubscript("cuadro"); lista = puntero("LISTA"); luz = puntero("LUZ"); airV = puntero("AIRE"); med = puntero("MED"); tomas = puntero("TOMAS"); hul = puntero("HUL"); uni = puntero("UNI"); tus = puntero("TUS"); hue = puntero("HUE"); Bitacora.di(String(format: "motor listo en %.2f s", CACurrentMediaTime() - a)) }
  func puntero(_ n: String) -> UnsafeMutablePointer<Float> { let v = js.objectForKeyedSubscript(n)!; return JSObjectGetTypedArrayBytesPtr(js.jsGlobalContextRef, v.jsValueRef, nil)!.assumingMemoryBound(to: Float.self) }
  func bytes(_ v: JSValue) -> (UnsafeMutableRawPointer, Int)? { guard v.isObject, let o = v.jsValueRef else { return nil }; let c = js.jsGlobalContextRef; let n = JSObjectGetTypedArrayByteLength(c, o, nil); guard n > 0, let p = Motor.sitio(c, o) else { return nil }; return (p, n) }
  // El relleno nunca se modifica. Los cambios de una malla sustituyen su
  // referencia completa por una ranura privada en nTrozo. El límite evita
  // retener un modelo excepcionalmente grande al cambiar de tablero.
  private let rellenos = Rellenos()
  // Separar el tablero (larga vida) de los anillos de escritura del cuadro.
  private let fijas = Bloques(agrupaModelos: true)
  private let variables = Bloques()
  private var series: [String: Turnos] = [:]
  private let franjas = Lienzo.Franjas()
  private var tintas: [Int: Turnos] = [:]
  func buf(_ v: JSValue, _ n: Int, _ relleno: Float) -> MTLBuffer? {
    if let (p, l) = bytes(v), l >= n { return dev.makeBuffer(bytes: p, length: l) }
    return rellenos.dame(dev, n, blanco: relleno != 0)
  }
  // Los dos tipos de puente comparten un único espacio de nombres en JS.
  private func verificaPuente(_ n: String) {
    let c = js.jsGlobalContextRef, s = JSStringCreateWithUTF8CString(n)!
    defer { JSStringRelease(s) }
    precondition(!JSObjectHasProperty(c, JSContextGetGlobalObject(c), s), "función nativa repetida: \(n)")
  }
  func pon<T>(_ n: String, _ b: T) { verificaPuente(n); js.setObject(b, forKeyedSubscript: n as NSString) }
  // Cambia sólo al enviar una imagen, nunca al omitirla ni en los pasos
  // intermedios del simulador. Las fotos usan su propia memoria y son síncronas.
  var envio: UInt64 = 0
  /// Tres cuadros en vuelo y el que se prepara antes de pedir turno a Metal.
  /// Las cuatro ranuras crecen por separado cuando varía el número de instancias.
  // Región de un búfer. La longitud lógica excluye el relleno de alineación.
  // Metal retiene el búfer durante el dibujo aunque se retire su última malla.
  final class Porcion {
    let metal: MTLBuffer
    let inicio, length: Int
    init(_ b: MTLBuffer, _ inicio: Int, _ n: Int) {
      metal = b; self.inicio = inicio; length = n
    }
    func contents() -> UnsafeMutableRawPointer { metal.contents().advanced(by: inicio) }
  }
  // Escribir siempre al final. No reciclar huecos de mallas borradas que
  // aún podría estar leyendo la GPU. Solo se conserva la última página.
  final class Bloques {
    private var actual: MTLBuffer?
    private var libre = 0
    private let pagina: Int
    // Al cargar cuatro modelos seguidos se solían pedir docenas de
    // asignaciones independientes a Metal. Agrupar SOLO atributos estáticos
    // medianos. Las páginas nunca se reescriben, ni se mezclan con los
    // anillos de animación o las mallas pequeñas que persisten entre juegos.
    private let modelos: Bloques?
    init(_ pagina: Int = 256 * 1024, agrupaModelos: Bool = false) {
      self.pagina = pagina
      self.modelos = agrupaModelos ? Bloques(1024 * 1024) : nil
    }
    func reserva(_ d: MTLDevice, _ bytes: Int) -> Porcion? {
      guard bytes > 0, bytes <= d.maxBufferLength else { return nil }
      let n = bytes
      if n > pagina / 4 {
        if let modelos, n <= modelos.pagina / 4 { return modelos.reserva(d, n) }
        guard let b = d.makeBuffer(length: n, options: .storageModeShared) else { return nil }
        return Porcion(b, 0, n)
      }
      if actual == nil || libre > pagina - n {
        guard let b = d.makeBuffer(length: pagina, options: .storageModeShared) else { return nil }
        actual = b
        libre = 0
      }
      guard let b = actual else { return nil }
      let x = Porcion(b, libre, n)
      libre += (n + 255) & ~255
      return x
    }
    func copia(_ d: MTLDevice, _ p: UnsafeRawPointer, _ n: Int) -> Porcion? {
      guard n > 0, let x = reserva(d, n) else { return nil }
      memcpy(x.contents(), p, n)
      return x
    }
  }
  final class Turnos {
    private var b: [Porcion?] = [nil, nil, nil, nil]
    private var i = 0, preparado: UInt64?
    let bloques: Bloques
    init(_ bloques: Bloques = Bloques()) { self.bloques = bloques }
    // Preparar sólo matrices pequeñas durante la carga. No mover i ni
    // marcar ninguna ranura como escrita hasta que pon copie el atributo.
    func anticipa(_ d: MTLDevice, _ n: Int) {
      guard n >= 256 && n <= 65536 else { return }
      for j in b.indices where b[j] == nil {
        guard let x = bloques.reserva(d, n) else { break }
        b[j] = x
      }
    }
    private func reserva(_ d: MTLDevice, _ n: Int, envio: UInt64) -> Porcion? {
      // Sin envío, el siguiente intento puede actualizar sólo la ranura
      // en preparación. Las otras tres pueden seguir en uso, incluso si
      // el mismo atributo cambió muchas veces antes de presentar el cuadro.
      if preparado != envio { i = (i + 1) % b.count; preparado = envio }
      if (b[i]?.length ?? 0) < max(16, n) {
        guard let nueva = bloques.reserva(d, max(n, 16)) else { return nil }
        b[i] = nueva
      }
      return b[i]
    }
    func pon(_ d: MTLDevice, _ p: UnsafeRawPointer, _ n: Int, envio: UInt64) -> Porcion? {
      guard let x = reserva(d, n, envio: envio) else { return nil }
      memcpy(x.contents(), p, n)
      return x
    }
    static func pinta(_ b: Porcion, _ p: UnsafeRawPointer, bytes: Int, cantidad: Int) {
      let f = p.assumingMemoryBound(to: Float.self)
      let o = b.contents().assumingMemoryBound(to: SIMD4<Float>.self)
      let n = min(bytes / 12, cantidad)
      for j in 0..<n { o[j] = SIMD4(f[j * 3], f[j * 3 + 1], f[j * 3 + 2], 1) }
      for j in n..<cantidad { o[j] = SIMD4(repeating: 1) }
    }
    func rgb(_ d: MTLDevice, _ p: UnsafeRawPointer, bytes: Int, cantidad: Int, envio: UInt64) -> Porcion? {
      guard let b = reserva(d, cantidad * 16, envio: envio) else { return nil }
      Turnos.pinta(b, p, bytes: bytes, cantidad: cantidad)
      return b
    }
  }
  final class Rellenos {
    private var blanco: MTLBuffer?, negro: MTLBuffer?
    func dame(_ d: MTLDevice, _ n: Int, blanco claro: Bool) -> MTLBuffer? {
      let cantidad = max(16, n)
      if let b = (claro ? blanco : negro), b.length >= cantidad { return b }
      let limite = 1024 * 1024
      var bytes = 256
      while bytes < cantidad && bytes < limite { bytes *= 2 }
      bytes = max(bytes, cantidad)
      guard let b = d.makeBuffer(length: bytes, options: .storageModeShared) else { return nil }
      let f = b.contents().assumingMemoryBound(to: Float.self)
      for j in 0..<(bytes / 4) { f[j] = claro ? 1 : 0 }
      if bytes <= limite {
        if claro { blanco = b } else { negro = b }
      }
      return b
    }
  }
  /// Entre minijuegos no repetir una recolección completa si la anterior
  /// acaba de dejar la misma huella. Al salir o con poco margen se hace siempre.
  struct Recogidas {
    var base = 0.0, saltos = 0
    mutating func toca(_ m: Double, umbral: Double, libre: UInt64) -> Bool {
      if umbral <= 0 { base = 0; saltos = 0; return true }
      if m <= umbral { base = 0; saltos = 0; return false }
      if base > 0 && m < base + 48 && saltos < 2 && (libre == 0 || libre >= 192 * 1024 * 1024) {
        saltos += 1
        return false
      }
      saltos = 0
      return true
    }
  }
  var recogidas = Recogidas()

  // La última revisión de cada mapa es la que consumen todas las tomas del
  // cuadro. No reservar texturas dentro de una llamada anidada de Hermes.
  struct Cargas {
    private(set) var pendientes = [Int: Bool]()
    mutating func pide(_ id: Int, _ color: Bool) { pendientes[id] = color }
    mutating func retira(_ id: Int) { pendientes[id] = nil }
    mutating func toma() -> [Int: Bool] {
      guard !pendientes.isEmpty else { return [:] }
      let lote = pendientes
      pendientes = [:]
      return lote
    }
  }
  private var cargas = Cargas()
  // Fin de Cargas
  static weak var actual: Motor?
  /// Una lista puede ser un trozo de un bloque compartido. El sistema da el principio del bloque y hay que sumar el sitio del trozo; se comprueba una vez, por si otra versión ya lo suma.
  static var suma: Bool?
  static func sitio(_ c: JSContextRef?, _ o: JSObjectRef?) -> UnsafeMutableRawPointer? {
    guard let p = JSObjectGetTypedArrayBytesPtr(c, o, nil) else { return nil }; let k = JSObjectGetTypedArrayByteOffset(c, o, nil); if k == 0 { return p }
    if suma == nil { let s = JSStringCreateWithUTF8CString("new Uint8Array(new Uint8Array([7,7,7,7,7,7,7,7,9,9,9,9,9,9,9,9]).buffer,8)")!; defer { JSStringRelease(s) }
      if let v = JSEvaluateScript(c, s, nil, nil, 0, nil), let q = JSObjectGetTypedArrayBytesPtr(c, JSValueToObject(c, v, nil), nil) { suma = q.load(as: UInt8.self) == 7 } }
    return suma == false ? p : p + k }
  static func dato(_ c: JSContextRef?, _ v: JSValueRef?) -> (UnsafeRawPointer, Int)? { guard let v = v, JSValueIsObject(c, v) else { return nil }; let o = JSValueToObject(c, v, nil); let n = JSObjectGetTypedArrayByteLength(c, o, nil); guard n > 0, let p = Motor.sitio(c, o) else { return nil }; return (UnsafeRawPointer(p), n) }
  func directo(_ n: String, _ f: @escaping JSObjectCallAsFunctionCallback) { verificaPuente(n); let c = js.jsGlobalContextRef, s = JSStringCreateWithUTF8CString(n)!; let o = JSObjectMakeFunctionWithCallback(c, s, f); JSObjectSetProperty(c, JSContextGetGlobalObject(c), s, o, JSPropertyAttributes(kJSPropertyAttributeNone), nil); JSStringRelease(s) }
  func directos() { Motor.actual = self
    // Evitar intermediarios de Objective-C para cada atributo. Los datos
    // se copian al consumirlos y ningún puntero de JS sale de la llamada.
    directo("nTex") { c, _, _, n, a, _ in
      guard let m = Motor.actual, n >= 2, let a = a else { return JSValueMakeBoolean(c, false) }
      let id = JSValueToNumber(c, a[0], nil)
      guard id.isFinite, id > 0, id <= Double(Int32.max), id.rounded() == id else {
        return JSValueMakeBoolean(c, false)
      }
      let color = JSValueToNumber(c, a[1], nil) == 1
      let i = Int(id)
      guard m.fotos[i] != nil || Lienzo.todos[i] != nil || Lienzo.archivos[i] != nil else {
        return JSValueMakeBoolean(c, false)
      }
      m.cargas.pide(i, color)
      return JSValueMakeBoolean(c, true)
    }
    directo("nGeo") { c, _, _, argc, a, _ in
      guard let m = Motor.actual, argc >= 8, let a = a else { return JSValueMakeUndefined(c) }
      let id = Int(JSValueToNumber(c, a[0], nil)), n = Int(JSValueToNumber(c, a[1], nil))
      let cs = Int(JSValueToNumber(c, a[6], nil))
      m.mallas[id] = nil
      guard n > 0, n <= m.dev.maxBufferLength / 16 else { return JSValueMakeUndefined(c) }
      func atributo(_ k: Int, _ tam: Int, blanco: Bool = false) -> Porcion? {
        if let (p, l) = Motor.dato(c, a[k]), l >= tam { return m.fijas.copia(m.dev, p, tam) }
        return m.rellenos.dame(m.dev, tam, blanco: blanco).map { Porcion($0, 0, tam) }
      }
      guard let (src, len) = Motor.dato(c, a[2]), len >= n * 12,
            let pos = m.fijas.copia(m.dev, src, n * 12),
            let normal = atributo(3, n * 12), let uv = atributo(4, n * 8) else { return JSValueMakeUndefined(c) }
      let color: Porcion
      if cs == 3, let (p, bytes) = Motor.dato(c, a[5]) {
        guard let b = m.fijas.reserva(m.dev, n * 16) else { return JSValueMakeUndefined(c) }
        Turnos.pinta(b, p, bytes: bytes, cantidad: n)
        color = b
      } else {
        guard let b = atributo(5, n * 16, blanco: true) else { return JSValueMakeUndefined(c) }
        color = b
      }
      var indices: Porcion?
      if let (p, bytes) = Motor.dato(c, a[7]) {
        guard let b = m.fijas.copia(m.dev, p, bytes) else { return JSValueMakeUndefined(c) }
        indices = b
      }
      let pieza = Malla(pos, normal, uv, color, indices)
      if n <= 24000 {
        var caja = [Double](repeating: 0, count: 6)
        geo_caja(src.assumingMemoryBound(to: Float.self), Int32(n), &caja)
        if caja.allSatisfy({ $0.isFinite }) { pieza.caja = caja }
      }
      m.mallas[id] = pieza
      return JSValueMakeUndefined(c)
    }
    // Los atributos propios usan el mismo acceso directo que la posición.
    // La primera versión es estática. Solo abrir un anillo si vuelve a cambiar.
    directo("nAtr") { c, _, _, n, a, _ in
      guard let m = Motor.actual, n >= 5, let a = a else { return JSValueMakeBoolean(c, false) }
      let g = Int(JSValueToNumber(c, a[0], nil)), p = Int(JSValueToNumber(c, a[1], nil))
      let k = Int(JSValueToNumber(c, a[2], nil)), ancho = Int(JSValueToNumber(c, a[4], nil))
      let clave = "\(g)-\(p)-\(k)"
      guard let malla = m.mallas[g], (1...4).contains(ancho),
            let (src, bytes) = Motor.dato(c, a[3]), bytes >= malla.p.length / 12 * ancho * 4 else {
        m.atr[clave] = nil
        return JSValueMakeBoolean(c, false)
      }
      let destino: Porcion?
      if m.atr[clave] == nil {
        destino = m.fijas.copia(m.dev, src, bytes)
      } else {
        let t = m.series[clave] ?? Turnos(m.variables)
        m.series[clave] = t
        destino = t.pon(m.dev, src, bytes, envio: m.envio)
      }
      guard let x = destino else { return JSValueMakeBoolean(c, false) }
      m.atrDe[g, default: []].insert(clave)
      m.atr[clave] = x
      return JSValueMakeBoolean(c, true)
    }
    directo("nIns") { c, _, _, n, a, _ in
      guard let m = Motor.actual, n > 3, let a = a else { return JSValueMakeUndefined(c) }
      let id = Int(JSValueToNumber(c, a[0], nil)), k = Int(JSValueToNumber(c, a[1], nil))
      guard k >= 0 else { return JSValueMakeUndefined(c) }
      let anterior = m.copias[id]
      var mb = anterior?.0, cb = anterior?.1
      if let (p, l) = Motor.dato(c, a[2]) {
        let t = m.turnos[id] ?? { let t = Turnos(m.variables); m.turnos[id] = t; return t }()
        if anterior == nil && n > 5 && l >= k * 64 && JSValueToNumber(c, a[5], nil) == 1 { t.anticipa(m.dev, k * 64) }
        mb = l >= k * 64 ? t.pon(m.dev, p, min(l, max(1, k) * 64), envio: m.envio) : nil
      }
      guard let matrices = mb, matrices.length >= k * 64 else {
        m.copias[id] = nil
        return JSValueMakeUndefined(c)
      }
      let color = Motor.dato(c, a[3])
      if let (q, bytes) = color {
        let t = m.tintas[id] ?? { let t = Turnos(m.variables); m.tintas[id] = t; return t }()
        if n > 6 && JSValueToNumber(c, a[6], nil) == 4 {
          // El emisor conserva el alfa de cada tramo, también al reutilizar el lote.
          let longitud = max(16, k * 16)
          cb = bytes >= longitud ? t.pon(m.dev, q, longitud, envio: m.envio) : nil
        } else {
          cb = t.rgb(m.dev, q, bytes: bytes, cantidad: k, envio: m.envio)
        }
        if cb == nil { m.copias[id] = nil; return JSValueMakeUndefined(c) }
      } else if (cb?.length ?? 0) < max(16, k * 16) || (n > 4 && JSValueToNumber(c, a[4], nil) != 0) {
        cb = m.rellenos.dame(m.dev, k * 16, blanco: true).map { Porcion($0, 0, $0.length) }
        m.tintas[id] = nil
      }
      if let colores = cb { m.copias[id] = (matrices, colores) } else { m.copias[id] = nil }
      return JSValueMakeUndefined(c)
    }
    // Una parte de una malla: 0 posición, 1 normal, 2 dibujo, 3 color.
    directo("nTrozo") { c, _, _, n, a, _ in guard let m = Motor.actual, n > 3, let a = a else { return JSValueMakeUndefined(c) }; let id = Int(JSValueToNumber(c, a[0], nil)), w = Int(JSValueToNumber(c, a[1], nil)), s = Int(JSValueToNumber(c, a[3], nil)); guard let g = m.mallas[id], let (p, l) = Motor.dato(c, a[2]) else { return JSValueMakeUndefined(c) }; let t = m.turnos[-(id * 4 + w) - 1] ?? { let t = Turnos(m.variables); m.turnos[-(id * 4 + w) - 1] = t; return t }()
      if w == 3 && s != 4 {
        guard l >= 12 else { return JSValueMakeUndefined(c) }
        if let x = t.rgb(m.dev, p, bytes: l, cantidad: l / 12, envio: m.envio) { g.c = x }
      } else if let x = t.pon(m.dev, p, l, envio: m.envio) {
        switch w { case 0: g.p = x; g.caja = nil; case 1: g.n = x; case 2: g.u = x; default: g.c = x }
      }
      return JSValueMakeUndefined(c)
    }
    // Geometría completa en C++: 0 mover, 1 girar normales, 2 caja, 3 radio, 4 normales por vértice.
    directo("nGeom") { c, _, _, n, a, _ in guard n > 3, let a = a, let (p, l) = Motor.dato(c, a[1]), let (q, lq) = Motor.dato(c, a[3]) else { return JSValueMakeUndefined(c) }; let k = Int(JSValueToNumber(c, a[2], nil)); guard k * 12 <= l else { return JSValueMakeUndefined(c) }
      let f = UnsafeMutableRawPointer(mutating: p).assumingMemoryBound(to: Float.self), d = UnsafeMutableRawPointer(mutating: q).assumingMemoryBound(to: Double.self), m = Int32(k)
      switch Int(JSValueToNumber(c, a[0], nil)) { case 0: geo_mueve(f, m, d); case 1: geo_normales_m(f, m, d); case 2: geo_caja(f, m, d); case 3: return JSValueMakeNumber(c, geo_radio(f, m, d))
      default: guard n > 6, k * 12 <= lq else { break }; let w = Int(JSValueToNumber(c, a[6], nil)), h = Int(JSValueToNumber(c, a[5], nil)), i = Motor.dato(c, a[4]); if let i = i, h * w > i.1 { break }; geo_normales(f, UnsafeMutableRawPointer(mutating: q).assumingMemoryBound(to: Float.self), m, i?.0, Int32(h), Int32(w)) }; return JSValueMakeUndefined(c) }
    // Caja con huesos: (puntos, n, índices, pesos, matrices de hueso, unión + inversa; la caja vuelve en los primeros seis)
    directo("nPiel4") { c, _, _, n, a, _ in guard n > 5, let a = a, let (p, l) = Motor.dato(c, a[0]), let (i, li) = Motor.dato(c, a[2]), let (w, lw) = Motor.dato(c, a[3]), let (b, lb) = Motor.dato(c, a[4]), let (m, lm) = Motor.dato(c, a[5]) else { return JSValueMakeBoolean(c, false) }
      let k = Int(JSValueToNumber(c, a[1], nil)); guard k > 0, k * 12 <= l, k * 16 <= li, k * 16 <= lw, lm >= 256 else { return JSValueMakeBoolean(c, false) }; let d = UnsafeMutableRawPointer(mutating: m).assumingMemoryBound(to: Double.self); var s = [Double](repeating: 0, count: 6)
      geo_caja_piel(p.assumingMemoryBound(to: Float.self), Int32(k), i.assumingMemoryBound(to: Float.self), w.assumingMemoryBound(to: Float.self), b.assumingMemoryBound(to: Double.self), Int32(lb / 128), d, d + 16, &s); for q in 0..<6 { d[q] = s[q] }; return JSValueMakeBoolean(c, true) }
    // Atributo en enteros o intercalado, a flotantes: (origen, tipo, paso, desde, k, n, normalizado, salida)
    directo("nFlota") { c, _, _, n, a, _ in guard n > 7, let a = a, let (p, l) = Motor.dato(c, a[0]), let (o, lo) = Motor.dato(c, a[7]) else { return JSValueMakeBoolean(c, false) }; let v = (1..<7).map { Int(JSValueToNumber(c, a[$0], nil)) }, t = Int32(v[0]), k = v[3], m = v[4]
      guard k > 0, m > 0, v[1] >= k, v[2] >= 0, ((m - 1) * v[1] + v[2] + k) * Int(geo_ancho(t)) <= l, m * k * 4 <= lo else { return JSValueMakeBoolean(c, false) }; geo_flotantes(p, t, Int32(v[1]), Int32(v[2]), Int32(k), Int32(m), Int32(v[5]), UnsafeMutableRawPointer(mutating: o).assumingMemoryBound(to: Float.self)); return JSValueMakeBoolean(c, true) }
    // Y de vuelta, de tres en tres: (destino, tipo, paso, desde, n, normalizado, entrada)
    directo("nGuardaMalla") { c, _, _, n, a, _ in guard n > 6, let a = a, let (p, l) = Motor.dato(c, a[0]), let (e, le) = Motor.dato(c, a[6]) else { return JSValueMakeBoolean(c, false) }; let v = (1..<6).map { Int(JSValueToNumber(c, a[$0], nil)) }, t = Int32(v[0]), m = v[3]
      guard t >= 0, t < 4 || t == 6, m > 0, v[1] >= 3, v[2] >= 0, ((m - 1) * v[1] + v[2] + 3) * Int(geo_ancho(t)) <= l, m * 12 <= le else { return JSValueMakeBoolean(c, false) }; geo_guarda(UnsafeMutableRawPointer(mutating: p), t, Int32(v[1]), Int32(v[2]), Int32(m), Int32(v[4]), e.assumingMemoryBound(to: Float.self)); return JSValueMakeBoolean(c, true) }
    // Pesos de los huesos que suman uno: (pesos, tipo, paso, desde, n)
    directo("nPesos") { c, _, _, n, a, _ in guard n > 4, let a = a, let (p, l) = Motor.dato(c, a[0]) else { return JSValueMakeBoolean(c, false) }; let v = (1..<5).map { Int(JSValueToNumber(c, a[$0], nil)) }, t = Int32(v[0])
      guard t == 1 || t == 3, v[1] >= 4, v[2] >= 0, v[3] > 0, ((v[3] - 1) * v[1] + v[2] + 4) * Int(geo_ancho(t)) <= l else { return JSValueMakeBoolean(c, false) }; geo_pesos(UnsafeMutableRawPointer(mutating: p), t, Int32(v[1]), Int32(v[2]), Int32(v[3])); return JSValueMakeBoolean(c, true) }
    directo("nPule") { c, _, _, n, a, _ in guard n > 3, let a = a, let (p, l) = Motor.dato(c, a[0]), let (o, lo) = Motor.dato(c, a[3]) else { return JSValueMakeUndefined(c) }; let k = Int(JSValueToNumber(c, a[1], nil)); guard k * 12 <= l, k * 12 <= lo else { return JSValueMakeUndefined(c) }
      geo_pule(p.assumingMemoryBound(to: Float.self), Int32(k), JSValueToNumber(c, a[2], nil), UnsafeMutableRawPointer(mutating: o).assumingMemoryBound(to: Float.self)); return JSValueMakeUndefined(c) }
    // Mapa del pasto: lectura, senderos, desenfoque y pintura de una sola vez. (suelo, resto, N, y0, r, cov, ao, gy, via, senderos o null, paso, x0, z0, R, salida)
    directo("nCesped") { c, _, _, n, a, _ in guard n > 14, let a = a else { return JSValueMakeUndefined(c) }; let v = (0..<15).map { Motor.dato(c, a[$0]) }, N = Int(JSValueToNumber(c, a[2], nil)), nn = N * N * 4; for i in [0, 1, 5, 6, 7, 8, 14] { guard let q = v[i], q.1 >= nn else { return JSValueMakeBoolean(c, false) } }
      func f(_ i: Int) -> UnsafeMutablePointer<Float> { UnsafeMutableRawPointer(mutating: v[i]!.0).assumingMemoryBound(to: Float.self) }; func u(_ i: Int) -> UnsafeMutablePointer<UInt8> { UnsafeMutableRawPointer(mutating: v[i]!.0).assumingMemoryBound(to: UInt8.self) }; func d(_ i: Int) -> Double { JSValueToNumber(c, a[i], nil) }
      cesped_lee(u(0), u(1), Int32(N * N), d(3), d(4), f(5), f(6), f(7)); memset(f(8), 0, nn); if let e = v[9] { cesped_senderos(e.0.assumingMemoryBound(to: Double.self), Int32(e.1 / 48), Int32(N), d(10), d(11), d(12), f(7), f(8), f(6)) }
      cesped_borra(f(6), Int32(N), Int32(d(13))); cesped_pinta(f(5), f(8), f(6), Int32(N), u(14)); return JSValueMakeBoolean(c, true) }
    directo("nMuestra") { c, _, _, _, _, _ in let m = Motor.actual!; m.refresca(m.pagina); CATransaction.flush(); return JSValueMakeUndefined(c) }
    directo("nBasura") { c, _, _, n, a, _ in
      guard let motor = Motor.actual else { return JSValueMakeUndefined(c) }
      let k = n > 0 ? JSValueToNumber(c, a![0], nil) : 0, m = memoriaMB()
      let toca = motor.recogidas.toca(m, umbral: k, libre: UInt64(os_proc_available_memory()))
      if m > k { Lienzo.aligera() }
      if toca {
        let t = CACurrentMediaTime()
        JSGarbageCollect(c)
        let fin = memoriaMB()
        if k > 0 { motor.recogidas.base = min(m, fin) }
        Bitacora.di(String(format: "recoge: tenía %.0f MB, %.0f ms, quedan %.0f MB", m, (CACurrentMediaTime() - t) * 1000, fin))
      }
      return JSValueMakeUndefined(c)
    }
    directo("nReloj") { c, _, _, _, _, _ in JSValueMakeNumber(c, CACurrentMediaTime() * 1000) }
  }
  func cuentas() -> String { let L = Lienzo.todos.values, m = Double(1 << 20); return String(format: "memoria: gráfica %.0f MB, %d mallas, %d copias, %d texturas de %.0f MB, %d lienzos de %.0f MB, %d nodos, %d dibujos", Double(dev.currentAllocatedSize) / m, mallas.count, copias.count, tex.count, tex.values.reduce(0.0) { $0 + Double($1.allocatedSize) } / m, L.count, L.reduce(0.0) { $0 + Double($1.w * $1.h * 4) } / m, pagina.nodos.count, Dibujos.guardadas.count) }
  // Subir después del pulso y antes del primer lector, incluso si aún
  // no hay escena visible. Un blit por tanda en vez de uno por imagen.
  func subeTexturas() {
    guard !cargas.pendientes.isEmpty else { return }
    let lote = cargas.toma()
    var niveles = [MTLTexture]()
    for (i, color) in lote {
      let ok = autoreleasepool { preparaTextura(i, srgb: color, niveles: &niveles) }
      if !ok { cargas.pide(i, color) }
    }
    guard !niveles.isEmpty else { return }
    guard let b = cola.makeCommandBuffer(), let e = b.makeBlitCommandEncoder() else {
      for (i, color) in lote where (tex[i]?.mipmapLevelCount ?? 0) > 1 { cargas.pide(i, color) }
      return
    }
    for t in niveles { e.generateMipmaps(for: t) }
    e.endEncoding()
    b.commit()
  }
  private func preparaTextura(_ id: Int, srgb: Bool, niveles: inout [MTLTexture]) -> Bool {
    if let d = fotos[id] { tex[id] = pintor.ktx(d, srgb); return tex[id] != nil }
    guard let l = Lienzo.de(id), let d = l.g.data else { return false }
    let f: MTLPixelFormat = srgb ? .rgba8Unorm_srgb : .rgba8Unorm
    if tex[id]?.width != l.w || tex[id]?.height != l.h || tex[id]?.pixelFormat != f {
      let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: f, width: l.w, height: l.h, mipmapped: true)
      q.usage = .shaderRead
      guard let nueva = dev.makeTexture(descriptor: q) else {
        Bitacora.di("Sin reserva de textura de \(l.w) × \(l.h)")
        return false
      }
      tex[id] = nueva
    }
    guard let t = tex[id] else { return false }
    let fila = l.g.bytesPerRow
    func sube(_ y: Int, _ alto: Int, _ datos: UnsafeRawPointer) {
      t.replace(region: MTLRegionMake2D(0, y, l.w, alto), mipmapLevel: 0, withBytes: datos, bytesPerRow: fila)
    }
    if srgb { franjas.entrega(d, l.w, l.h, fila, sube) } else { sube(0, l.h, d) }
    if t.mipmapLevelCount > 1 { niveles.append(t) }
    if Lienzo.archivos[id] != nil { Lienzo.todos[id] = nil }
    return true
  }
  func puentes() {
    let di: @convention(block) (String) -> Void = { Bitacora.di("juego: \($0.prefix(1200))") }; pon("nDi", di); let ri: @convention(block) (Bool) -> String = { Ritmo.uno.linea($0) }; pon("nRitmo", ri); let rt: @convention(block) (Double) -> Void = { s in Ritmo.uno.tabla(s).forEach { Bitacora.di($0) } }; pon("nTabla", rt); puenteAbajo()
    let li: @convention(block) (Int, Int, Int) -> Void = { Lienzo.todos[$0] = Lienzo($1, $2) }; pon("nLienzo", li)
    let su: @convention(block) ([Int]) -> Void = { [unowned self] L in for q in stride(from: 0, to: L.count - 1, by: 2) { let i = L[q + 1]; switch L[q] { case 0: mallas[i] = nil; for w in 0..<4 { turnos[-(i * 4 + w) - 1] = nil }; pieles[i] = nil; if let k = atrDe.removeValue(forKey: i) { for x in k { atr[x] = nil; series[x] = nil } }; case 1: copias[i] = nil; turnos[i] = nil; tintas[i] = nil; case 2: cargas.retira(i); tex[i] = nil; case 4: inversas[i] = nil; default: cargas.retira(i); tex[i] = nil; fotos[i] = nil; Lienzo.todos[i] = nil; Lienzo.archivos[i] = nil } } }; pon("nSuelta", su)
    let iv: @convention(block) (Int, JSValue) -> Void = { [unowned self] i, v in if let (q, n) = bytes(v) { let m = q.assumingMemoryBound(to: simd_float4x4.self); inversas[i] = Array(UnsafeBufferPointer(start: m, count: n / 64)) } }; pon("nInversas", iv)
    let pi: @convention(block) (Int, JSValue, Int, JSValue) -> Void = { i, o, n, x in guard let l = Lienzo.de(i), let (p, b) = Motor.dato(o.context.jsGlobalContextRef, o.jsValueRef), b >= n * 8 else { return }; l.pinta(p.assumingMemoryBound(to: Double.self), n, x.isUndefined ? [] : x.toArray() ?? []) }; pon("nPinta", pi); let tx: @convention(block) (Int, String) -> Void = { k, s in if k < 0 { Lienzo.textos = []; Lienzo.tintas = [:] } else { Lienzo.textos.append(s) } }; pon("nTexto", tx)
    let mi: @convention(block) (String, String) -> Double = { Lienzo.mide($0, $1) }; pon("nMide", mi)
    let le: @convention(block) (Int, Int, Int, Int, Int) -> [Int] = { i, x, y, w, h in guard let l = Lienzo.de(i), let d = l.g.data, w > 0, h > 0 else { return [] }; let p = d.assumingMemoryBound(to: UInt8.self); var o = [Int](repeating: 0, count: w * h * 4); for r in 0..<h where r + y >= 0 && r + y < l.h { for c in 0..<w where c + x >= 0 && c + x < l.w { let s = ((r + y) * l.w + c + x) * 4, t = (r * w + c) * 4, a = Int(p[s + 3]); for k in 0..<3 { o[t + k] = a > 0 ? min(255, Int(p[s + k]) * 255 / a) : 0 }; o[t + 3] = a } }; return o }; pon("nLee", le)
    let po: @convention(block) (Int, JSValue, Int, Int, Int, Int) -> Void = { [unowned self] i, v, x, y, w, h in guard let l = Lienzo.de(i), let d = l.g.data, let (s, n) = bytes(v), n >= w * h * 4 else { return }; l.modificando(); let a = s.assumingMemoryBound(to: UInt8.self), p = d.assumingMemoryBound(to: UInt8.self); for r in 0..<h where r + y >= 0 && r + y < l.h { for c in 0..<w where c + x >= 0 && c + x < l.w { let q = (r * w + c) * 4, t = ((r + y) * l.w + c + x) * 4, al = Int(a[q + 3]); for k in 0..<3 { p[t + k] = UInt8(Int(a[q + k]) * al / 255) }; p[t + 3] = UInt8(al) } } }; pon("nPon", po)
    directos()
    #if targetEnvironment(simulator)
    let vistas: @convention(block) () -> Int = { [unowned self] in self.pintor.presentadas }
    pon("nPresentadas", vistas)
    #endif
    let ensayo: @convention(block) (Int) -> Bool = { [unowned self] k in
      if k >= 0 { return self.ensayaTablero(k) }
      guard let b = self.ensayoMetal else { return false }
      if b.status == .completed || b.status == .error {
        if b.status == .error { Bitacora.di("ensayo de tablero incompleto") }
        self.ensayoMetal = nil
        return false
      }
      return true
    }
    pon("nEnsayoMetal", ensayo)
    let disponible: @convention(block) () -> Bool = { [unowned self] in self.pintor.turnos.haySitio() }
    pon("nDisponible", disponible)
    let pr: @convention(block) (Int, String, Int, Int) -> Bool = { [unowned self] id, s, nt, na in let h = Sombras.firma(s); firmas[id] = h; if let v = lib.makeFunction(name: "s\(h)::v_"), let f = lib.makeFunction(name: "s\(h)::f_") { progs[id] = Prog(v: v, f: f, nt: nt, na: na); return true }; Sombras.guarda(h, s); do { let l = try dev.makeLibrary(source: s, options: nil); progs[id] = Prog(v: l.makeFunction(name: "v_")!, f: l.makeFunction(name: "f_")!, nt: nt, na: na); return true } catch { Bitacora.di("sombreador \(id): \("\(error)".prefix(600))"); return false } }; pon("nProg", pr)
    let pe: @convention(block) (Int, Int, JSValue, JSValue, JSValue) -> Void = { [unowned self] id, n, si, sw, mo in let N = Int(mo.objectForKeyedSubscript("length")?.toInt32() ?? 0); var mk = [UInt32](repeating: 0, count: n), mp: [Float] = []; let ms = (0..<N).compactMap { bytes(mo.atIndex($0))?.0.assumingMemoryBound(to: Float.self) }
      if ms.count == N, N > 0 { for v in 0..<n { var hay = false; for m in ms where abs(m[v * 3]) + abs(m[v * 3 + 1]) + abs(m[v * 3 + 2]) > 1e-7 { hay = true; break }; if hay { mk[v] = UInt32(mp.count / (3 * N) + 1); for m in ms { mp.append(m[v * 3]); mp.append(m[v * 3 + 1]); mp.append(m[v * 3 + 2]) } } } }; if mp.isEmpty { mp = [0, 0, 0, 0] }
      guard n > 0, let a = buf(si, n * 16, 0), let b = buf(sw, n * 16, 0),
            let c = dev.makeBuffer(bytes: mp, length: mp.count * 4),
            let d = dev.makeBuffer(bytes: mk, length: n * 4) else { pieles[id] = nil; return }
      pieles[id] = [a, b, c, d] }; pon("nPiel", pe)
    puentesPagina(); puentesSistema(); audio = Audio(js, Bundle.main.bundleURL.appendingPathComponent("juego"))
    func ruta(_ u: String) -> URL? { let q = u.split(separator: "?").first.flatMap { $0.split(separator: "/").last }.map(String.init) ?? "", b = Bundle.main.bundleURL.appendingPathComponent("juego"); if q.isEmpty { return nil }; for d in ["modelos/", ""] { let f = b.appendingPathComponent(d + q); if FileManager.default.fileExists(atPath: f.path) { return f } }; return nil }
    let ar: @convention(block) (String) -> JSValue? = { [unowned self] u in guard let f = ruta(u), let d = try? Data(contentsOf: f) else { Bitacora.di("sin archivo \(u)"); return nil }; let p = UnsafeMutableRawPointer.allocate(byteCount: d.count, alignment: 16); d.copyBytes(to: p.assumingMemoryBound(to: UInt8.self), count: d.count); let o = JSObjectMakeArrayBufferWithBytesNoCopy(js.jsGlobalContextRef, p, d.count, { p, _ in p?.deallocate() }, nil, nil); return JSValue(jsValueRef: o, in: js) }; pon("nArchivo", ar)
    // Horno: lee horno/<nombre> si existe; al preparar los datos en la Mac, guarda en Caches/horno.
    let casa = Bundle.main.bundleURL.appendingPathComponent("juego/horno")
    let ho: @convention(block) (String) -> JSValue? = { [unowned self] u in guard let d = try? Data(contentsOf: casa.appendingPathComponent(u)) else { return nil }; let p = UnsafeMutableRawPointer.allocate(byteCount: d.count, alignment: 16); d.copyBytes(to: p.assumingMemoryBound(to: UInt8.self), count: d.count); return JSValue(jsValueRef: JSObjectMakeArrayBufferWithBytesNoCopy(js.jsGlobalContextRef, p, d.count, { p, _ in p?.deallocate() }, nil, nil), in: js) }; pon("nHorno", ho)
    #if targetEnvironment(simulator)
    let sal = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("horno"); try? FileManager.default.createDirectory(at: sal, withIntermediateDirectories: true)
    let hn: @convention(block) (String, JSValue) -> Void = { [unowned self] u, v in if let (s, n) = bytes(v) { try? Data(bytes: s, count: n).write(to: sal.appendingPathComponent(u)) } }; pon("nHornea", hn)
    #endif
    let im: @convention(block) (Int, String) -> [Int] = { [unowned self] id, u in if u.hasPrefix("lienzo:"), let l = Lienzo.de(Int(u.dropFirst(7)) ?? 0) { Lienzo.todos[id] = l; return [l.w, l.h] }; if !u.hasSuffix(".ktx"), let f = Dibujos.ruta(u), ruta(u.replacingOccurrences(of: ".webp", with: ".ktx")) == nil { Lienzo.archivos[id] = f; return Dibujos.talla(f) }; guard let f = ruta(u.replacingOccurrences(of: ".webp", with: ".ktx")), let d = try? Data(contentsOf: f, options: .mappedIfSafe) else { Bitacora.di("sin imagen \(u)"); return [] }; fotos[id] = d; return d.withUnsafeBytes { [Int($0.loadUnaligned(fromByteOffset: 36, as: UInt32.self)), Int($0.loadUnaligned(fromByteOffset: 40, as: UInt32.self))] } }; pon("nImg", im)
  }
  lazy var blanco: MTLTexture = { let d = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm, width: 1, height: 1, mipmapped: false); d.usage = .shaderRead; let t = dev.makeTexture(descriptor: d)!; t.replace(region: MTLRegionMake2D(0, 0, 1, 1), mipmapLevel: 0, withBytes: [255, 255, 255, 255] as [UInt8], bytesPerRow: 4); return t }()
  static func mezcla(_ a: MTLRenderPipelineColorAttachmentDescriptor, _ m: Int) { if m > 0 { a.isBlendingEnabled = true; a.sourceRGBBlendFactor = .sourceAlpha; a.destinationRGBBlendFactor = m == 2 ? .one : .oneMinusSourceAlpha; a.sourceAlphaBlendFactor = m == 2 ? .zero : .one; a.destinationAlphaBlendFactor = m == 2 ? .one : .oneMinusSourceAlpha } }
  static func receta(_ v: MTLFunction?, _ f: MTLFunction?, _ m: Int, _ muestras: Int) -> MTLRenderPipelineDescriptor { let p = MTLRenderPipelineDescriptor(); p.rasterSampleCount = muestras; p.depthAttachmentPixelFormat = .depth32Float; p.vertexFunction = v; p.fragmentFunction = f; p.colorAttachments[0].pixelFormat = Acabado.color; mezcla(p.colorAttachments[0], m); return p }
  func tuboProg(_ id: Int, _ mezcla: Int) -> MTLRenderPipelineState? { let k = id * 4 + mezcla; if let t = tProg[k] { return t }; guard let g = progs[id] else { return nil }; let h = firmas[id] ?? ""; Sombras.usa(h, mezcla); if let t = Sombras.listo(h, mezcla) { tProg[k] = t; return t }
    do { let a0 = CACurrentMediaTime(), t = try dev.makeRenderPipelineState(descriptor: Motor.receta(g.v, g.f, mezcla, pintor.muestras)); tubosMs += CACurrentMediaTime() - a0; tubosN += 1; tProg[k] = t; Sombras.deja("\(h)-\(mezcla)", t); return t } catch { Bitacora.di("tubo traducido \(error)"); progs[id] = nil; return nil } }
  static func consts(_ t: Int, _ x: Bool, _ c: Bool, _ b: Bool, _ i: Bool) -> MTLFunctionConstantValues { let z = MTLFunctionConstantValues(); var t = Int32(t), x = x, c = c, b = b, i = i; z.setConstantValue(&t, type: .int, index: 10); z.setConstantValue(&x, type: .bool, index: 11); z.setConstantValue(&c, type: .bool, index: 12); z.setConstantValue(&b, type: .bool, index: 13); z.setConstantValue(&i, type: .bool, index: 14); return z }
  /// El sombreador base con sus llaves puestas: k guarda todas las opciones.
  static func propio(_ lib: MTLLibrary, _ k: Int, _ muestras: Int) -> MTLRenderPipelineDescriptor { let t = k & 3, z = consts(t, k & 4 != 0, k & 8 != 0, k & 16 != 0, k & 32 != 0); var vv = k & 512 != 0; z.setConstantValue(&vv, type: .bool, index: 15); return receta(try! lib.makeFunction(name: t == 1 ? "vCartel" : "vEscena", constantValues: z), try! lib.makeFunction(name: "fEscena", constantValues: z), k >> 6 & 7, muestras) }
  func tubo(_ t: Int, _ x: Bool, _ c: Bool, _ b: Bool, _ i: Bool, _ mezcla: Int, _ v: Bool = false) -> MTLRenderPipelineState { let k = t | (x ? 4 : 0) | (c ? 8 : 0) | (b ? 16 : 0) | (i ? 32 : 0) | mezcla << 6 | (v ? 512 : 0); if let q = tubos[k] { return q }; Sombras.usa("k", k); if let q = Sombras.listo("k", k) { tubos[k] = q; return q }
    let a0 = CACurrentMediaTime(), q = try! dev.makeRenderPipelineState(descriptor: Motor.propio(lib, k, pintor.muestras)); tubosMs += CACurrentMediaTime() - a0; tubosN += 1; tubos[k] = q; Sombras.deja("k-\(k)", q); return q }
  func precalienta() { let l = lib, m = pintor.muestras; Sombras.precalienta(lib, dev, propio: { Motor.propio(l, $0, m) }, ajeno: { Motor.receta($0, $1, $2, m) }) }
  var tubosMs = 0.0, tubosN = 0, firmas: [Int: String] = [:]
  func trozo(_ i: Int) -> Trozo { let L = lista + i * 40; func v(_ k: Int) -> SIMD4<Float> { SIMD4(L[k], L[k + 1], L[k + 2], L[k + 3]) }; let t = L[3]; return Trozo(m: simd_float4x4(v(8), v(12), v(16), v(20)), c: v(24), e: SIMD4(L[28], L[29], L[30], 0), uv: v(32), k: t == 1 ? SIMD4(L[6], L[31], L[38], 0) : SIMD4(L[6], L[31], L[38], 0), f: UInt32(L[5])) }
  func adelanta(_ dt: Double) { _ = fCuadro.call(withArguments: [dt]) }
  /// Una escena vista por una cámara en un lienzo: sus datos ocupan 80 números (luces, trozo de la lista, lienzo y recorte).
  struct Toma { let k: Int, z: UnsafeMutablePointer<Float>, ini: Int, n: Int, nodo: Int, vp: SIMD4<Float> }
  func toma(_ k: Int) -> Toma { let z = tomas + k * 80; return Toma(k: k, z: z, ini: Int(z[64]), n: Int(z[65]), nodo: Int(z[66]), vp: SIMD4(z[67], z[68], z[69], z[70])) }
  /// Corre un cuadro del juego y pone la página al día; devuelve las tomas por dibujar.
  func atiende() { if let m = mandos?.lee() { fMandos.call(withArguments: [m]) }; audio.fines() }
  func avanza(_ dt: Double) -> [Toma] { let a = CACurrentMediaTime(); atiende(); hulHechos = 0; let a1 = CACurrentMediaTime(), n = Int(fCuadro.call(withArguments: [dt])?.toInt32() ?? 0), a2 = CACurrentMediaTime(); huesos(); let a3 = CACurrentMediaTime(), g = pagina, e0 = (g.tEst, g.tCaj, g.tPin); refresca(g); let a4 = CACurrentMediaTime(), e1 = (g.tEst, g.tCaj, g.tPin); let T = (0..<n).map(toma).filter { $0.n > 0 || $0.z[59] > 0 }; let d = CACurrentMediaTime() - a; ultimo = d; do { let R = Ritmo.uno, m = med!; R.pant = Int(m[3]); let en = max(0, (a4 - a3) - max(0, e1.0 - e0.0) - max(0, e1.1 - e0.1) - max(0, e1.2 - e0.2)); R.ya = [0, d, Double(m[0]) / 1000, Double(m[1]) / 1000, Double(m[2]) / 1000, max(0, (a2 - a1) - Double(m[0] + m[1] + m[2]) / 1000), a3 - a2, en, max(0, e1.0 - e0.0), max(0, e1.1 - e0.1), max(0, e1.2 - e0.2), 0, 0] }; if d > 0.05 { Bitacora.di(String(format: "tirón %.0f ms: mandos %.0f, juego %.0f, huesos %.0f, página %.0f (estilo %.0f, cajas %.0f, pintura %.0f), tomas %.0f", d * 1000, (a1 - a) * 1000, (a2 - a1) * 1000, (a3 - a2) * 1000, (a4 - a3) * 1000, max(0, e1.0 - e0.0) * 1000, max(0, e1.1 - e0.1) * 1000, max(0, e1.2 - e0.2) * 1000, (CACurrentMediaTime() - a4) * 1000)); if let g = js.objectForKeyedSubscript("diGasto"), !g.isUndefined { Bitacora.di("gasto tubos \(tubosN) \(Int(tubosMs * 1000)) ms · \(g.call(withArguments: [])?.toString() ?? "")") }; tubosMs = 0; tubosN = 0 }; tJS += d; nJS += 1; peorJS = max(peorJS, d); if nJS >= 300 { Bitacora.di(String(format: "juego por cuadro %.1f ms, peor %.1f; %d dibujos en %d tomas", tJS / Double(nJS) * 1000, peorJS * 1000, T.reduce(0) { $0 + $1.n }, T.count)); tJS = 0; nJS = 0; peorJS = 0 }; return T }
  /// Huesos: el juego deja la posición de cada uno; aquí se multiplican por la postura de reposo.
  func huesos() { let n = Int(hul[0]); if n < hulHechos { hulHechos = 0 }; if n == hulHechos { return }; let H = UnsafeMutableRawPointer(hue!).assumingMemoryBound(to: simd_float4x4.self); for k in (hulHechos + 1)...n { let l = Int(hul[k * 4]), c = Int(hul[k * 4 + 1]); guard let I = inversas[Int(hul[k * 4 + 2])], I.count >= c, l + c <= 4096 else { continue }; for i in 0..<c { H[l + i] = H[l + i] * I[i] } }; hulHechos = n }
  /// Memoria del cuadro para uniformes y huesos.
  func memoria(_ T: [Toma]) -> (MTLBuffer, MTLBuffer) { if uBuf.isEmpty { uBuf = (0..<3).map { _ in dev.makeBuffer(length: 4 * 4 * 65536)! }; hBuf = (0..<3).map { _ in dev.makeBuffer(length: 64 * 4096)! } }; vez = (vez + 1) % 3; let nu = T.map { Int($0.z[63]) }.max() ?? 0, nh = T.map { Int($0.z[60]) }.max() ?? 0; memcpy(uBuf[vez].contents(), uni, 16 * min(65536, nu + 1)); memcpy(hBuf[vez].contents(), hue, 64 * min(4096, nh)); return (uBuf[vez], hBuf[vez]) }
  // La primera ejecución de los programas puede tardar mucho más que la
  // compilación. Dibujar sin presentar, mientras el tren sigue animándose.
  // El motor consulta el estado en el próximo paso, sin bloquear la pantalla.
  private var ensayoMetal: MTLCommandBuffer?
  private func ensayaTablero(_ k: Int) -> Bool {
    guard k < 32 else { return false }
    subeTexturas()
    let t = toma(k)
    guard t.n > 0, let b = cola.makeCommandBuffer() else { return false }
    hulHechos = 0
    huesos()
    let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .bgra8Unorm, width: 320,
                                                   height: 180, mipmapped: false)
    q.usage = .renderTarget
    q.storageMode = .private
    guard let salida = dev.makeTexture(descriptor: q),
          let u = dev.makeBuffer(bytes: uni, length: 16 * min(65536, Int(t.z[63]) + 1)),
          let h = dev.makeBuffer(bytes: hue, length: 64 * max(1, min(4096, Int(t.z[60]))))
    else { return false }
    let A = Acabado(pintor.aca)
    A.talla(320, 180, pintor.muestras)
    somDe = -1
    dibuja(b, A, [t], salida, u, h)
    somDe = -1
    ensayoMetal = b
    envio &+= 1
    b.commit()
    return true
  }
  /// Retrato fuera de pantalla: el juego lo copia enseguida a un lienzo 2D.
  func foto(_ k: Int, _ id: Int, _ W: Int, _ H: Int) { subeTexturas(); huesos(); let w = min(1024, max(8, W)), h = min(1024, max(8, H)), t = toma(k); guard t.n > 0, let b = cola.makeCommandBuffer(), let ub = dev.makeBuffer(bytes: uni, length: 16 * min(65536, Int(t.z[63]) + 1)), let hb = dev.makeBuffer(bytes: hue, length: 64 * max(1, min(4096, Int(t.z[60])))) else { return }; if fotoAca == nil { fotoAca = Acabado(pintor.aca) }; let A = fotoAca!
    if fotoTex == nil || fotoTex!.width != w || fotoTex!.height != h { let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .bgra8Unorm, width: w, height: h, mipmapped: false); q.usage = [.renderTarget, .shaderRead]; q.storageMode = .shared; fotoTex = dev.makeTexture(descriptor: q) }; let x = fotoTex!; A.talla(w, h, pintor.muestras); dibuja(b, A, [t], x, ub, hb); b.commit(); b.waitUntilCompleted(); let l = Lienzo(w, h); var px = [UInt8](repeating: 0, count: w * h * 4); x.getBytes(&px, bytesPerRow: w * 4, from: MTLRegionMake2D(0, 0, w, h), mipmapLevel: 0)
    px.withUnsafeMutableBytes { m in if let c = CGContext(data: m.baseAddress, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: Tinta.esp, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue), let im = c.makeImage() { l.g.saveGState(); l.g.concatenate(l.g.ctm.inverted()); l.g.draw(im, in: CGRect(x: 0, y: 0, width: l.g.width, height: l.g.height)); l.g.restoreGState() } }; Lienzo.todos[id] = l }
  func dibuja(_ b: MTLCommandBuffer, _ A: Acabado, _ T: [Toma], _ destino: MTLTexture, _ ub: MTLBuffer, _ hb: MTLBuffer) { let mide = Ajustes.ya.medir == true && A !== fotoAca, bs = mide ? Medidor.uno.lote(cola, "sombras") : nil, be = mide ? Medidor.uno.lote(cola, "escena") : nil; let listas = T.enumerated().map { prepara(bs ?? b, $1, $0, A.luz, hb, T.count == 1) }; bs?.commit(); let r = A.escena(), z = T[0].z; r.depthAttachment.storeAction = .dontCare; A.noche = z[62]; A.arcade = z[61] > 0; var R: Aire?
    if z[71] > 0, let v = airV { func q(_ k: Int) -> SIMD4<Float> { SIMD4(v[k], v[k + 1], v[k + 2], v[k + 3]) }; let f = 1 / tan(max(z[16], 1) * .pi / 360), w = z[52] > 0.01 ? z[52] : Float(A.w) / Float(max(1, A.h)); var fo = q(4); if !pintor.calidad.fondo { fo.x = 0 }; R = Aire(g: q(0), foco: fo, b: q(8), bruma: q(12), claro: q(16), sol: q(20), rango: q(24), uso: SIMD4(v[26], v[27], v[28], 0), cam: simd_float4x4(SIMD4(z[0], z[1], z[2], z[3]), SIMD4(z[4], z[5], z[6], z[7]), SIMD4(z[8], z[9], z[10], z[11]), SIMD4(z[12], z[13], z[14], z[15])), pr: SIMD4(w / f, 1 / f, z[53], z[54]), loto: q(32)); A.prepara(); r.depthAttachment.resolveTexture = A.hondo; r.depthAttachment.storeAction = .multisampleResolve }
    r.colorAttachments[0].clearColor = z[59] > 0 || z[17] > 0 ? MTLClearColor(red: Double(z[56]), green: Double(z[57]), blue: Double(z[58]), alpha: 1) : MTLClearColor(red: 0, green: 0, blue: 0, alpha: 0); let e = (be ?? b).makeRenderCommandEncoder(descriptor: r)!; e.setFrontFacing(.counterClockwise); let W = Double(A.w), H = Double(A.h)
    if Ajustes.ya.escena != false { for (t, l) in zip(T, listas) { let v = t.vp, x = Double(v.x) * W, y = Double(1 - v.y - v.w) * H, w = Double(v.z) * W, h = Double(v.w) * H; e.setViewport(MTLViewport(originX: x, originY: y, width: w, height: h, znear: 0, zfar: 1)); let x0 = max(0, Int(x.rounded())), y0 = max(0, Int(y.rounded())), x1 = min(A.w, Int((x + w).rounded())), y1 = min(A.h, Int((y + h).rounded())); if x1 <= x0 || y1 <= y0 { continue }; e.setScissorRect(MTLScissorRect(x: x0, y: y0, width: x1 - x0, height: y1 - y0)); pasa(e, t, l, ub, hb) } }; e.endEncoding(); be?.commit(); A.remata(b, destino, R, R.flatMap { tex[Int($0.g.w)] }) }
  struct Lista { var C: Cuadro, E: Esc, foco: Foco, op: [(Int, Int, Int)], tr: [(Float, Float, Int)], som: MTLTexture }
  func malla(_ e: MTLRenderCommandEncoder, _ i: Int, _ som: Bool) { let L = lista + i * 40; guard let g = mallas[Int(L[0])] else { return }; let c = Int(L[7]); if c > 0 && copias[c] == nil { return }; var T = trozo(i); e.setVertexBytes(&T, length: MemoryLayout<Trozo>.stride, index: 2); if !som { e.setFragmentBytes(&T, length: MemoryLayout<Trozo>.stride, index: 2); e.setVertexBuffer(g.n.metal, offset: g.n.inicio, index: 3); e.setVertexBuffer(g.u.metal, offset: g.u.inicio, index: 4); e.setVertexBuffer(g.c.metal, offset: g.c.inicio, index: 5) }; e.setVertexBuffer(g.p.metal, offset: g.p.inicio, index: 0); if c > 0, let q = copias[c] { e.setVertexBuffer(q.0.metal, offset: q.0.inicio, index: 6); e.setVertexBuffer(q.1.metal, offset: q.1.inicio, index: 7) }
      let ti: MTLPrimitiveType = L[3] == 2 ? .point : L[3] == 4 ? .lineStrip : L[3] == 5 ? .line : .triangle, k = Int(L[37]); if L[3] != 2, let ib = g.i { let q = min(Int(L[2]), ib.length / 4 - Int(L[1])); if q > 0 { e.drawIndexedPrimitives(type: ti, indexCount: q, indexType: .uint32, indexBuffer: ib.metal, indexBufferOffset: ib.inicio + Int(L[1]) * 4, instanceCount: k) } } else { e.drawPrimitives(type: ti, vertexStart: Int(L[1]), vertexCount: Int(L[2]), instanceCount: k) } }

  var somDe = -1, somVez = 0, somM = simd_float4x4(1), ultimo = 0.0
  /// Cámara, luces, orden de dibujo y sombras de una toma.
  func prepara(_ b: MTLCommandBuffer, _ t: Toma, _ k: Int, _ destino: MTLTexture, _ hb: MTLBuffer, _ sola: Bool) -> Lista {
    let tam = CGSize(width: destino.width, height: max(1, destino.height)); var C = Cuadro(); let z = t.z; func v(_ k: Int) -> SIMD4<Float> { SIMD4(z[k], z[k + 1], z[k + 2], z[k + 3]) }; let cam = simd_float4x4(v(0), v(4), v(8), v(12)), w = z[52] > 0.01 ? z[52] : Float(destino.width) / Float(max(1, destino.height)), f = 1 / tan(max(z[16], 1) * .pi / 360), ne: Float = 0.1, fa: Float = 400
    let P = simd_float4x4(SIMD4(f / w, 0, 0, 0), SIMD4(0, f, 0, 0), SIMD4(z[53], z[54], fa / (ne - fa), -1), SIMD4(0, 0, ne * fa / (ne - fa), 0)); C.vp = P * cam.inverse; C.ojo = cam.columns.3; C.lado = cam.columns.0; C.ladoC = cam.columns.1; C.cielo = v(24); C.suelo = v(28); C.sol = v(32); C.solC = v(36); C.niebla = SIMD4(z[18], z[19], z[20], z[22] > 0 ? 1 : 0); var PG = P; PG.columns.2.z = (fa + ne) / (ne - fa); PG.columns.3.z = 2 * fa * ne / (ne - fa); let E = Esc(vp: C.vp, v: cam.inverse, p: PG, ojo: SIMD4(C.ojo.x, C.ojo.y, C.ojo.z, z[27]), niebla: C.niebla, aj: SIMD4(z[22] > 0 ? z[21] : 1e8, z[22] > 0 ? max(z[22], 1) : 1e9, Float(tam.width), Float(tam.height))); C.aj = SIMD4(Float(tam.height) / 2, 1.05, z[21], max(z[22], 1)); let foco = Foco(p: v(44), c: SIMD4(z[48], z[49], z[50], z[47] > 0 ? 1 : 0))
    let s3 = SIMD3(C.sol.x, C.sol.y, C.sol.z), adel = SIMD3(-cam.columns.2.x, -cam.columns.2.y, -cam.columns.2.z), ojo = SIMD3(C.ojo.x, C.ojo.y, C.ojo.z); let dist: Float = adel.y < -0.05 ? min(30, -ojo.y / adel.y) : 10; let cen = ojo + adel * dist, R = max(9, min(26, dist * 1.3)); if length(s3) > 0.1 { C.sombra = simd_float4x4(SIMD4(1 / R, 0, 0, 0), SIMD4(0, 1 / R, 0, 0), SIMD4(0, 0, -1 / 90, 0), SIMD4(0, 0, 0, 1)) * mirar(cen + s3 * 45, cen) }
    var op: [(Int, Int, Int)] = [], tr: [(Float, Float, Int)] = []; for i in t.ini..<(t.ini + t.n) { let L = lista + i * 40; if L[3] == 3 || L[37] == 0 { continue }; let f = Int(L[5]); if f & 1 == 1 || L[3] != 0 { let q = SIMD4(L[20], L[21], L[22], 1); tr.append((L[36], -dot(SIMD3(q.x, q.y, q.z) - ojo, adel), i)) } else { op.append((Int(L[36] * 100), (f & 32767) << 16 | Int(L[4]) & 0xffff, i)) } }; op.sort { ($0.0, $0.1) < ($1.0, $1.1) }; tr.sort { ($0.0, $0.1) < ($1.0, $1.1) }
    let som = pintor.sombra(k); if k == 0 { let c = pintor.calidad.sombras; if c > 1, sola, somDe == t.nodo, somVez % c != 0 { somVez += 1; C.sombra = somM; return Lista(C: C, E: E, foco: foco, op: op, tr: tr, som: som) }; somVez = 1; somDe = t.nodo; somM = C.sombra }; let sr = MTLRenderPassDescriptor(); sr.depthAttachment.texture = som; sr.depthAttachment.loadAction = .clear; sr.depthAttachment.storeAction = .store; sr.depthAttachment.clearDepth = 1; let se = b.makeRenderCommandEncoder(descriptor: sr)!; se.setFrontFacing(.counterClockwise); se.setDepthStencilState(pintor.prof); se.setDepthBias(2, slopeScale: 2, clamp: 0.01); se.setCullMode(.none); se.setVertexBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1)
    var va = -1; for (_, _, i) in op where Ajustes.ya.sombras != false && Int(lista[i * 40 + 5]) & 128 != 0 { let L = lista + i * 40, pz = L[38] == -9 && L[25] > 0 ? pieles[Int(L[0])] : nil, c = pz != nil ? 2 : L[7] > 0 ? 1 : 0; if c != va { se.setRenderPipelineState(somb[c]); va = c }; if let p = pz { se.setVertexBuffer(hb, offset: Int(L[24]) * 64, index: 20); se.setVertexBuffer(p[0], offset: 0, index: 23); se.setVertexBuffer(p[1], offset: 0, index: 24); var nb = UInt32(L[25]); se.setVertexBytes(&nb, length: 4, index: 25) }; malla(se, i, true) }; se.endEncoding(); return Lista(C: C, E: E, foco: foco, op: op, tr: tr, som: som) }
  func pasa(_ e: MTLRenderCommandEncoder, _ t: Toma, _ l: Lista, _ ub: MTLBuffer, _ hb: MTLBuffer) { var C = l.C, E = l.E, foco = l.foco; e.setVertexBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); e.setFragmentBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); e.setFragmentTexture(l.som, index: 1); e.setFragmentBytes(&foco, length: MemoryLayout<Foco>.stride, index: 3)
    if let q = tex[Int(t.z[17])] { e.setDepthStencilState(pintor.profNada); e.setCullMode(.none); e.setRenderPipelineState(tFondo); e.setFragmentTexture(q, index: 0); e.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 3) }
    func pinta(_ i: Int) { let L = lista + i * 40, f = Int(L[5]), t = L[3] >= 4 ? 0 : Int(L[3])
      if L[3] == 0, L[7] == 0, L[38] != -9, f & 32768 == 0,
         let caja = mallas[Int(L[0])]?.caja {
        let visible = withUnsafeBytes(of: C.vp) { bytes in
          geo_visible(caja, L + 8, bytes.bindMemory(to: Float.self).baseAddress)
        }
        if visible == 0 { return }
      }
      if L[38] == -9 { guard progs[Int(L[6])] != nil else { return }; let id = Int(L[6]), g = progs[id]!, u = Int(L[39]); guard let p = tuboProg(id, f & 2 != 0 ? 2 : f & 1), let q = mallas[Int(L[0])] else { return }; e.setRenderPipelineState(p); e.setVertexBytes(&E, length: MemoryLayout<Esc>.stride, index: 1); e.setFragmentBytes(&E, length: MemoryLayout<Esc>.stride, index: 1); e.setVertexBuffer(ub, offset: u * 16, index: 8); e.setFragmentBuffer(ub, offset: u * 16, index: 8); for k in 0..<g.nt { let x = tex[Int(tus[u + k])], s = sam[Int(tus[u + k + 65536]) & 3]; e.setFragmentTexture(x, index: k); e.setFragmentSamplerState(s, index: k); e.setVertexTexture(x, index: k); e.setVertexSamplerState(s, index: k) }; e.setFragmentBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 7); e.setFragmentTexture(l.som, index: 15); if L[25] > 0, let p = pieles[Int(L[0])] { e.setVertexBuffer(hb, offset: Int(L[24]) * 64, index: 20); e.setVertexBuffer(p[2], offset: 0, index: 21); e.setVertexBuffer(p[3], offset: 0, index: 22); e.setVertexBuffer(p[0], offset: 0, index: 23); e.setVertexBuffer(p[1], offset: 0, index: 24) }; for k in 0..<g.na {
          if let a = atr["\(Int(L[0]))-\(id)-\(k)"] {
            e.setVertexBuffer(a.metal, offset: a.inicio, index: 9 + k)
          } else {
            guard let cero = rellenos.dame(dev, q.p.length / 12 * 16, blanco: false) else { return }
            e.setVertexBuffer(cero, offset: 0, index: 9 + k)
          }
        }
        e.setVertexBuffer(q.n.metal, offset: q.n.inicio, index: 3); e.setVertexBuffer(q.u.metal, offset: q.u.inicio, index: 4); e.setVertexBuffer(q.c.metal, offset: q.c.inicio, index: 5); e.setDepthStencilState(f & 64 != 0 ? pintor.profNada : f & 32 != 0 ? pintor.profNo : pintor.prof); e.setFrontFacing(.counterClockwise); e.setCullMode(f & 4 != 0 ? .none : f & 8 != 0 ? .front : .back); malla(e, i, false); e.setVertexBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); e.setFragmentBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); e.setFragmentTexture(l.som, index: 1); return }
      let x = tex[Int(L[4])]; e.setRenderPipelineState(tubo(t, x != nil, f & 2048 != 0, f & 16 != 0, L[7] > 0, f & 2 != 0 ? 2 : f & 1, L[38] == -8)); if L[38] == -8 { let u = Int(L[39]); for k in 0..<2 { e.setFragmentTexture(tex[Int(tus[u + k])] ?? blanco, index: 2 + k) } }; if let x = x { e.setFragmentTexture(x, index: 0); e.setFragmentSamplerState(sam[(f >> 13) & 3], index: 0) }; e.setDepthStencilState(f & 64 != 0 ? pintor.profNada : f & 32 != 0 ? pintor.profNo : pintor.prof); let det = simd_determinant(simd_float3x3(SIMD3(L[8], L[9], L[10]), SIMD3(L[12], L[13], L[14]), SIMD3(L[16], L[17], L[18]))); e.setFrontFacing(det < 0 ? .clockwise : .counterClockwise); e.setCullMode(f & 4 != 0 || t != 0 ? .none : f & 8 != 0 ? .front : .back); if t == 1 { var T = trozo(i); e.setVertexBytes(&T, length: MemoryLayout<Trozo>.stride, index: 2); e.setFragmentBytes(&T, length: MemoryLayout<Trozo>.stride, index: 2); e.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 6) } else { malla(e, i, false) } }
    for (_, _, i) in l.op { pinta(i) }
    e.setVertexBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); e.setFragmentBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); for (_, _, i) in l.tr { pinta(i) } }
}
