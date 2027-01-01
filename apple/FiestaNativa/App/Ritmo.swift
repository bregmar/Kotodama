// Ritmo: lo que gastó cada cuadro del último minuto, por pantalla. Se ve en la pausa; no sale del aparato.
import QuartzCore

final class Ritmo { static let uno = Ritmo(); static let partes = ["entre cuadros", "todo", "reglas", "matrices", "lista", "resto js", "huesos", "envío", "estilo", "cajas", "pintura", "metal", "espera"]
  static let nombres = ["Menú", "Tablero", "Caminando", "Ruleta", "Ruleta del Destino", "Minijuego", "Ventana", "Carga"]
  let N = 3700, P = Ritmo.partes.count; private var v: [Float], n = 0; var ya = [Double](repeating: 0, count: Ritmo.partes.count), pant = 0, saltos = 0
  // Diferenciar un pulso de lógica sin envío por saturación de un cuadro puntual.
  var repetida = false
  init() { v = [Float](repeating: 0, count: N * (P + 4)) }
  // Intervalos reales por pantalla. Un objetivo de 30 puede ser estable,
  // pero no suma cuadros de 60. Reiniciar cada vez que se vuelca la muestra.
  private struct Ventana {
    var total = 0, puntuales = 0, a60 = 0, graves = 0
    var peor = 0.0
  }
  private var ventanas = Array(repeating: Ventana(), count: Ritmo.nombres.count)
  func cortes() -> String {
    var lineas = [String]()
    for i in ventanas.indices where ventanas[i].total > 0 {
      let f = ventanas[i]
      lineas.append("\(i),\(f.total),\(f.puntuales),\(f.a60),\(f.graves),\(Int((f.peor * 1000).rounded()))")
      ventanas[i] = Ventana()
    }
    return lineas.joined(separator: " ")
  }
  /// Guarda el cuadro que acaba de terminar.
  func cierra(_ t: Double, _ dt: Double, media: Bool) { defer { repetida = false }; if !dt.isFinite || dt > 60 || dt <= 0 { return }
    if ventanas.indices.contains(pant) {
      ventanas[pant].total += 1
      if !repetida && dt <= (media ? 0.040 : 0.020) { ventanas[pant].puntuales += 1 }
      if !repetida && !media && dt <= 0.020 { ventanas[pant].a60 += 1 }
      if dt > 0.250 { ventanas[pant].graves += 1 }
      ventanas[pant].peor = max(ventanas[pant].peor, dt)
    }
    let b = (n % N) * (P + 4); ya[0] = dt; for k in 0..<P { v[b + k] = Float(ya[k] * 1000) }; v[b + P] = Float(pant); v[b + P + 1] = Float(t - arranque); v[b + P + 2] = media ? 40 : 20; v[b + P + 3] = repetida ? 1 : 0; n += 1 }
  private func filas(_ seg: Double) -> [Int] { let d = Float(CACurrentMediaTime() - arranque - seg); return (max(0, n - N)..<n).map { ($0 % N) * (P + 4) }.filter { v[$0 + P + 1] >= d } }
  private func corte(_ x: [Float], _ q: Double) -> Float { x.isEmpty ? 0 : x[min(x.count - 1, Int(Double(x.count) * q))] }
  /// Para la pausa: cuadros por segundo y peor cuadro de cada pantalla en el último minuto.
  func linea(_ en: Bool) -> String {
    let F = filas(60)
    let grupos = [([1, 2], en ? "Board" : "Tablero"), ([3, 4], en ? "Wheel" : "Ruleta"), ([5], en ? "Minigame" : "Minijuego")]
    return grupos.compactMap { c, t -> String? in
      var enviados = 0, n = 0, total: Float = 0, pico: Float = 0, tramo: Float = 0
      for b in F {
        guard c.contains(Int(v[b + P])) else { tramo = 0; continue }
        n += 1
        total += v[b]
        tramo += v[b]
        pico = max(pico, tramo)
        if v[b + P + 3] == 0 { enviados += 1; tramo = 0 }
      }
      guard n >= 20 else { return nil }
      let fps = 1000 * Float(enviados) / max(1, total)
      return pico < 1000 ? String(format: "%@ %.0f fps · %.0f ms", t, fps, pico)
                         : String(format: "%@ %.0f fps · %.1f s", t, fps, pico / 1000)
    }.joined(separator: "   |   ")
  }
  /// Para medir: mediana, 95 % y peor de cada parte.
  func tabla(_ seg: Double) -> [String] {
    let F = filas(seg)
    return Ritmo.nombres.indices.compactMap { p -> String? in
      let G = F.filter { Int(v[$0 + P]) == p }
      guard G.count >= 10 else { return nil }
      let tarde = G.filter { v[$0 + P + 3] > 0 || v[$0] > v[$0 + P + 2] }.count
      let repetidas = G.filter { v[$0 + P + 3] > 0 }.count
      let partes = (0..<P).map { k -> String in
        let x = G.map { v[$0 + k] }.sorted()
        return String(format: "%@ %.1f/%.1f/%.0f", Ritmo.partes[k], corte(x, 0.5), corte(x, 0.95), x.last!)
      }
      return "ritmo \(Ritmo.nombres[p]) (\(G.count) cuadros, \(tarde) tarde) " + partes.joined(separator: " · ") + " · repetidas \(repetidas)"
    }
  }
}
