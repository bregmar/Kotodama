// Ajustes de medición: la app relee Library/Caches/ajustes.json una vez por segundo. Se copia desde la Mac (Exportar/ajusta.sh), sin volver a firmar.
import Metal
import QuartzCore

struct Ajustes: Codable { var nivel: Int?, escala: Double?, muestras: Int?, sombras: Bool?, escena: Bool?, efectos: Bool?, interfaz: Bool?, medir: Bool?
  static var ya = Ajustes(), visto = 0.0, fecha: Date?, crudo = Data(); static let url = Bitacora.url.deletingLastPathComponent().appendingPathComponent("ajustes.json")
  /// Devuelve true si el archivo cambió.
  static func lee() -> Bool { let t = CACurrentMediaTime(); if t - visto < 1 { return false }; visto = t; guard let d = try? Data(contentsOf: url) else { if crudo.isEmpty { return false }; crudo = Data(); ya = Ajustes(); Bitacora.di("ajustes: ninguno"); return true }
    if d == crudo { return false }; crudo = d; guard let a = try? JSONDecoder().decode(Ajustes.self, from: d) else { Bitacora.di("ajustes: no se entienden"); return false }; ya = a; Bitacora.di("ajustes: " + (String(data: d, encoding: .utf8) ?? "").trimmingCharacters(in: .whitespacesAndNewlines)); return true }
}

/// Tiempo de gráfica por pasada: cada una va en su propio lote. Solo con "medir".
final class Medidor { static let uno = Medidor(); private var s: [String: (Int, Double, Double)] = [:]; private let c = NSLock()
  func suma(_ k: String, _ t: Double) { c.lock(); let v = s[k] ?? (0, 0, 0); s[k] = (v.0 + 1, v.1 + t, max(v.2, t)); c.unlock() }
  func lote(_ q: MTLCommandQueue, _ k: String) -> MTLCommandBuffer? { guard let b = q.makeCommandBuffer() else { return nil }; b.addCompletedHandler { [weak self] x in self?.suma(k, x.gpuEndTime - x.gpuStartTime) }; return b }
  func resumen() -> String? { c.lock(); defer { s = [:]; c.unlock() }; return s.isEmpty ? nil : "pasadas (media/peor ms): " + s.sorted { $0.value.1 > $1.value.1 }.map { String(format: "%@ %.1f/%.1f", $0.key, $0.value.1 / Double($0.value.0) * 1000, $0.value.2 * 1000) }.joined(separator: " · ") }
}
