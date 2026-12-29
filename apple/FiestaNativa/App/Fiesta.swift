// Muestra nativa del tablero Sensō-ji para Apple TV. Solo usa API públicas: Metal, UIKit y GameController.
import UIKit
import MetalKit
import simd
import GameController
import JavaScriptCore

struct Cuadro { var vp = simd_float4x4(1), sombra = simd_float4x4(1), domo = simd_float4x4(1); var ojo = SIMD4<Float>(), sol = SIMD4<Float>(), solC = SIMD4<Float>(), lado = SIMD4<Float>(), ladoC = SIMD4<Float>(), cielo = SIMD4<Float>(), suelo = SIMD4<Float>(), niebla = SIMD4<Float>(), aj = SIMD4<Float>() }
struct Pose { var raiz = simd_float4x4(1); var c0: UInt32 = 0, c1: UInt32 = 0; var f: Float = 0; var q: UInt32 = 0 }
struct Dibujo { var ini: Int, n: Int, tex: Int, recorte: Bool, trans: Bool, lado: Int, plano: Bool, prof: Bool, sombra: Bool, sinNiebla: Bool; var x0 = 0, nx = 1, esq = -1; var modo: Int { esq >= 0 ? 2 : nx > 0 && copias ? 1 : 0 }; var copias = false; var il = 0, nl = 0; var bola = SIMD4<Float>(0, 0, 0, -1) }
struct Clip { var ini: Int, nf: Int, dur: Double }
struct Personaje { var huesos: Int, raiz: simd_float4x4, clips: [String: Clip]; var actual = "idle"; var desde = 0.0 }

func memoriaMB() -> Double { var i = task_vm_info_data_t(), c = mach_msg_type_number_t(MemoryLayout<task_vm_info_data_t>.size / 4); let k = withUnsafeMutablePointer(to: &i) { $0.withMemoryRebound(to: integer_t.self, capacity: Int(c)) { task_info(mach_task_self_, task_flavor_t(TASK_VM_INFO), $0, &c) } }; return k == 0 ? Double(i.phys_footprint) / 1e6 : 0 }
func mirar(_ o: SIMD3<Float>, _ a: SIMD3<Float>) -> simd_float4x4 { let z = normalize(o - a), x = normalize(cross(SIMD3(0, 1, 0), z)), y = cross(z, x); return simd_float4x4(SIMD4(x.x, y.x, z.x, 0), SIMD4(x.y, y.y, z.y, 0), SIMD4(x.z, y.z, z.z, 0), SIMD4(-dot(x, o), -dot(y, o), -dot(z, o), 1)) }

final class Bitacora { // se lee desde la Mac con devicectl
  static let url = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("medidas.txt"); static var t = ""
  static func di(_ s: String) { NSLog("KTV %@", s); t += s + "\n"; try? t.write(to: url, atomically: true, encoding: .utf8) }
}

final class Pintor: NSObject, MTKViewDelegate {
  let dev: MTLDevice, cola: MTLCommandQueue; var v: MTLBuffer!, ix: MTLBuffer!, sk: MTLBuffer!, xs: MTLBuffer!, an: MTLBuffer!
  var dib: [Dibujo] = [], agua: [(Int, Int)] = [], per: [Personaje] = [], tex: [Int: MTLTexture] = [:], sam: [Int: MTLSamplerState] = [:], tubos: [Int: MTLRenderPipelineState] = [:], somb: [Int: MTLRenderPipelineState] = [:]
  var tMar: MTLRenderPipelineState!, prof: MTLDepthStencilState!, profNo: MTLDepthStencilState!, profNada: MTLDepthStencilState!, raices: [simd_float4x4] = [], motor: Motor?, sFija: MTLTexture!, sViva: MTLTexture!, sHecha = false
  var C = Cuadro(), mar = [SIMD4<Float>](), t0 = CACurrentMediaTime(), antes = 0.0, n = 0, peor = 0.0, desde = 0.0, gpu = 0.0, carga = 0.0, camara = -1.0, primero = true; let sem = DispatchSemaphore(value: 3); weak var letrero: UILabel?; let lib: MTLLibrary; let muestras = 4; let aca: Acabado; var dado: Dado!, flecha: Dado!, partida: Partida!

  init(_ vista: MTKView) throws {
    let a = CACurrentMediaTime(); dev = vista.device!; cola = dev.makeCommandQueue()!; lib = dev.makeDefaultLibrary()!; aca = try Acabado(dev, lib); super.init()
    let d = try Data(contentsOf: Bundle.main.url(forResource: "tablero", withExtension: "fnt")!, options: .alwaysMapped); let nc = Int(d.subdata(in: 4..<8).withUnsafeBytes { $0.loadUnaligned(as: UInt32.self) }), base = 8 + nc
    let J = try JSONSerialization.jsonObject(with: d.subdata(in: 8..<base)) as! [String: Any], sec = J["sec"] as! [String: [Int]]
    func buf(_ k: String) -> MTLBuffer { let s = sec[k]!; return d.withUnsafeBytes { dev.makeBuffer(bytes: $0.baseAddress! + base + s[0], length: s[1], options: .storageModeShared)! } }
    v = buf("v"); ix = buf("i"); sk = buf("sk"); xs = buf("x"); an = buf("an")
    func num(_ x: Any?) -> [Float] { (x as? [NSNumber] ?? []).map { $0.floatValue } }
    for q in J["dib"] as! [[String: Any]] { let i = q["i"] as! [Int], k = q["k"] as! [Int]; var z = Dibujo(ini: i[0], n: i[1], tex: k[0], recorte: k[1] == 1, trans: k[2] == 1, lado: k[3], plano: k[4] == 1, prof: k[5] == 1, sombra: k[6] == 1, sinNiebla: k[7] == 0); if let x = q["x"] as? [Int] { z.x0 = x[0]; z.nx = x[1]; z.copias = true }; if let e = q["e"] as? Int { z.esq = e }; if let l = q["l"] as? [Int] { z.il = l[0]; z.nl = l[1] }; let bo = num(q["b"]); if bo.count == 4 { z.bola = SIMD4(bo[0], bo[1], bo[2], bo[3]) }; dib.append(z) }
    dib.sort { ($0.trans ? 1 : 0, $0.recorte ? 1 : 0, $0.modo, $0.tex) < ($1.trans ? 1 : 0, $1.recorte ? 1 : 0, $1.modo, $1.tex) }
    agua = (J["agua"] as! [[Int]]).map { ($0[0], $0[1]) }
    for e in J["esq"] as! [[String: Any]] { let r = num(e["raiz"]); var c: [String: Clip] = [:]; for (k, x) in e["clips"] as! [String: [NSNumber]] { c[k] = Clip(ini: x[0].intValue, nf: x[1].intValue, dur: x[2].doubleValue) }
      per.append(Personaje(huesos: e["huesos"] as! Int, raiz: simd_float4x4(SIMD4(r[0], r[1], r[2], r[3]), SIMD4(r[4], r[5], r[6], r[7]), SIMD4(r[8], r[9], r[10], r[11]), SIMD4(r[12], r[13], r[14], r[15])), clips: c, actual: c["idle"] != nil ? "idle" : "_pose")) }
    let st = sec["tx"]!
    for (k, q) in J["tex"] as! [String: [Int]] { let o = base + st[0] + q[0]; let id = Int(k)!; tex[id] = ktx(d.subdata(in: o..<(o + q[1])), q[4] == 1); let s = MTLSamplerDescriptor(); s.minFilter = .linear; s.magFilter = .linear; s.mipFilter = .linear; s.maxAnisotropy = 4; s.sAddressMode = q[2] == 1 ? .repeat : .clampToEdge; s.tAddressMode = q[3] == 1 ? .repeat : .clampToEdge; sam[id] = dev.makeSamplerState(descriptor: s) }
    let L = J["luces"] as! [[String: Any]]; func col(_ x: Any?, _ i: Float) -> SIMD4<Float> { let c = num(x); return SIMD4(c[0] * i, c[1] * i, c[2] * i, 0) }
    let H = L.first { $0["t"] as! String == "HemisphereLight" }!, S = L.filter { $0["t"] as! String == "DirectionalLight" }; let pi1 = Float(1 / Double.pi)
    func dir(_ l: [String: Any]) -> SIMD4<Float> { let p = num(l["p"]), q = num(l["q"]); return SIMD4(normalize(SIMD3(p[0] - q[0], p[1] - q[1], p[2] - q[2])), 0) }
    func inten(_ l: [String: Any]) -> Float { (l["i"] as! NSNumber).floatValue * pi1 }
    C.cielo = col(H["c"], inten(H) * 1.15); C.suelo = col(H["g"], inten(H) * 1.15); C.sol = dir(S[0]); C.solC = col(S[0]["c"], inten(S[0]) * 0.92); if S.count > 1 { C.lado = dir(S[1]); C.ladoC = col(S[1]["c"], inten(S[1])) }
    let N = J["niebla"] as! [String: Any]; C.niebla = col(N["c"], 1); C.niebla.w = 0.8; C.aj = SIMD4(0, (J["exp"] as! NSNumber).floatValue, (N["near"] as! NSNumber).floatValue + 14, (N["far"] as! NSNumber).floatValue)
    let M = J["mar"] as! [String: Any]; mar = ["uDeep", "uShallow", "uSun", "uCenit", "uMedio", "uHorizonte"].map { col(M[$0], 1) }
    // sol fijo: la sombra del tablero se pinta una vez; la de los personajes, en cada cuadro
    let cen = SIMD3<Float>(2, 0, -2), s3 = SIMD3(C.sol.x, C.sol.y, C.sol.z), R: Float = 30; C.sombra = simd_float4x4(SIMD4(1 / R, 0, 0, 0), SIMD4(0, 1 / R, 0, 0), SIMD4(0, 0, -1 / 90, 0), SIMD4(0, 0, 0, 1)) * mirar(cen + s3 * 45, cen)
    func mapa(_ t: Int) -> MTLTexture { let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .depth32Float, width: t, height: t, mipmapped: false); q.usage = [.renderTarget, .shaderRead]; q.storageMode = .private; return dev.makeTexture(descriptor: q)! }
    sFija = mapa(4096); sViva = mapa(2048); raices = per.suffix(4).map { var m = $0.raiz; m.columns.3 = SIMD4(0, 0, 0, 1); return m }
    let z = MTLDepthStencilDescriptor(); z.depthCompareFunction = .lessEqual; z.isDepthWriteEnabled = true; prof = dev.makeDepthStencilState(descriptor: z); z.isDepthWriteEnabled = false; profNo = dev.makeDepthStencilState(descriptor: z); z.depthCompareFunction = .always; profNada = dev.makeDepthStencilState(descriptor: z)
    for q in dib { let k = clave(q); if tubos[k] == nil { tubos[k] = try tubo(q, false) }; if q.sombra && somb[q.modo] == nil { somb[q.modo] = try tubo(q, true) } }
    let p = MTLRenderPipelineDescriptor(); p.rasterSampleCount = muestras; p.colorAttachments[0].pixelFormat = Acabado.color; p.depthAttachmentPixelFormat = .depth32Float
    p.vertexFunction = try lib.makeFunction(name: "vTablero", constantValues: consts(0, false, false, false)); p.fragmentFunction = lib.makeFunction(name: "fMar"); tMar = try dev.makeRenderPipelineState(descriptor: p)
    dado = Dado(dev); flecha = Dado(dev, flecha: true); partida = Partida(J["casillas"] as! [String: Any], per)
    carga = CACurrentMediaTime() - a
  }
  func ktx(_ d: Data, _ srgb: Bool) -> MTLTexture? { d.withUnsafeBytes { p in func u(_ o: Int) -> Int { Int(p.loadUnaligned(fromByteOffset: o, as: UInt32.self)) }; let w = u(36), h = u(40), n = max(1, u(56)), g = u(28), k = g == 0x93B4 || g == 0x93D4 ? 6 : g == 0x93B2 || g == 0x93D2 ? 5 : 4
    let q = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: k == 6 ? (srgb ? .astc_6x6_srgb : .astc_6x6_ldr) : k == 5 ? (srgb ? .astc_5x5_srgb : .astc_5x5_ldr) : (srgb ? .astc_4x4_srgb : .astc_4x4_ldr), width: w, height: h, mipmapped: n > 1); q.mipmapLevelCount = n; guard let t = dev.makeTexture(descriptor: q) else { return nil }; var o = 64 + u(60)
    for m in 0..<n { let l = u(o), a = max(1, w >> m), b = max(1, h >> m), fila = (a + k - 1) / k * 16, tot = fila * ((b + k - 1) / k); o += 4; guard o + min(l, tot) <= p.count else { break }; var z = [UInt8](repeating: 0, count: tot + 4096); z.withUnsafeMutableBytes { $0.baseAddress!.copyMemory(from: p.baseAddress! + o, byteCount: min(l, tot)) }; t.replace(region: MTLRegionMake2D(0, 0, a, b), mipmapLevel: m, withBytes: z, bytesPerRow: fila); o += (l + 3) & ~3 }; return t } }
  func clave(_ q: Dibujo) -> Int { q.modo + (q.tex >= 0 ? 4 : 0) + (q.recorte ? 8 : 0) + (q.plano ? 16 : 0) + (q.trans ? 32 : 0) + (q.sinNiebla ? 64 : 0) }
  func consts(_ m: Int, _ t: Bool, _ r: Bool, _ p: Bool, _ s: Bool = false) -> MTLFunctionConstantValues { let c = MTLFunctionConstantValues(); var m = Int32(m), t = t, r = r, p = p, s = s; c.setConstantValue(&s, type: .bool, index: 4); c.setConstantValue(&m, type: .int, index: 0); c.setConstantValue(&t, type: .bool, index: 1); c.setConstantValue(&r, type: .bool, index: 2); c.setConstantValue(&p, type: .bool, index: 3); return c }
  func tubo(_ q: Dibujo, _ s: Bool) throws -> MTLRenderPipelineState { let p = MTLRenderPipelineDescriptor(), c = consts(q.modo, q.tex >= 0, q.recorte, q.plano, q.sinNiebla); p.depthAttachmentPixelFormat = .depth32Float; p.vertexFunction = try lib.makeFunction(name: s ? "vSombra" : "vTablero", constantValues: c)
    if !s { p.rasterSampleCount = muestras; p.fragmentFunction = try lib.makeFunction(name: "fTablero", constantValues: c); let a = p.colorAttachments[0]!; a.pixelFormat = Acabado.color; if q.trans { a.isBlendingEnabled = true; a.sourceRGBBlendFactor = .sourceAlpha; a.destinationRGBBlendFactor = .oneMinusSourceAlpha; a.sourceAlphaBlendFactor = .one; a.destinationAlphaBlendFactor = .oneMinusSourceAlpha } }
    return try dev.makeRenderPipelineState(descriptor: p) }

  func pose(_ e: Int, _ t: Double) -> Pose { let p = per[e]; guard let c = p.clips[p.actual] else { return Pose() }; let f = c.dur > 0 ? ((t - p.desde).truncatingRemainder(dividingBy: c.dur)) / c.dur * Double(c.nf) : 0, i = Int(f) % c.nf; return Pose(raiz: p.raiz, c0: UInt32(c.ini + i * p.huesos * 3), c1: UInt32(c.ini + (i + 1) % c.nf * p.huesos * 3), f: Float(f - floor(f))) }
  var planos: [SIMD4<Float>] = [], tri = 0
  func corta() { let m = C.vp.transpose; planos = [m.columns.3 + m.columns.0, m.columns.3 - m.columns.0, m.columns.3 + m.columns.1, m.columns.3 - m.columns.1, m.columns.2].map { $0 / length(SIMD3($0.x, $0.y, $0.z)) } }
  func seVe(_ q: Dibujo) -> Bool { q.bola.w < 0 || planos.allSatisfy { dot($0, SIMD4(q.bola.x, q.bola.y, q.bola.z, 1)) > -q.bola.w } }
  func lejos(_ q: Dibujo) -> Bool { if q.nl == 0 { return false }; if q.esq >= 0 { let p = per[q.esq].raiz.columns.3; return distance(SIMD3(p.x, p.y, p.z), SIMD3(C.ojo.x, C.ojo.y, C.ojo.z)) > 11 }; return q.bola.w >= 0 && distance(SIMD3(q.bola.x, q.bola.y, q.bola.z), SIMD3(C.ojo.x, C.ojo.y, C.ojo.z)) - q.bola.w > 22 }
  func pinta(_ e: MTLRenderCommandEncoder, _ q: Dibujo, _ t: Double, _ menos: Bool = false) {
    if q.modo == 1 { e.setVertexBufferOffset(q.x0 * 64, index: 2) }
    if q.modo == 2 { var p = pose(q.esq, t); e.setVertexBytes(&p, length: MemoryLayout<Pose>.stride, index: 4) }
    let l = (menos && q.nl > 0) || lejos(q); tri += (l ? q.nl : q.n) / 3 * (q.copias ? q.nx : 1); e.drawIndexedPrimitives(type: .triangle, indexCount: l ? q.nl : q.n, indexType: .uint32, indexBuffer: ix, indexBufferOffset: (l ? q.il : q.ini) * 4, instanceCount: q.copias ? q.nx : 1)
  }
  func comun(_ e: MTLRenderCommandEncoder) { comun(e, &C) }
  func comun(_ e: MTLRenderCommandEncoder, _ C: inout Cuadro) { e.setVertexBuffer(v, offset: 0, index: 0); e.setVertexBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); e.setVertexBuffer(xs, offset: 0, index: 2); e.setVertexBuffer(sk, offset: 0, index: 3); e.setVertexBuffer(an, offset: 0, index: 5); e.setFrontFacing(.counterClockwise) }
  func pasaSombra(_ b: MTLCommandBuffer, _ d: MTLTexture, _ vivos: Bool, _ t: Double) { let r = MTLRenderPassDescriptor(); r.depthAttachment.texture = d; r.depthAttachment.loadAction = .clear; r.depthAttachment.storeAction = .store; r.depthAttachment.clearDepth = 1; let e = b.makeRenderCommandEncoder(descriptor: r)!; comun(e); e.setDepthStencilState(prof); e.setDepthBias(2, slopeScale: 2, clamp: 0.01)
    for q in dib where q.sombra && !q.trans && (q.modo == 2) == vivos { e.setRenderPipelineState(somb[q.modo]!); pinta(e, q, t, vivos) }; e.endEncoding() }

  func camaraEn(_ t: Double) -> (SIMD3<Float>, SIMD3<Float>) { // da la vuelta al tablero y baja a ver a los jugadores
    let c = t.truncatingRemainder(dividingBy: 30), k = Float(c < 14 ? 0 : c < 17 ? (c - 14) / 3 : c < 27 ? 1 : 1 - (c - 27) / 3), s = k * k * (3 - 2 * k), a = Float(t * 0.12) + 0.35, b = Float(sin(t * 0.35)) * 0.35
    let lejos = SIMD3<Float>(2 + sin(a) * 31, 21, -2 + cos(a) * 31), cerca = SIMD3<Float>(-9.6 + sin(b) * 8, 3.4, 3.4 + cos(b) * 8); return (lejos + (cerca - lejos) * s, SIMD3<Float>(1, 0, -2) + (SIMD3<Float>(-9.6, 1.7, 3.2) - SIMD3<Float>(1, 0, -2)) * s) }

  func mtkView(_ view: MTKView, drawableSizeWillChange size: CGSize) {}
  func draw(in view: MTKView) {
    sem.wait(); guard let b = cola.makeCommandBuffer() else { sem.signal(); return }; aca.talla(Int(view.drawableSize.width), Int(view.drawableSize.height), muestras); let r = aca.escena()
    let ya = CACurrentMediaTime(), t = ya - t0; let dt = antes > 0 ? min(ya - antes, 0.1) : 1 / 60.0; if antes > 0 { peor = max(peor, ya - antes) } else { desde = ya }; antes = ya; n += 1
    if ya - desde > 5 { let s = String(format: "%.1f cps, peor %.0f ms, gráfica %.1f ms, %.0f MB, %.0fx%.0f, carga %.1f s, calor %d", Double(n) / (ya - desde), peor * 1000, gpu * 1000, memoriaMB(), view.drawableSize.width, view.drawableSize.height, carga, ProcessInfo.processInfo.thermalState.rawValue); Bitacora.di("fluidez " + s); letrero?.text = s; n = 0; peor = 0; desde = ya; gpu = 0 }
    if let m = motor, m.vivo { m.dibuja(view, b, r, dt, t); fin(b, view); return }
    partida.avanza(t); for (i, f) in partida.fig.enumerated() { let e = per.count - 4 + i; per[e].raiz = f.matriz; if per[e].actual != f.clip, per[e].clips[f.clip] != nil { per[e].actual = f.clip; per[e].desde = t } }
    let (o, m) = camara >= 0 ? camaraEn(t + camara) : partida.camara(t), w = Float(view.drawableSize.width / view.drawableSize.height), f = 1 / tan(Float(42) * .pi / 360), ne: Float = 0.3, fa: Float = 400
    let P = simd_float4x4(SIMD4(f / w, 0, 0, 0), SIMD4(0, f, 0, 0), SIMD4(0, 0, fa / (ne - fa), -1), SIMD4(0, 0, ne * fa / (ne - fa), 0)); C.vp = P * mirar(o, m); C.domo = C.vp.inverse; C.ojo = SIMD4(o, 1); C.aj.x = Float(t); corta(); tri = 0
    if !sHecha { pasaSombra(b, sFija, false, t); sHecha = true }; pasaSombra(b, sViva, true, t)
    r.depthAttachment.storeAction = .dontCare; let e = b.makeRenderCommandEncoder(descriptor: r)!; comun(e); e.setFragmentBytes(&C, length: MemoryLayout<Cuadro>.stride, index: 1); e.setFragmentBytes(&mar, length: mar.count * 16, index: 2); e.setFragmentTexture(sFija, index: 1); e.setFragmentTexture(sViva, index: 2)
    var tubo = -1, lado = -1, tx = -2
    func lote(_ q: Dibujo) { let k = clave(q); if k != tubo { e.setRenderPipelineState(tubos[k]!); tubo = k }; if q.lado != lado { e.setCullMode(q.lado == 2 ? .none : q.lado == 1 ? .front : .back); lado = q.lado }; if q.tex >= 0 && q.tex != tx { e.setFragmentTexture(tex[q.tex], index: 0); e.setFragmentSamplerState(sam[q.tex], index: 0); tx = q.tex }; pinta(e, q, t) }
    e.setDepthStencilState(prof); for q in dib where !q.trans && seVe(q) { lote(q) }
    if let g = partida.dadoEn { (partida.flecha ? flecha! : dado!).pinta(e, tubos[1]!, g, v) }; e.setCullMode(.none); lado = 2; e.setRenderPipelineState(tMar); for a in agua { e.drawIndexedPrimitives(type: .triangle, indexCount: a.1, indexType: .uint32, indexBuffer: ix, indexBufferOffset: a.0 * 4) }
    e.setDepthStencilState(profNo); tubo = -1; for q in dib where q.trans && seVe(q) { lote(q) }
    e.endEncoding(); if primero { primero = false; Bitacora.di(String(format: "primera imagen a los %.1f s de abrir; carga %.1f s; %d dibujos; %@", ya - arranque, carga, dib.count, dev.name)) }; fin(b, view)
  }
  func fin(_ b: MTLCommandBuffer, _ view: MTKView) { b.addCompletedHandler { [weak self] c in self?.sem.signal(); let g = c.gpuEndTime - c.gpuStartTime; DispatchQueue.main.async { self?.gpu = max(self?.gpu ?? 0, g) } }
    if let d = view.currentDrawable { aca.remata(b, d.texture); b.present(d) }; b.commit()
  }
}

let arranque = CACurrentMediaTime()
final class Pantalla: UIViewController {
  var pintor: Pintor?
  @objc func izq() { pintor?.partida.mueve(-1) }
  @objc func der() { pintor?.partida.mueve(1) }
  func mandos(_ q: Partida) { let g = GCController.controllers().filter { $0.extendedGamepad != nil }; q.humanos = max(1, min(4, g.count)); for (i, c) in g.prefix(4).enumerated() { c.playerIndex = GCControllerPlayerIndex(rawValue: i) ?? .index1; c.extendedGamepad!.buttonA.pressedChangedHandler = { [weak q] _, _, on in if on { DispatchQueue.main.async { q?.pulsa(i) } } }; let g = c.extendedGamepad!; for (b, d) in [(g.dpad.left, -1), (g.dpad.right, 1), (g.leftThumbstick.left, -1), (g.leftThumbstick.right, 1)] { b.pressedChangedHandler = { [weak q] _, _, on in if on { DispatchQueue.main.async { q?.mueve(d, i) } } } } } }
  override func pressesBegan(_ p: Set<UIPress>, with e: UIPressesEvent?) { if GCController.controllers().contains(where: { let g = $0.extendedGamepad; return g?.buttonA.isPressed == true || g?.dpad.left.isPressed == true || g?.dpad.right.isPressed == true || abs(g?.leftThumbstick.xAxis.value ?? 0) > 0.3 }) { return }; if p.contains(where: { $0.type == .leftArrow }) { izq() } else if p.contains(where: { $0.type == .rightArrow }) { der() } else if p.contains(where: { $0.type == .select || $0.type == .playPause }) { if let z = pintor?.motor, z.vivo { z.entra("tap", 0) } else { pintor?.partida.pulsa() } } else { super.pressesBegan(p, with: e) } }
  override func viewDidLoad() { super.viewDidLoad(); let m = MTKView(frame: view.bounds, device: MTLCreateSystemDefaultDevice()); m.autoresizingMask = [.flexibleWidth, .flexibleHeight]; m.colorPixelFormat = .bgra8Unorm; m.preferredFramesPerSecond = 60; view.addSubview(m)
    let marco = Marcador(frame: view.bounds); view.addSubview(marco)
    let l = UILabel(frame: CGRect(x: 90, y: 24, width: view.bounds.width - 180, height: 30)); l.font = .monospacedDigitSystemFont(ofSize: 20, weight: .semibold); l.textColor = .white; l.shadowColor = .black; l.text = "Kotodama Fiesta Japón · muestra nativa"; view.addSubview(l)
    do { let p = try Pintor(m); p.letrero = l; let a = ProcessInfo.processInfo.arguments; if let i = a.firstIndex(of: "--camara"), i + 1 < a.count { p.camara = Double(a[i + 1]) ?? 0 }; if a.contains("--web") { let z = Motor(p, web: true); p.motor = z; z.vivo = true; marco.isHidden = true; if let i = a.firstIndex(of: "--volcado"), i + 1 < a.count { for (k, t) in a[i + 1].split(separator: ",").enumerated() { DispatchQueue.main.asyncAfter(deadline: .now() + (Double(t) ?? 5)) { z.vuelcaPagina(k + 1) } } }; l.isHidden = true; if let q = z.pagina { let v = UIView(frame: view.bounds); v.isUserInteractionEnabled = false; view.addSubview(v); let e = view.bounds.width / Vista.w; Pincelada.K = min(2.25, e * UIScreen.main.scale); q.lienzo.anchorPoint = .zero; q.lienzo.bounds = CGRect(x: 0, y: 0, width: Vista.w, height: Vista.h); q.lienzo.position = .zero; q.lienzo.transform = CATransform3DMakeScale(e, e, 1); v.layer.addSublayer(q.lienzo) }; z.js.evaluateScript("abre({tablero:true,auto:\(a.contains("--auto"))})") } else { p.partida.marco = marco }; p.partida.auto = a.contains("--auto"); p.partida.directo = a.contains("--carrera"); if let i = a.firstIndex(of: "--dado"), i + 1 < a.count { p.partida.forzado = Int(a[i + 1]) ?? 0 }; Sonido.uno.musica("sensoji"); for (d, k) in [(UISwipeGestureRecognizer.Direction.left, #selector(izq)), (.right, #selector(der))] { let s = UISwipeGestureRecognizer(target: self, action: k); s.direction = d; view.addGestureRecognizer(s) }; mandos(p.partida); for n in [Notification.Name.GCControllerDidConnect, .GCControllerDidDisconnect] { NotificationCenter.default.addObserver(forName: n, object: nil, queue: .main) { [weak self] _ in if let q = self?.pintor?.partida { self?.mandos(q) } } }; if let i = a.firstIndex(of: "--juego"), i + 1 < a.count { let h = HudJuego(frame: view.bounds); view.addSubview(h); let z = Motor(p); z.hud = h; p.motor = z; marco.isHidden = true; let auto = a.contains("--auto"); z.arranca(a[i + 1], zip(["zumian", "inoshishi", "samurai", "kitsune"], ["Zumian", "Inoshishi", "Samurái", "Kitsune"]).enumerated().map { ["pj": $0.element.0, "nombre": $0.element.1, "humano": $0.offset == 0 && !auto] }.prefix(["mochi": 2, "yabusame": 1][a[i + 1]] ?? 4).map { $0 }, es: Locale.preferredLanguages.first?.hasPrefix("en") != true) }; pintor = p; m.delegate = p } catch { Bitacora.di("error \(error)"); l.text = "\(error)" } }
}
@main final class App: UIResponder, UIApplicationDelegate { var window: UIWindow?
  func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool { _ = arranque; a.isIdleTimerDisabled = true; let w = UIWindow(frame: UIScreen.main.bounds); w.rootViewController = Pantalla(); w.makeKeyAndVisible(); window = w; return true } }
