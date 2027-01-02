// Fiesta Japón para Apple TV: la página original corre en JavaScriptCore; Metal y Core Animation la dibujan.
import UIKit
import Metal
import simd
import GameController
#if !HERMES
import JavaScriptCore
#endif

struct Cuadro { var vp = simd_float4x4(1), sombra = simd_float4x4(1), domo = simd_float4x4(1); var ojo = SIMD4<Float>(), sol = SIMD4<Float>(), solC = SIMD4<Float>(), lado = SIMD4<Float>(), ladoC = SIMD4<Float>(), cielo = SIMD4<Float>(), suelo = SIMD4<Float>(), niebla = SIMD4<Float>(), aj = SIMD4<Float>() }
/// La versión para TestFlight y App Store (condición TIENDA) no atiende argumentos ni ajustes de prueba.
#if TIENDA
let argumentos0: [String] = []
#else
let argumentos0 = ProcessInfo.processInfo.arguments
#endif
func memoriaMB() -> Double { var i = task_vm_info_data_t(), c = mach_msg_type_number_t(MemoryLayout<task_vm_info_data_t>.size / 4); let k = withUnsafeMutablePointer(to: &i) { $0.withMemoryRebound(to: integer_t.self, capacity: Int(c)) { task_info(mach_task_self_, task_flavor_t(TASK_VM_INFO), $0, &c) } }; return k == 0 ? Double(i.phys_footprint) / 1e6 : 0 }

func mirar(_ o: SIMD3<Float>, _ a: SIMD3<Float>) -> simd_float4x4 { let z = normalize(o - a), x = normalize(cross(SIMD3(0, 1, 0), z)), y = cross(z, x); return simd_float4x4(SIMD4(x.x, y.x, z.x, 0), SIMD4(x.y, y.y, z.y, 0), SIMD4(x.z, y.z, z.z, 0), SIMD4(-dot(x, o), -dot(y, o), -dot(z, o), 1)) }

/// Solo para medidas.txt. La partida usa su propia cola y persistencia.
final class RegistroTV {
  private let destino: URL
  private var historial = Data()
  private var persistidos = 0
  init(_ url: URL) { destino = url }

  /// En la cola de diagnóstico. Un cambio de sesión o una rotación sustituye
  /// el fichero. En el resto de líneas solo se escriben los bytes nuevos.
  func agrega(_ linea: String) {
    var entrada = Data(linea.utf8)
    entrada.append(10)
    historial.append(entrada)
    if historial.count > 200_000 {
      let fin = historial.suffix(100_000)
      // Empezar en el límite de una línea para conservar UTF-8 y los contadores.
      if let corte = fin.dropLast().firstIndex(of: 10) {
        historial = Data(fin[fin.index(after: corte)...])
      } else {
        historial = Data(fin.drop(while: { ($0 & 0xc0) == 0x80 }))
      }
      persistidos = 0
    }
    if persistidos > 0, let archivo = try? FileHandle(forWritingTo: destino) {
      defer { try? archivo.close() }
      do {
        if try archivo.seekToEnd() == UInt64(persistidos) {
          try archivo.write(contentsOf: entrada)
          persistidos = historial.count
          return
        }
      } catch {} // Si faltó parte del registro, reconstruirlo abajo.
    }
    do {
      try historial.write(to: destino, options: .atomic)
      persistidos = historial.count
    } catch { persistidos = 0 }
  }
}

final class Bitacora { // se lee desde la Mac con devicectl
  static let url = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("medidas.txt")
  static let q = DispatchQueue(label: "bitacora", qos: .utility)
  private static let registro = RegistroTV(url)
  static func di(_ s: String) {
    #if !TIENDA
    NSLog("KTV %@", s)
    #endif
    q.async { registro.agrega(s) }
  }
}

/// Calidad automática. Solo baja si de verdad se pierden cuadros y la gráfica (o el juego) es la causa; los menús no cambian.
/// 0 completa · 1 sombras cada dos cuadros · 2 además la escena al 85 % · 3 escena al 70 %, sombras cada tres y sin desenfoque de fondo.
final class Calidad { var nivel = 0, fija = false, piso = 0; private var n = 0, tarde = 0, sg = 0.0, ng = 0, sj = 0.0, mal = 0, bien = 0, subio = -1e9; var extra = 0.0
  var escala: Double { Ajustes.ya.escala.map { min(1, max(0.3, $0)) } ?? [1, 1, 0.85, 0.7][nivel] }; var sombras: Int { [1, 2, 2, 3][nivel] }; var fondo: Bool { nivel < 3 && Ajustes.ya.efectos != false }
  // El tiempo de GPU no incluye toda la espera del compositor. Contar
  // pulsos sin entrega para detectar saturación aunque gpuEndTime sea bajo.
  private var retenidos = 0
  func repetida() { bien = 0; tarde += 1; retenidos += 1 }
  func grafica(_ s: Double) { sg += s + extra; ng += 1 }
  private var objetivoReducido = false
  /// Cambiar el objetivo invalida la ventana anterior. Una carga no es juego lento.
  func cuadro(_ dt: Double, _ js: Double, _ ya: Double, media: Bool, carga: Bool) {
    if dt > 0.25 || carga || objetivoReducido != media {
      objetivoReducido = media
      n = 0; tarde = 0; retenidos = 0; sg = 0; ng = 0; sj = 0; mal = 0; bien = 0
      return
    }
    n += 1; sj += js
    if dt > (media ? 0.040 : 0.020) || extra > 0 { tarde += 1 }
    if n < 60 { return }
    // Exigir varias ventanas, con entregas reales, antes de bajar el
    // detalle. La carga inicial y la pausa no deben cambiar la resolución.
    let presion = ng >= 12 && retenidos >= 6
    // Si ni a 30 se llega a presentar el 90 % de la escena, espaciar
    // más las sombras y omitir la profundidad de campo hasta recuperarse.
    let saturada = media && presion && retenidos > 6
    retenidos = 0
    let g = ng > 0 ? sg / Double(ng) : 0, j = sj / 60, pierde = tarde > 6; n = 0; tarde = 0; sg = 0; ng = 0; sj = 0; if let k = Ajustes.ya.nivel { nivel = min(3, max(0, k)); return }; if fija { return }
    let falta = (pierde && g > 0.010) || saturada ? 3 : presion ? 2 : pierde && j > 0.012 ? 1 : 0
    if nivel < falta {
      mal += 1; bien = 0
    } else {
      mal = 0
      bien = !presion && !pierde && g < 0.007 && j < 0.010 ? bien + 1 : 0
    }
    if mal >= (presion ? 2 : 3) { nivel += 1; if !presion && ya - subio < 60 { piso = nivel }; mal = 0; bien = 0; di(g, j) } else if bien >= 30, nivel > piso { nivel -= 1; bien = 0; subio = ya; di(g, j) } }
  private func di(_ g: Double, _ j: Double) { Bitacora.di(String(format: "calidad %d (gráfica %.1f ms, juego %.1f ms)", nivel, g * 1000, j * 1000)) } }

/// Tres ventanas exigentes para pasar a 30. A 30 se prueba de nuevo a 60
/// tras 4 a 12 segundos de margen, sin arrastrar las recaídas de otra escena.
final class Cadencia {
  private(set) var media = false
  private var x: [Double] = [], malas = 0, buenas = 0, espera = 2, grupo = -1
  // El compositor puede retener la imagen aunque el reloj y el tiempo de
  // GPU parezcan normales. Dos rachas largas próximas justifican espaciar
  // los envíos antes de que transcurran las tres ventanas de 120 pulsos.
  private var seguidas = 0, margen = 0
  func mira(_ t: Double, _ dt: Double, pantalla: Int, repetida: Bool = false) -> Bool {
    let escena = pantalla == 2 ? 1 : (pantalla == 4 ? 3 : pantalla)
    if escena != grupo || pantalla == 7 || dt > 0.25 {
      grupo = escena; x.removeAll(keepingCapacity: true)
      buenas = 0; malas = 0; espera = 2; seguidas = 0; margen = 0
      return false
    }
    if !media && (1...5).contains(pantalla) {
      if margen > 0 { margen -= 1 }
      seguidas = repetida ? seguidas + 1 : 0
      if seguidas == 6 {
        if margen > 0 {
          x.removeAll(keepingCapacity: true)
          malas = 0; buenas = 0; seguidas = 0; margen = 0; media = true
          Bitacora.di("cadencia 30 tras dos rachas de imágenes retenidas")
          return true
        }
        margen = 90
      }
    }
    x.append(max(t, media ? 0 : (dt > 0.024 ? min(dt, 0.033) : 0)))
    if x.count < (media ? 60 : 120) { return false }
    x.sort()
    let p = x[Int(Double(x.count) * 0.95)], m = x[x.count / 2]
    x.removeAll(keepingCapacity: true)
    if !media {
      malas = p > 0.0165 && m > 0.0105 ? malas + 1 : 0
      if malas == 0 { espera = max(2, espera - 1) }
      if malas < 3 { return false }
      malas = 0; seguidas = 0; margen = 0; media = true
      Bitacora.di(String(format: "cadencia 30 (mediana %.1f, p95 %.1f ms)", m * 1000, p * 1000))
    } else {
      buenas = p < 0.0145 ? buenas + 1 : 0
      if buenas < espera { return false }
      buenas = 0; media = false; espera = min(espera + 2, 6)
      Bitacora.di("cadencia 60")
    }
    return true
  }
}

/// Core Animation puede seguir mostrando la imagen anterior. Pedir las
/// tres superficies en ese momento bloquea nextDrawable en el hilo del mando.
/// Conservar la tercera para el compositor y reintentar en el siguiente pulso.
/// Sólo el hilo de dibujo modifica esta lista. El estado del envío es la
/// fuente de verdad incluso si la notificación de Metal llega tarde.
final class TurnosMetal {
  static let superficies = 3
  private struct Envio {
    let listo: () -> Bool
    let auxilio: (() -> Void)?
  }
  private var pendientes = [Envio]()
  private var retenidoDesde: Double?
  private var solicitado = false
  // No poner otra escena a pantalla completa detrás de una que aún
  // ocupa la GPU. Las capas pequeñas pueden seguir usando dos envíos.
  private var grande = false
  private(set) var repetidas = 0
  private var inicio = 0.0
  func haySitio() -> Bool {
    while let primero = pendientes.first, primero.listo() {
      pendientes.removeFirst()
      solicitado = false
      retenidoDesde = nil
    }
    if pendientes.isEmpty { grande = false }
    return !grande && pendientes.count < Self.superficies - 1
  }
  func repite(_ ahora: Double) {
    if repetidas == 0 { inicio = ahora }
    repetidas += 1
    // Como máximo una solicitud por envío, también si un menú 2D interrumpe
    // la cuenta de repeticiones. Nunca liberar una plaza por tiempo transcurrido.
    if let anterior = retenidoDesde {
      if !solicitado && ahora - anterior >= 0.075, let f = pendientes.first?.auxilio {
        solicitado = true
        f()
      }
    } else if !pendientes.isEmpty {
      retenidoDesde = ahora
    }
    if repetidas == 30 {
      Bitacora.di("Metal sin terminar durante 30 pulsos, envíos=\(pendientes.count)")
    }
  }
  // Un retraso normal no cambia el reloj. Si una imagen grande se
  // atasca, no consumir una tirada ni agotar el tiempo de una prueba
  // mientras la familia sigue viendo el mismo fotograma.
  func conservaJugada(_ ahora: Double, pantalla: Int) -> Bool {
    guard grande, (1...5).contains(pantalla), let inicio = retenidoDesde,
          ahora - inicio >= 0.15 else { return false }
    return true
  }
  func pide(_ ahora: Double) -> Bool {
    guard haySitio() else { repite(ahora); return false }
    return true
  }
  // Registrar sólo después de commit. Un fallo al crear el búfer no
  // consume plaza. Un envío con error tampoco bloquea los siguientes.
  func enviado(pantalla: Bool = false, auxilio: (() -> Void)? = nil, _ termino: @escaping () -> Bool) {
    grande = grande || pantalla
    pendientes.append(Envio(listo: termino, auxilio: auxilio))
  }
  func corta(_ ahora: Double) -> Double {
    guard repetidas > 0 else { return 0 }
    repetidas = 0
    return max(0, ahora - inicio)
  }
}

/// El dibujante: una capa Metal que la página coloca donde va su lienzo 3D.
final class Pintor: NSObject {
  let dev = MTLCreateSystemDefaultDevice()!, cola: MTLCommandQueue, lib: MTLLibrary, muestras: Int, aca: Acabado, sViva: MTLTexture, prof, profNo, profNada: MTLDepthStencilState, turnos = TurnosMetal()
  let calidad = Calidad(); var motor: Motor?, reloj: CADisplayLink?, antes = 0.0, n = 0, peor = 0.0, desde = 0.0, gpu = 0.0, primero = true, rapido = 1
  override init() {
    _ = Ajustes.lee()
    // El pase de profundidad y el de color se resuelven juntos. A 1080p
    // conservar el suavizado sin cuadruplicar el coste de ambos destinos.
    let n = Ajustes.ya.muestras ?? 2
    let admiteDos = dev.supportsTextureSampleCount(2)
    muestras = n == 2 && admiteDos ? 2 : 4
    cola = dev.makeCommandQueue()!; lib = dev.makeDefaultLibrary()!; aca = try! Acabado(dev, lib); let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .depth32Float, width: 2048, height: 2048, mipmapped: false); q.usage = [.renderTarget, .shaderRead]; q.storageMode = .private; sViva = dev.makeTexture(descriptor: q)!
    let z = MTLDepthStencilDescriptor(); z.depthCompareFunction = .lessEqual; z.isDepthWriteEnabled = true; prof = dev.makeDepthStencilState(descriptor: z)!; z.isDepthWriteEnabled = false; profNo = dev.makeDepthStencilState(descriptor: z)!; z.depthCompareFunction = .always; profNada = dev.makeDepthStencilState(descriptor: z)!; super.init() }
  /// Una superficie por lienzo 3D: su capa y su imagen en alta gama.
  #if targetEnvironment(simulator)
  // Lotes terminados por la GPU y entregados al compositor del simulador.
  private(set) var presentadas = 0
  #endif
  final class Sup { let capa = CAMetalLayer(), aca: Acabado; init(_ p: Pintor) { aca = Acabado(p.aca); capa.device = p.dev; capa.pixelFormat = .bgra8Unorm; capa.colorspace = Tinta.esp; capa.maximumDrawableCount = TurnosMetal.superficies; capa.actions = Capa.quieto; capa.anchorPoint = .zero } }
  var sups: [Int: Sup] = [:], sombras: [MTLTexture] = []
  func capa(_ i: Int) -> CAMetalLayer { let s = Sup(self); sups[i] = s; return s.capa }
  func sombra(_ k: Int) -> MTLTexture { if k == 0 { return sViva }; while sombras.count < k { let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .depth32Float, width: 1024, height: 1024, mipmapped: false); q.usage = [.renderTarget, .shaderRead]; q.storageMode = .private; sombras.append(dev.makeTexture(descriptor: q)!) }; return sombras[k - 1] }
  func corre() {
    // --rapido emplea pasos fijos de 1/30. Evitar pedir al simulador
    // seis segundos de juego por segundo durante el repaso de catálogo.
    let fps: Float = rapido > 1 ? 30 : 60
    let l = CADisplayLink(target: self, selector: #selector(cuadro))
    l.preferredFrameRateRange = CAFrameRateRange(minimum: fps, maximum: fps, preferred: fps)
    reloj = l
    l.add(to: .main, forMode: .common)
  }
  /// Sin la interfaz queda solo la escena 3D, para saber cuánto le cuesta a la gráfica juntar las capas de la página.
  var sacadas: [(CALayer, CALayer, Int, CGPoint)] = []
  func interfaz(_ m: Motor) { let L = m.pagina.lienzo, ver = Ajustes.ya.interfaz != false; if ver == !L.isHidden { return }
    if ver { for (c, p, i, q) in sacadas { c.removeFromSuperlayer(); c.position = q; p.insertSublayer(c, at: UInt32(i)) }; sacadas = [] } else if let v = L.superlayer { for s in sups.values { let c = s.capa; guard let p = c.superlayer else { continue }; sacadas.append((c, p, p.sublayers?.firstIndex(of: c) ?? 0, c.position)); let o = p.convert(c.position, to: v); c.removeFromSuperlayer(); c.position = o; v.addSublayer(c) } }; L.isHidden = !ver }
  // Un envío en .committed no ha empezado. Si está parado, enviar
  // trabajo independiente por la misma cola para que el controlador
  // programe el lote. Sin reservar una vista ni tocar un búfer en uso.
  // La única prueba válida de finalización sigue siendo el estado de b.
  private var pulsoMetal: MTLCommandBuffer?
  private func confirmar(_ b: MTLCommandBuffer) {
    let estado = b.status.rawValue
    DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak b] in
      guard let b = b, b.status != .completed, b.status != .error else { return }
      Bitacora.di("Metal retenido más de 1 s, estado=\(estado)>\(b.status.rawValue)")
    }
    guard b.status == .committed, reloj?.isPaused != true else { return }
    if let previo = pulsoMetal, previo.status != .completed && previo.status != .error { return }
    guard let marca = dev.makeBuffer(length: 256, options: .storageModePrivate),
          let q = cola.makeCommandBuffer(), let e = q.makeBlitCommandEncoder() else { return }
    e.fill(buffer: marca, range: 0..<256, value: 0)
    e.endEncoding()
    pulsoMetal = q
    q.addCompletedHandler { [weak self] _ in
      DispatchQueue.main.async { [weak self] in self?.entrega() }
    }
    q.commit()
  }
  private var generacion: UInt64 = 0
  func pausa(_ si: Bool) { if si { generacion &+= 1 }; _ = turnos.corta(CACurrentMediaTime()); Bitacora.di(si ? "a segundo plano" : "de vuelta"); reloj?.isPaused = si; motor?.mandos?.renueva(); costoGPU = 0; antes = 0; peor = 0; n = 0 }
  /// Hora fija a la que la tele enseña cada cuadro: el juego avanza con ella aunque el trabajo tarde unas veces más y otras menos.
  private var costoGPU = 0.0
  var meta = 0.0, metaAntes = 0.0, periodo = 1 / 60.0; let cadencia = Cadencia()
  @objc func cuadro() { if let l = reloj { periodo = max(1 / 120, l.targetTimestamp - l.timestamp); meta = l.targetTimestamp }; guard motor != nil else { return }; let ini = CACurrentMediaTime(), previo = antes, media = cadencia.media; pasoDe(); let R = Ritmo.uno, fin = CACurrentMediaTime(); defer { R.repetida = false }; if rapido <= 1, cadencia.mira(max(fin - ini, costoGPU), ini - previo, pantalla: R.pant, repetida: R.repetida) { reloj?.preferredFrameRateRange = cadencia.media ? CAFrameRateRange(minimum: 30, maximum: 30, preferred: 30) : CAFrameRateRange(minimum: 60, maximum: 60, preferred: 60) }; if previo > 0 { R.ya[11] = max(0, fin - ini - R.ya[1] - R.ya[12]); R.cierra(fin, ini - previo, media: media) } }
  func pasoDe() { autoreleasepool { guard let m = motor else { return }; let ya = CACurrentMediaTime(), dt = antes > 0 && meta > metaAntes ? min(meta - metaAntes, 3) : 1 / 60.0; metaAntes = meta; if antes > 0 { peor = max(peor, ya - antes) } else { desde = ya }; antes = ya; n += 1
    if ya - desde > 5 {
      if rapido <= 1 { Bitacora.di("intervalos " + Ritmo.uno.cortes()) }
      Bitacora.di(String(format: "fluidez %.1f cps, peor %.0f ms, gráfica %.1f ms, %.0f MB, %.0fx%.0f, calor %d", Double(n) / (ya - desde), peor * 1000, gpu * 1000, memoriaMB(), sups.values.map { $0.capa.drawableSize.width }.max() ?? 0, sups.values.map { $0.capa.drawableSize.height }.max() ?? 0, ProcessInfo.processInfo.thermalState.rawValue)); if let m = motor { Bitacora.di(m.cuentas()) }; if Ajustes.ya.capas == true, let l = motor?.pagina.lienzo { Inventario.di(l) }; if let r = Medidor.uno.resumen() { Bitacora.di(r) }; n = 0; peor = 0; desde = ya; gpu = 0 }
    
    #if targetEnvironment(simulator)
    // El ensayo acelerado intercalaba dos listas de Metal que nadie
    // consumía. Sólo adelantar el reloj si la imagen anterior ya salió.
    if rapido > 1 && turnos.haySitio() {
      m.med[7] = 1
      for _ in 1..<rapido { m.adelanta(1 / 30.0) }
      m.med[7] = 0
    }
    #endif
    if Ajustes.lee() { interfaz(m) }
    // Actualizar la señal cada pulso. Nunca depender de un resultado
    // anterior de JavaScript para volver a intentar el dibujo.
    let disponible = turnos.haySitio()
    m.med[6] = disponible ? 0 : 1
    if !disponible && turnos.conservaJugada(ya, pantalla: Int(m.med[3])) {
      // El siguiente pulso vuelve a comprobar la entrega. Se descarta
      // sólo el tiempo que no vimos, sin compensarlo de golpe al volver.
      m.atiende()
      m.med[4] = 1
      turnos.repite(ya)
      Ritmo.uno.repetida = true
      calidad.repetida()
      costoGPU = max(costoGPU, periodo * 2)
      return
    }
    let T = m.avanza(rapido > 1 ? 1 / 30.0 : dt); if m.med[5] == 0 { m.subeTexturas() }; calidad.cuadro(dt, m.ultimo, ya, media: rapido > 1 || cadencia.media, carga: Ritmo.uno.pant == 7); if m.pagina.pinto || ya - m.pagina.tapado.visto > 0.25 { m.pagina.pinto = false; m.pagina.tapado.mira(m.pagina.lienzo, CGRect(x: 0, y: 0, width: 1280, height: 720)) }; for i in sups.keys where m.pagina.capas3D[i] == nil { sups[i] = nil }; let P = Dictionary(grouping: T, by: { $0.nodo }).filter { sups[$0.key]?.capa.superlayer != nil && sups[$0.key]!.capa.drawableSize.width > 8 && !Tapado.oculta(sups[$0.key]!.capa) }
    let omitido = m.med[5] == 1
    if P.isEmpty && !omitido { costoGPU = 0; finRepeticion(ya); return }
    // avanza ya atendió los mandos, audio, reloj y controles 2D. Si la GPU
    // está llena, no tocar la terna de uniformes, huesos ni superficies.
    if omitido { turnos.repite(ya) }
    guard !omitido && turnos.pide(ya) else {
      m.med[4] = 1
      Ritmo.uno.repetida = true
      costoGPU = max(costoGPU, periodo * 2)
      calidad.repetida()
      return
    }
    finRepeticion(ya)
    guard let b = cola.makeCommandBuffer() else { m.med[4] = 1; Ritmo.uno.repetida = true; return }
    let (ub, hb) = m.memoria(T)
    var salidas = [CAMetalDrawable]()
    salidas.reserveCapacity(P.count)
    for (i, L) in P { let s = sups[i]!, z = L[0].z; s.capa.isOpaque = z[59] > 0.99 || z[17] > 0
      let e1 = CACurrentMediaTime()
      let drawable = s.capa.nextDrawable()
      registraEspera("pantalla", desde: e1)
      guard let d = drawable else { m.med[4] = 1; Ritmo.uno.repetida = true; continue }
      let q = d.texture.width > 1000 ? calidad.escala : 1; s.aca.talla(Int(Double(d.texture.width) * q), Int(Double(d.texture.height) * q), muestras); m.dibuja(b, s.aca, L, d.texture, ub, hb); salidas.append(d) }
    // Encolar todas las vistas después del último dibujo y antes de commit.
    // Así Core Animation recibe el drawable al programarse el trabajo.
    // No retenerlo desde el pulso de juego ni volver a tocar su textura
    // desde la devolución de un envío (puede haber cambiado la capa).
    var pantalla = false
    #if targetEnvironment(simulator)
    let ciclo = generacion
    #endif
    for d in salidas {
      let capa = d.layer, tam = capa.drawableSize
      guard capa.superlayer != nil, d.texture.width == Int(tam.width),
            d.texture.height == Int(tam.height), reloj?.isPaused != true else { continue }
      if d.texture.width > 640 { pantalla = true }
      b.present(d)
    }
    m.envio &+= 1
    b.addCompletedHandler { [weak self] c in
      let bien = c.status == .completed
      if !bien { Bitacora.di("Error de Metal al terminar el cuadro") }
      let g = c.gpuEndTime - c.gpuStartTime
      if Ajustes.ya.medir == true { Medidor.uno.suma("efectos", g) }
      DispatchQueue.main.async { [weak self] in
        guard let p = self else { return }
        p.entrega()
        p.gpu = max(p.gpu, g)
        p.costoGPU = g
        p.calidad.grafica(g)
      }
    }
    b.commit()
    turnos.enviado(pantalla: pantalla, auxilio: { [weak self] in self?.confirmar(b) }) { [weak self, pantalla] in
      let estado = b.status
      guard estado == .completed || estado == .error else { return false }
      #if targetEnvironment(simulator)
      if let p = self, estado == .completed, pantalla, ciclo == p.generacion, p.reloj?.isPaused != true {
        p.presentadas += 1
      }
      #endif
      return true
    }
    if primero { primero = false; Bitacora.di(String(format: "primera escena a los %.1f s de abrir; %@", CACurrentMediaTime() - arranque, dev.name)) } } }
  private func entrega() { _ = turnos.haySitio() }
  private func finRepeticion(_ ahora: Double) {
    let n = turnos.repetidas
    guard n > 0 else { return }
    let dt = turnos.corta(ahora)
    if dt >= 0.050 {
      Bitacora.di("tirón imagen conservada ms=\(Int(dt * 1000)) repetidas=\(n) pantalla=\(Ritmo.uno.pant)")
    }
  }
  /// Medir por separado la espera del compositor de tvOS, incluso
  /// cuando no llega una superficie. Evitar un mensaje por cuadro normal.
  private func registraEspera(_ motivo: String, desde inicio: Double) {
    let dt = CACurrentMediaTime() - inicio
    Ritmo.uno.ya[12] += dt
    if Ajustes.ya.medir == true { Medidor.uno.suma("espera " + motivo, dt) }
    if dt > 0.050 {
      Bitacora.di("tirón espera " + motivo + " ms=" + String(Int(dt * 1000)) + " pantalla=" + String(Ritmo.uno.pant))
    }
  }
  /// Texturas ASTC. Metal copia durante replace, dentro de withUnsafeBytes.
  /// No hace falta otra copia de cada nivel comprimido en la CPU.
  func ktx(_ d: Data, _ srgb: Bool) -> MTLTexture? {
    d.withUnsafeBytes { (p: UnsafeRawBufferPointer) -> MTLTexture? in
      guard p.count >= 64 else { return nil }
      func u(_ o: Int) -> Int { Int(p.loadUnaligned(fromByteOffset: o, as: UInt32.self)) }
      let w = u(36), h = u(40), n = max(1, u(56)), g = u(28)
      guard w > 0, h > 0, w <= 16384, h <= 16384, n <= Int.bitWidth - max(w, h).leadingZeroBitCount else { return nil }
      let k = g == 0x93B4 || g == 0x93D4 ? 6 : g == 0x93B2 || g == 0x93D2 ? 5 : 4
      let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: k == 6 ? (srgb ? .astc_6x6_srgb : .astc_6x6_ldr) : k == 5 ? (srgb ? .astc_5x5_srgb : .astc_5x5_ldr) : (srgb ? .astc_4x4_srgb : .astc_4x4_ldr), width: w, height: h, mipmapped: n > 1)
      q.mipmapLevelCount = n
      guard let t = dev.makeTexture(descriptor: q) else { return nil }
      let ok = Self.nivelesASTC(p, w, h, n, k, 64 + u(60)) { m, a, b, fila, src in
        t.replace(region: MTLRegionMake2D(0, 0, a, b), mipmapLevel: m, withBytes: src, bytesPerRow: fila)
      }
      return ok ? t : nil
    }
  }
  static func nivelesASTC(_ p: UnsafeRawBufferPointer, _ w: Int, _ h: Int, _ niveles: Int, _ lado: Int, _ inicio: Int,
                          _ usa: (Int, Int, Int, Int, UnsafeRawPointer) -> Void) -> Bool {
    guard let base = p.baseAddress, inicio >= 64 else { return false }
    var o = inicio
    for m in 0..<niveles {
      guard o <= p.count - 4 else { return false }
      let l = Int(p.loadUnaligned(fromByteOffset: o, as: UInt32.self))
      let a = max(1, w >> m), b = max(1, h >> m)
      let fila = (a + lado - 1) / lado * 16, total = fila * ((b + lado - 1) / lado)
      o += 4
      guard l >= total, l <= p.count - o else { return false }
      usa(m, a, b, fila, base.advanced(by: o))
      o += (l + 3) & ~3
    }
    return true
  }
  // Fin de los niveles ASTC.
}

let arranque = CACurrentMediaTime()
final class Pantalla: UIViewController {
  let pintor = Pintor(), mandos = Mandos()
  override func viewDidLoad() { super.viewDidLoad(); view.backgroundColor = .black; levanta() }
  /// La imagen de la portada sale en el primer cuadro; los guiones se leen después, con ella ya a la vista.
  let cortina = CALayer()
  func levanta() { cortina.frame = CGRect(origin: .zero, size: UIScreen.main.bounds.size); cortina.contentsGravity = .resizeAspectFill; cortina.contents = UIImage(named: "Arranque")?.cgImage; cortina.removeFromSuperlayer(); view.layer.addSublayer(cortina); CATransaction.flush(); Bitacora.di(String(format: "portada a la vista a los %.2f s de abrir", CACurrentMediaTime() - arranque)); DispatchQueue.main.asyncAfter(deadline: .now() + 0.03) { [weak self] in self?.abre() } }
  func baja() { cortina.removeFromSuperlayer(); cortina.contents = nil }
  func abre() { let a = argumentos0; view.layer.sublayers?.forEach { if $0 !== cortina { $0.removeFromSuperlayer() } }; let z = Motor(pintor); z.alVer = { [weak self] in DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self?.baja(); z.precalienta() } }; pintor.motor = z; z.mandos = mandos; z.recarga = { [weak self] in DispatchQueue.main.async { self?.pintor.motor = nil; self?.levanta() } }
    let e = view.bounds.width / Vista.w, q = z.pagina, r = view.traitCollection.displayScale; let k4 = a.contains("--4k") ? 2.25 : 1.5; Pincelada.K = min(k4, e * max(1, r)); // los menús, a 1080p: es lo que da esta tele y la mitad de memoria
    q.escala3D = min(1.5, e * max(1, r)); q.crea3D = { [unowned pintor] in pintor.capa($0) }; pintor.sups = [:]; q.lienzo.anchorPoint = .zero; q.lienzo.bounds = CGRect(x: 0, y: 0, width: Vista.w, height: Vista.h); q.lienzo.position = .zero; q.lienzo.transform = CATransform3DMakeScale(e, e, 1); view.layer.addSublayer(q.lienzo)
    #if targetEnvironment(simulator)
    if let i = a.firstIndex(of: "--volcado"), i + 1 < a.count { for (k, t) in a[i + 1].split(separator: ",").enumerated() { DispatchQueue.main.asyncAfter(deadline: .now() + (Double(t) ?? 5)) { z.vuelcaPagina(k + 1) } } }
    if let i = a.firstIndex(of: "--calidad"), i + 1 < a.count { pintor.calidad.nivel = min(3, max(0, Int(a[i + 1]) ?? 0)); pintor.calidad.fija = true }; if let i = a.firstIndex(of: "--lenta"), i + 1 < a.count { pintor.calidad.extra = (Double(a[i + 1]) ?? 0) / 1000 }
    if let i = a.firstIndex(of: "--alivio"), i + 1 < a.count { DispatchQueue.main.asyncAfter(deadline: .now() + (Double(a[i + 1]) ?? 0)) { [weak self] in self?.pintor.calidad.extra = 0; Bitacora.di("alivio") } }
    if let i = a.firstIndex(of: "--salir"), i + 1 < a.count { DispatchQueue.main.asyncAfter(deadline: .now() + (Double(a[i + 1]) ?? 30)) { exit(0) } }
    if let i = a.firstIndex(of: "--rapido"), i + 1 < a.count { pintor.rapido = Int(a[i + 1]) ?? 1 }
    for (i, x) in a.enumerated() where x == "--js" && i + 2 < a.count { let c = a[i + 2]; DispatchQueue.main.asyncAfter(deadline: .now() + (Double(a[i + 1]) ?? 5)) { let r = z.js.evaluateScript(c); Bitacora.di("js: \(r?.toString().prefix(3000) ?? "")") } }
    #endif
    if a.contains("--hornea") { z.js.evaluateScript("HORNO.graba=true") }
    if a.contains("--pausa") { z.js.evaluateScript("pruebaPausa()") }
    let donde = a.firstIndex(of: "--tablero").flatMap { $0 + 1 < a.count ? Int(a[$0 + 1]) : nil } ?? 0
    // El tablero automático se arma después de abrir: tvOS cierra una app que tarda en su arranque.
    let auto = a.contains("--auto"), va = { [weak z] in _ = z?.js.evaluateScript("abre({tablero:\(auto),auto:\(auto),donde:\(donde)})") }; if auto { DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { va() } } else { va() }; if pintor.reloj == nil { pintor.corre() } }
  func boton(_ p: Set<UIPress>, _ on: Bool) -> Bool { var mio = false; for x in p { let k: Int; switch x.type { case .upArrow: k = 12; case .downArrow: k = 13; case .leftArrow: k = 14; case .rightArrow: k = 15; case .select: k = 0; case .playPause: k = 9; case .menu: if pintor.motor?.enInicio == true { return false }; k = 1; default: continue }; mio = true; mandos.tecla(k, on) }; return mio }
  override func pressesBegan(_ p: Set<UIPress>, with e: UIPressesEvent?) { if !boton(p, true) { super.pressesBegan(p, with: e) } }
  override func pressesEnded(_ p: Set<UIPress>, with e: UIPressesEvent?) { if !boton(p, false) { super.pressesEnded(p, with: e) } }
  override func pressesCancelled(_ p: Set<UIPress>, with e: UIPressesEvent?) { _ = boton(p, false); super.pressesCancelled(p, with: e) }
}

/// Mandos de juego y control remoto, con el orden de botones que usa la web.
final class Mandos { var teclas = 0, ultimo = [Double](), orden: [ObjectIdentifier] = [], pausaDesde = 0.0, pulsoHasta = 0.0, largo = false
  func tecla(_ k: Int, _ on: Bool) { if on { teclas |= 1 << k } else { teclas &= ~(1 << k) } }
  /// Por mando: lugar, si es control remoto, botones, palanca izquierda y derecha. nil si nada cambió.
  /// 0 genérico, 2 PlayStation, 3 Xbox, 4 Switch; el juego enseña los botones de ese control.
  func marca(_ g: GCController) -> Double { if g.extendedGamepad is GCDualSenseGamepad || g.extendedGamepad is GCDualShockGamepad { return 2 }; if g.extendedGamepad is GCXboxGamepad { return 3 }; let n = ((g.vendorName ?? "") + " " + g.productCategory).lowercased(); return n.contains("dualsense") || n.contains("dualshock") ? 2 : n.contains("xbox") ? 3 : n.contains("switch") || n.contains("joy-con") || n.contains("pro controller") ? 4 : 0 }
  /// Control remoto: pausa corta es Pausa (9); mantenida medio segundo es Mapa (8).
  func remoto(_ m: Int) -> Int { let t = CACurrentMediaTime(); var r = m & ~(1 << 9); if m >> 9 & 1 == 1 { if pausaDesde == 0 { pausaDesde = t; largo = false }; if t - pausaDesde > 0.5 { largo = true; r |= 1 << 8 } } else if pausaDesde > 0 { if !largo { pulsoHasta = t + 0.12 }; pausaDesde = 0 }; return t < pulsoHasta ? r | 1 << 9 : r }
  /// Qué botón es, según el nombre que da el sistema: 0 A o ✕, 1 B u ○, 2 X o □, 3 Y o △.
  func letra(_ simbolo: String?, _ nombre: String?) -> Int? { let s = (simbolo ?? "").split(separator: ".").first.map(String.init) ?? ""; if let k = ["a": 0, "b": 1, "x": 2, "y": 3, "xmark": 0, "circle": 1, "square": 2, "triangle": 3][s] { return k }; for w in (nombre ?? "").lowercased().split(whereSeparator: { !$0.isLetter }) { if let k = ["a": 0, "b": 1, "x": 2, "y": 3, "cross": 0, "cruz": 0, "circle": 1, "círculo": 1, "square": 2, "cuadrado": 2, "triangle": 3, "triángulo": 3][String(w)] { return k } }; return nil }
  /// Los cuatro botones de cara en su orden de siempre (aceptar 0, volver 1) y la letra que hay que enseñar para cada uno, respetando lo que la persona cambió en Ajustes.
  private struct Mapa {
    let marca: Double, botones: [GCControllerButtonInput], de: [Int], glifos: Double, hasta: Double
  }
  private var mapas: [ObjectIdentifier: Mapa] = [:]
  private func mapa(_ g: GCController, _ e: GCExtendedGamepad) -> Mapa {
    let llave = ObjectIdentifier(g), ahora = CACurrentMediaTime()
    // Las lecturas de nombres localizados y símbolos no pertenecen al bucle de juego.
    // Renovar al volver de Ajustes y también en caliente si cambia la asignación.
    if let previo = mapas[llave], previo.hasta > ahora { return previo }
    let ma = marca(g), botones = [e.buttonA, e.buttonB, e.buttonX, e.buttonY]
    var de = ma == 0 ? [0, 1, 2, 3] : botones.enumerated().map { letra($0.element.unmappedSfSymbolsName, $0.element.unmappedLocalizedName) ?? $0.offset }
    if Set(de).count < 4 { de = [0, 1, 2, 3] }
    var ve = ma == 0 ? de : botones.enumerated().map { letra($0.element.sfSymbolsName, $0.element.localizedName) ?? de[$0.offset] }
    if Set(ve).count < 4 { ve = de }
    var glifos = 0
    for k in 0..<4 { glifos |= ve[k] << (2 * de[k]) }
    let valor = Mapa(marca: ma, botones: botones, de: de, glifos: Double(glifos), hasta: ahora + 1)
    mapas[llave] = valor
    return valor
  }
  func renueva() { mapas.removeAll(); ultimo.removeAll() }
  private func cara(_ mapa: Mapa) -> Int {
    var m = 0
    for k in 0..<4 where mapa.botones[k].isPressed { m |= 1 << mapa.de[k] }
    return m
  }
  /// Un mando conectado que nadie ha tocado no le quita el lugar al control remoto.
  var usados = Set<ObjectIdentifier>()
  func tocado(_ e: GCExtendedGamepad) -> Bool { [e.buttonA, e.buttonB, e.buttonX, e.buttonY, e.leftShoulder, e.rightShoulder, e.buttonMenu, e.dpad.up, e.dpad.down, e.dpad.left, e.dpad.right].contains { $0.isPressed } || abs(e.leftThumbstick.xAxis.value) > 0.6 || abs(e.leftThumbstick.yAxis.value) > 0.6 }
  func lee() -> [Double]? { var r: [Double] = []; let G = GCController.controllers(); if orden.count != G.count || orden.contains(where: { o in !G.contains { ObjectIdentifier($0) == o } }) {
      orden.removeAll { o in !G.contains { ObjectIdentifier($0) == o } }
      usados.formIntersection(orden)
      mapas = mapas.filter { orden.contains($0.key) }
    }; for g in G where !orden.contains(ObjectIdentifier(g)) { orden.append(ObjectIdentifier(g)) }; for g in G { if let e = g.extendedGamepad, !usados.contains(ObjectIdentifier(g)), tocado(e) { usados.insert(ObjectIdentifier(g)) } }; let hayJuego = G.contains { $0.extendedGamepad != nil && usados.contains(ObjectIdentifier($0)) }; var i = 0
    for o in orden { guard let g = G.first(where: { ObjectIdentifier($0) == o }) else { continue }; var m = 0; func b(_ k: Int, _ x: GCControllerButtonInput?) { if x?.isPressed == true { m |= 1 << k } }
      if let e = g.extendedGamepad { let modelo = mapa(g, e), ma = modelo.marca, gl = modelo.glifos; m |= cara(modelo); b(4, e.leftShoulder); b(5, e.rightShoulder); b(6, e.leftTrigger); b(7, e.rightTrigger); b(8, e.buttonOptions); b(9, e.buttonMenu); b(10, e.leftThumbstickButton); b(11, e.rightThumbstickButton); b(12, e.dpad.up); b(13, e.dpad.down); b(14, e.dpad.left); b(15, e.dpad.right); r += [Double(i), ma, Double(m), Double(e.leftThumbstick.xAxis.value), Double(-e.leftThumbstick.yAxis.value), Double(e.rightThumbstick.xAxis.value), Double(-e.rightThumbstick.yAxis.value), gl]; i += 1 }
      else if let e = g.microGamepad, !hayJuego { b(0, e.buttonA); b(9, e.buttonX); b(1, e.buttonMenu); let x = e.dpad.xAxis.value, y = e.dpad.yAxis.value; if max(abs(x), abs(y)) > 0.45 { m |= abs(x) > abs(y) ? (x > 0 ? 1 << 15 : 1 << 14) : (y > 0 ? 1 << 12 : 1 << 13) }; r += [Double(i), 1, Double(remoto(m | teclas)), 0, 0, 0, 0, 228]; i += 1 } }
    if r.isEmpty { r = [0, 1, Double(remoto(teclas)), 0, 0, 0, 0, 228] }; if r == ultimo { return nil }; ultimo = r; return r } }

@main final class App: UIResponder, UIApplicationDelegate { var window: UIWindow?
  func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    // Sin JIT, el motor de JavaScript tira el código que lleva segundos sin usarse y lo vuelve a generar; una función en pausa puede volver con las variables cambiadas. Se mantiene vivo. Va antes de crear el motor.
    if argumentos0.contains("--codigo-viejo") == false { setenv("JSC_forceCodeBlockLiveness", "1", 1) }
    _ = arranque; a.isIdleTimerDisabled = true; let w = UIWindow(frame: UIScreen.main.bounds); w.rootViewController = Pantalla(); w.makeKeyAndVisible(); window = w; return true }
  func applicationDidEnterBackground(_ a: UIApplication) { (window?.rootViewController as? Pantalla)?.pintor.pausa(true); (window?.rootViewController as? Pantalla)?.pintor.motor?.oculta(true) }
  func applicationWillEnterForeground(_ a: UIApplication) { (window?.rootViewController as? Pantalla)?.pintor.pausa(false); (window?.rootViewController as? Pantalla)?.pintor.motor?.oculta(false) }
}
