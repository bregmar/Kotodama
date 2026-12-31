import Foundation
#if !HERMES
import JavaScriptCore
#endif
import simd

// Mapa del tablero visto desde abajo: la web lo dibuja en una textura y la lee; aquí se rellena directo en memoria.
enum Abajo {
  static var hondo = [Float](), lado = 0
  static func limpia(_ n: Int) { lado = n; hondo = [Float](repeating: 1, count: n * n) }
  static func malla(_ f: UnsafeMutablePointer<UInt8>, _ suelo: UnsafeMutablePointer<UInt8>?, _ p: UnsafePointer<Float>, _ np: Int, _ ix: UnsafeRawPointer?, _ ancho: Int, _ de: Int, _ n: Int, _ M: simd_float4x4, _ b: [Float]) {
    let N = lado, F = Float(N), y0 = b[4], r = b[5]
    var v = [SIMD3<Float>](repeating: .zero, count: np)
    for i in 0..<np { let w = M * SIMD4(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], 1); v[i] = SIMD3((w.x - b[0]) / b[2] * F - 0.5, (w.z - b[1]) / b[3] * F - 0.5, w.y) }
    func k(_ i: Int) -> Int { guard let q = ix else { return i }; return ancho == 4 ? Int(q.assumingMemoryBound(to: UInt32.self)[i]) : ancho == 2 ? Int(q.assumingMemoryBound(to: UInt16.self)[i]) : Int(q.assumingMemoryBound(to: UInt8.self)[i]) }
    hondo.withUnsafeMutableBufferPointer { z in
      var t = de
      while t + 2 < de + n {
        let i = k(t), j = k(t + 1), l = k(t + 2); t += 3
        guard i < np, j < np, l < np else { continue }
        let A = v[i], B = v[j], C = v[l], d = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x)
        guard d.isFinite, abs(d) > 1e-9 else { continue }
        let xa = max(0, min(A.x, B.x, C.x).rounded(.up)), xb = min(F - 1, max(A.x, B.x, C.x).rounded(.down)), ya = max(0, min(A.y, B.y, C.y).rounded(.up)), yb = min(F - 1, max(A.y, B.y, C.y).rounded(.down))
        guard xa <= xb, ya <= yb else { continue }
        for y in Int(ya)...Int(yb) { let Y = Float(y)
          for x in Int(xa)...Int(xb) { let X = Float(x)
            let u = ((C.x - B.x) * (Y - B.y) - (C.y - B.y) * (X - B.x)) / d, w = ((A.x - C.x) * (Y - C.y) - (A.y - C.y) * (X - C.x)) / d, q = 1 - u - w
            if u < 0 || w < 0 || q < 0 { continue }
            let h = u * A.z + w * B.z + q * C.z, c = max(0, min(1, (h - y0) / r)), o = y * N + x
            if c > z[o] { continue }
            if let s = suelo { let R = Float(s[o * 4]), g = R >= 255 ? -1e4 : y0 + (R + Float(s[o * 4 + 1]) / 255) / 255 * r; if h < g - 0.04 || h > g + 1.6 { continue } }
            z[o] = c; let e = min(c, 0.9999) * 255, a = e.rounded(.down); f[o * 4] = UInt8(a); f[o * 4 + 1] = UInt8((e - a) * 255 + 0.5); f[o * 4 + 2] = 0; f[o * 4 + 3] = 255 } } } } }
}
extension Motor {
  func puenteAbajo() {
    let li: @convention(block) (Int) -> Void = { Abajo.limpia($0) }; pon("nAbajoLimpia", li)
    // destino, suelo, posiciones, índice, [desde, cuántos], matriz de la malla, matrices de las copias, cuántas copias, [x, z, ancho, largo, y0, alto]
    let ma: @convention(block) (JSValue, JSValue, JSValue, JSValue, [Int], JSValue, JSValue, Int, [Double]) -> Void = { [unowned self] f, s, p, i, g, m, c, n, b in
      guard let (fp, fn) = bytes(f), fn >= Abajo.lado * Abajo.lado * 4, let (pp, pn) = bytes(p), let (mp, mn) = bytes(m), mn >= 64, b.count == 6, g.count == 2 else { return }
      let I = bytes(i), np = pn / 12, ancho = Int(i.isObject ? i.objectForKeyedSubscript("BYTES_PER_ELEMENT").toInt32() : 0), tope = I.map { $0.1 / max(1, ancho) } ?? np
      let W = mp.loadUnaligned(as: simd_float4x4.self), C = bytes(c), v = b.map { Float($0) }, sp = bytes(s)?.0.assumingMemoryBound(to: UInt8.self), cu = max(0, min(g[1], tope - g[0]))
      for k in 0..<n { let M = C.map { $0.1 >= (k + 1) * 64 ? W * $0.0.loadUnaligned(fromByteOffset: k * 64, as: simd_float4x4.self) : W } ?? W
        Abajo.malla(fp.assumingMemoryBound(to: UInt8.self), sp, pp.assumingMemoryBound(to: Float.self), np, I.map { UnsafeRawPointer($0.0) }, ancho, g[0], cu, M, v) } }
    pon("nAbajo", ma) }
}
