// Ajustes de medición: la app relee Library/Caches/ajustes.json una vez por segundo. Se copia desde la Mac (Exportar/ajusta.sh), sin volver a firmar.
import Metal
import QuartzCore

struct Ajustes: Codable { var nivel: Int?, escala: Double?, muestras: Int?, sombras: Bool?, escena: Bool?, efectos: Bool?, interfaz: Bool?, medir: Bool?, capas: Bool?, sellos: Bool?, tapado: Bool?
  static var ya = Ajustes(), visto = 0.0, fecha: Date?, crudo = Data(); static let url = Bitacora.url.deletingLastPathComponent().appendingPathComponent("ajustes.json")
  /// Devuelve true si el archivo cambió.
  static func lee() -> Bool {
    #if TIENDA
    return false
    #else
    return relee()
    #endif
  }
  private static func relee() -> Bool { let t = CACurrentMediaTime(); if t - visto < 1 { return false }; visto = t; guard let d = try? Data(contentsOf: url) else { if crudo.isEmpty { return false }; crudo = Data(); ya = Ajustes(); Bitacora.di("ajustes: ninguno"); return true }
    if d == crudo { return false }; crudo = d; guard let a = try? JSONDecoder().decode(Ajustes.self, from: d) else { Bitacora.di("ajustes: no se entienden"); return false }; ya = a; Bitacora.di("ajustes: " + (String(data: d, encoding: .utf8) ?? "").trimmingCharacters(in: .whitespacesAndNewlines)); return true }
}

/// Tiempo de gráfica por pasada: cada una va en su propio lote. Solo con "medir".
final class Medidor { static let uno = Medidor(); private var s: [String: (Int, Double, Double)] = [:]; private let c = NSLock()
  func suma(_ k: String, _ t: Double) { c.lock(); let v = s[k] ?? (0, 0, 0); s[k] = (v.0 + 1, v.1 + t, max(v.2, t)); c.unlock() }
  func lote(_ q: MTLCommandQueue, _ k: String) -> MTLCommandBuffer? { guard let b = q.makeCommandBuffer() else { return nil }; b.addCompletedHandler { [weak self] x in self?.suma(k, x.gpuEndTime - x.gpuStartTime) }; return b }
  func resumen() -> String? { c.lock(); defer { s = [:]; c.unlock() }; return s.isEmpty ? nil : "pasadas (media/peor ms): " + s.sorted { $0.value.1 > $1.value.1 }.map { String(format: "%@ %.1f/%.1f", $0.key, $0.value.1 / Double($0.value.0) * 1000, $0.value.2 * 1000) }.joined(separator: " · ") }
}

/// Inventario de lo que la gráfica junta en cada cuadro: tamaño visible, memoria de imágenes y capas que obligan a un pase aparte.
enum Inventario { static func di(_ r: CALayer) { var n = 0, px = 0.0, mem = 0.0, aparte: [(Double, String)] = [], gordas: [(Double, String)] = [], grandes: [(Double, String)] = []; let v = CGRect(x: 0, y: 0, width: 1280, height: 720)
    func ve(_ c: CALayer, _ op: Float) { if c.isHidden || c.opacity * op < 0.004 || Double(c.bounds.width) < 0 { return }; let p = c.presentation() ?? c; if p.opacity * op < 0.004 { return }; n += 1; let q = c.convert(c.bounds, to: r).intersection(v), a = q.isNull ? 0 : Double(q.width * q.height) / Double(v.width * v.height); let im = c.contents.flatMap { CFGetTypeID($0 as CFTypeRef) == CGImage.typeID ? ($0 as! CGImage) : nil }; let nom = c.name ?? (c.superlayer?.name).map { $0 + "/" } ?? "?"
      if let i = im { let m = Double(i.width * i.height * 4) / 1048576; mem += m; if m > 4 { gordas.append((m, "\(nom) \(i.width)x\(i.height)")) } }; if im != nil || c.backgroundColor != nil || c is CAMetalLayer { px += a; if a > 0.15 { grandes.append((a, nom)) } }
      var w = ""; if c.mask != nil { w += "máscara " }; if c.masksToBounds && c.cornerRadius > 0 && !(c.sublayers ?? []).isEmpty { w += "recorte redondo " }; if p.opacity < 0.999 && !(c.sublayers ?? []).isEmpty { w += "opacidad de grupo " }; if c.shadowOpacity > 0 { w += "sombra " }; if !(c.filters ?? []).isEmpty || c.compositingFilter != nil { w += "filtro " }; if c.shouldRasterize { w += "horneada " }; if !w.isEmpty { aparte.append((a, nom + " " + w)) }
      for s in c.sublayers ?? [] { ve(s, p.opacity * op) } }
    ve(r, 1); Bitacora.di(String(format: "capas: %d, pintan %.1f pantallas, imágenes %.0f MB, %d pases aparte que suman %.1f pantallas", n, px, mem, aparte.count, aparte.reduce(0) { $0 + $1.0 })); Bitacora.di("aparte: " + aparte.sorted { $0.0 > $1.0 }.prefix(14).map { String(format: "%.2f %@", $0.0, $0.1) }.joined(separator: " | ")); Bitacora.di("grandes: " + grandes.sorted { $0.0 > $1.0 }.prefix(30).map { String(format: "%.2f %@", $0.0, $0.1) }.joined(separator: " | ")); Bitacora.di("gordas: " + gordas.sorted { $0.0 > $1.0 }.prefix(10).map { String(format: "%.0f MB %@", $0.0, $0.1) }.joined(separator: " | ")) }
}
