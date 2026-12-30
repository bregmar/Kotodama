// Los sombreadores del juego, traducidos y compilados de antemano: viajan en la app y se preparan en segundo plano al abrirla.
import Foundation
import Metal
import QuartzCore

/// `App/Traducidos.metal` y `App/Traducidos.swift` los escribe `Exportar/sombras.sh`. El sombreador que falte se compila en el momento, como antes.
enum Sombras {
  static func firma(_ s: String) -> String { var h: UInt64 = 0xcbf29ce484222325; for b in s.utf8 { h = (h ^ UInt64(b)) &* 0x100000001b3 }; return String(h, radix: 36) }
  static let cerrojo = NSLock(); static var listos: [String: MTLRenderPipelineState] = [:], empezo = false
  static func listo(_ h: String, _ m: Int) -> MTLRenderPipelineState? { cerrojo.lock(); defer { cerrojo.unlock() }; return listos["\(h)-\(m)"] }
  static func deja(_ k: String, _ t: MTLRenderPipelineState) { cerrojo.lock(); listos[k] = t; cerrojo.unlock() }
  /// Arma los tubos en otro hilo mientras se ve la portada. `propio` arma los del sombreador base; `ajeno`, los traducidos.
  static func precalienta(_ lib: MTLLibrary, _ dev: MTLDevice, propio: @escaping (Int) -> MTLRenderPipelineDescriptor, ajeno: @escaping (MTLFunction, MTLFunction, Int) -> MTLRenderPipelineDescriptor) { if empezo { return }; empezo = true
    DispatchQueue.global(qos: .userInitiated).async { let a = CACurrentMediaTime(); var n = 0, mal = 0
      for x in usos.split(separator: " ") { autoreleasepool { let p = x.split(separator: "-").map(String.init); guard p.count == 2, let m = Int(p[1]) else { return }; var d: MTLRenderPipelineDescriptor?
        if p[0] == "k" { d = propio(m) } else if let v = lib.makeFunction(name: "s\(p[0])::v_"), let f = lib.makeFunction(name: "s\(p[0])::f_") { d = ajeno(v, f, m) }
        if let d = d, let t = try? dev.makeRenderPipelineState(descriptor: d) { deja(String(x), t); n += 1 } else { mal += 1 } } }
      Bitacora.di(String(format: "sombreadores listos: %d en %.2f s, %d sin armar", n, CACurrentMediaTime() - a, mal)) } }
  #if targetEnvironment(simulator)
  static let casa: URL = { let u = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("sombras"); try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true); return u }()
  static func guarda(_ h: String, _ s: String) { Bitacora.di("sombreador nuevo \(h)"); try? s.write(to: casa.appendingPathComponent(h + ".metal"), atomically: true, encoding: .utf8) }
  static func usa(_ h: String, _ m: Int) { let u = casa.appendingPathComponent("\(h)-\(m).uso"); if !FileManager.default.fileExists(atPath: u.path) { try? Data().write(to: u) } }
  #else
  static func guarda(_ h: String, _ s: String) {}
  static func usa(_ h: String, _ m: Int) {}
  #endif
}
