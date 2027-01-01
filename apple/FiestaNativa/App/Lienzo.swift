// Lienzo 2D de los minijuegos: ejecuta con CoreGraphics las órdenes que anotó su código original (nav.js).
import UIKit

final class Lienzo {
  struct Estado { var relleno: Any = UIColor.black.cgColor, trazo: Any = UIColor.black.cgColor, fuente = UIFont.systemFont(ofSize: 10), alinea = "start", base = "alphabetic", ancho: CGFloat = 1, sc: CGColor?, sb: CGFloat = 0, sx: CGFloat = 0, sy: CGFloat = 0, borra: CGFloat = 0 }
  static var archivos: [Int: URL] = [:]; static func de(_ i: Int) -> Lienzo? { if let l = todos[i] { return l }; guard let f = archivos[i], let q = Dibujos.fuente(f) else { return nil }; let l = Lienzo(q.width, q.height); l.g.saveGState(); l.g.scaleBy(x: 1, y: -1); l.g.draw(q, in: CGRect(x: 0, y: -l.h, width: l.w, height: l.h)); l.g.restoreGState(); todos[i] = l; return l }
  static var todos: [Int: Lienzo] = [:]; let w: Int, h: Int, g: CGContext; var e = Estado(), pila: [Estado] = [], camino = CGMutablePath()
  init(_ w: Int, _ h: Int) { self.w = max(1, min(4096, w)); self.h = max(1, min(4096, h)); g = CGContext(data: nil, width: self.w, height: self.h, bitsPerComponent: 8, bytesPerRow: self.w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!; g.translateBy(x: 0, y: CGFloat(self.h)); g.scaleBy(x: 1, y: -1); base0 = g.ctm }
  // Reutilizar la instantánea cuando varios jugadores dibujan el mismo
  // fondo. La copia nunca sobrevive a una modificación del origen.
  private var original: CGImage?
  func modificando() { original = nil }
  private func fuentePara(_ destino: Lienzo) -> CGImage? {
    if self === destino { return g.makeImage() }
    if original == nil { original = g.makeImage() }
    return original
  }
  let base0: CGAffineTransform
  /// Las fotos grandes ya están en la gráfica: suelta su copia descomprimida. Si hacen falta otra vez, `de` las lee del archivo.
  static func aligera() {
    // Entre escenas se pueden reconstruir las instantáneas desde el
    // contexto. Las fotos con archivo también tienen su propio respaldo.
    for l in todos.values { l.original = nil }
    for i in archivos.keys { if let l = todos[i], l.w * l.h > 250_000 { todos[i] = nil } }
  }
  func imagen(_ i: CGImage) { modificando(); g.saveGState(); g.concatenate(g.ctm.inverted()); g.draw(i, in: CGRect(x: 0, y: 0, width: w, height: h)); g.restoreGState() }
  /// Para la tarjeta gráfica el color va multiplicado por su transparencia en luz lineal; CoreGraphics lo multiplica en sRGB y los tonos translúcidos salían oscuros.
  static let aLineal: [UInt8] = { var t = [UInt8](repeating: 0, count: 65536)
    func abre(_ s: Double) -> Double { if s <= 0.04045 { return s / 12.92 }; return pow((s + 0.055) / 1.055, 2.4) }
    func cierra(_ l: Double) -> Double { if l <= 0.0031308 { return l * 12.92 }; return 1.055 * pow(l, 1 / 2.4) - 0.055 }
    for a in 1..<256 { let k = Double(a) / 255; for c in 0..<256 { let s: Double = min(1, Double(c) / Double(a)); let v: Double = cierra(abre(s) * k) * 255 + 0.5; t[a * 256 + c] = UInt8(min(255, v)) } }; return t }()
  /// La conversión sólo modifica la franja temporal, nunca el lienzo original.
  /// Dejar las texturas totalmente opacas o recortadas en el camino directo.
  final class Franjas {
    private var copia = [UInt8]()
    func entrega(_ d: UnsafeRawPointer, _ w: Int, _ h: Int, _ fila: Int,
                 _ usa: (Int, Int, UnsafeRawPointer) -> Void) {
      let p = d.assumingMemoryBound(to: UInt8.self)
      var primera = 0
      busca: while primera < h {
        let r = p + primera * fila
        for x in 0..<w {
          let a = r[x * 4 + 3]
          if a != 255 && a != 0 { break busca }
        }
        primera += 1
      }
      if primera == h { usa(0, h, d); return }
      // Como máximo 256 KiB por motor, incluso con un lienzo de 4096 × 4096.
      let alto = min(h, max(1, 262144 / fila))
      if copia.count < alto * fila { copia = [UInt8](repeating: 0, count: alto * fila) }
      Lienzo.aLineal.withUnsafeBufferPointer { tabla in
        copia.withUnsafeMutableBufferPointer { q in
          guard let dest = q.baseAddress else { return }
          var y = 0
          while y < h {
            let n = min(alto, h - y), inicio = y * fila
            if y + n <= primera {
              usa(y, n, d.advanced(by: inicio))
            } else {
              memcpy(dest, p + inicio, n * fila)
              for j in max(0, primera - y)..<n {
                for x in 0..<w {
                  let i = j * fila + x * 4, a = Int(q[i + 3])
                  if a == 255 || a == 0 { continue }
                  q[i] = tabla[a * 256 + Int(q[i])]
                  q[i + 1] = tabla[a * 256 + Int(q[i + 1])]
                  q[i + 2] = tabla[a * 256 + Int(q[i + 2])]
                }
              }
              usa(y, n, UnsafeRawPointer(dest))
            }
            y += n
          }
        }
      }
    }
  }
  static var colores: [String: CGColor] = [:]; static let nombres: [String: String] = ["white": "#fff", "black": "#000", "red": "#f00", "gold": "#ffd700", "transparent": "#0000", "none": "#0000", "orange": "#ffa500", "yellow": "#ff0", "green": "#008000", "blue": "#00f", "gray": "#808080", "pink": "#ffc0cb"]
  static func color(_ s: String) -> CGColor { if let c = colores[s] { return c }; var t = s.trimmingCharacters(in: .whitespaces).lowercased(); t = nombres[t] ?? t; var r: CGFloat = 0, v: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 1
    if t.hasPrefix("#") { var x = String(t.dropFirst()); if x.count < 6 { x = x.map { "\($0)\($0)" }.joined() }; if x.count == 6 { x += "ff" }; let n = UInt64(x, radix: 16) ?? 255; r = CGFloat(n >> 24 & 255) / 255; v = CGFloat(n >> 16 & 255) / 255; b = CGFloat(n >> 8 & 255) / 255; a = CGFloat(n & 255) / 255 }
    else if let i = t.firstIndex(of: "(") { let p = t[t.index(after: i)...].split(whereSeparator: { ",/ )".contains($0) }).map { q -> CGFloat in q.hasSuffix("%") ? CGFloat(Double(q.dropLast()) ?? 0) / 100 : CGFloat(Double(q.replacingOccurrences(of: "deg", with: "")) ?? 0) }
      if p.count >= 3 { if p.count > 3 { a = p[3] }; if t.hasPrefix("hsl") { let s = p[1], l = p[2], c = (1 - abs(2 * l - 1)) * s, hh = (p[0].truncatingRemainder(dividingBy: 360) + 360).truncatingRemainder(dividingBy: 360) / 60, x = c * (1 - abs(hh.truncatingRemainder(dividingBy: 2) - 1)), m = l - c / 2; let q: (CGFloat, CGFloat, CGFloat) = hh < 1 ? (c, x, 0) : hh < 2 ? (x, c, 0) : hh < 3 ? (0, c, x) : hh < 4 ? (0, x, c) : hh < 5 ? (x, 0, c) : (c, 0, x); r = q.0 + m; v = q.1 + m; b = q.2 + m } else { r = p[0] / 255; v = p[1] / 255; b = p[2] / 255 } } }
    let c = CGColor(srgbRed: r, green: v, blue: b, alpha: a); if colores.count < 4000 { colores[s] = c }; return c }
  static func fuente(_ s: String) -> UIFont { let p = s.components(separatedBy: "px"), t = CGFloat(Double(p[0].split(separator: " ").last ?? "10") ?? 10), n = p[0].split(separator: " ").compactMap { Int($0) }.first { $0 >= 100 } ?? (s.contains("bold") ? 700 : 400), fam = p.count > 1 ? p[1].lowercased() : ""
    if fam.contains("mincho") || fam.contains("serif") && !fam.contains("sans") { return UIFont(name: n >= 600 ? "HiraMinProN-W6" : "HiraMinProN-W3", size: t) ?? .systemFont(ofSize: t, weight: .bold) }; return .systemFont(ofSize: t, weight: n >= 800 ? .black : n >= 600 ? .bold : .regular) }
  static func negra(_ f: UIFont) -> Bool { let r = f.fontDescriptor.object(forKey: .traits) as? [UIFontDescriptor.TraitKey: Any]; return ((r?[.weight] as? NSNumber)?.doubleValue ?? 0) > 0.5 && !f.fontName.contains("Hira") }
  static func mide(_ f: String, _ t: String) -> Double { Double((t.enLetra as NSString).size(withAttributes: [.font: fuente(f)]).width) }
  final class Deg { let g: [CGFloat], c: CGGradient; init(_ g: [CGFloat], _ c: CGGradient) { self.g = g; self.c = c } }
  private func sombra(_ si: Bool) { if si, e.sb > 0 || e.sx != 0 || e.sy != 0, let c = e.sc, c.alpha > 0 { g.setShadow(offset: CGSize(width: e.sx, height: -e.sy), blur: e.sb, color: c) } else { g.setShadow(offset: .zero, blur: 0, color: nil) } }
  private func llena(_ q: Any, _ camino: CGPath, _ par: Bool, trazo: Bool) { sombra(true); defer { sombra(false) }
    if e.borra > 0, !trazo, CFGetTypeID(q as CFTypeRef) == CGColor.typeID { let L = CGFloat(w) * 4 + 1000, m = g.ctm.inverted(), v = CGSize(width: -L, height: 0).applying(CGAffineTransform(a: m.a, b: m.b, c: m.c, d: m.d, tx: 0, ty: 0)); g.saveGState(); g.setShadow(offset: CGSize(width: L, height: 0), blur: e.borra * 2, color: (q as! CGColor)); g.translateBy(x: v.width, y: v.height); g.addPath(camino); g.setFillColor(CGColor(srgbRed: 0, green: 0, blue: 0, alpha: 1)); g.fillPath(using: par ? .evenOdd : .winding); g.restoreGState(); return }
    if CFGetTypeID(q as CFTypeRef) == CGColor.typeID { let c = q as! CGColor; g.addPath(camino); if trazo { g.setStrokeColor(c); g.strokePath() } else { g.setFillColor(c); g.fillPath(using: par ? .evenOdd : .winding) }; return }
    g.saveGState(); g.addPath(camino); if trazo { g.replacePathWithStrokedPath() }; g.clip(using: par ? .evenOdd : .winding); let o: CGGradientDrawingOptions = [.drawsBeforeStartLocation, .drawsAfterEndLocation]
    if let d = q as? Deg { let p = d.g; if p[0] == 0 { g.drawLinearGradient(d.c, start: CGPoint(x: p[1], y: p[2]), end: CGPoint(x: p[3], y: p[4]), options: o) } else if p[0] == 1 { g.drawRadialGradient(d.c, startCenter: CGPoint(x: p[1], y: p[2]), startRadius: p[3], endCenter: CGPoint(x: p[4], y: p[5]), endRadius: p[6], options: o) } }
    else if let l = q as? Lienzo, let im = l.fuentePara(self) { g.translateBy(x: 0, y: CGFloat(l.h)); g.scaleBy(x: 1, y: -1); g.draw(im, in: CGRect(x: 0, y: 0, width: l.w, height: l.h), byTiling: true) }; g.restoreGState() }
  private func estilo(_ a: ArraySlice<Any>) -> Any { let f = a.first!; if let s = f as? String, s != "g" && s != "p" { return Self.color(s) }
    if (f as? String) == "g" { let v = (a[a.startIndex + 1] as? [Any] ?? []).map { CGFloat(($0 as? NSNumber)?.doubleValue ?? 0) } + [CGFloat](repeating: 0, count: 7), s = (a[a.startIndex + 2] as? [Any] ?? []).compactMap { $0 as? [Any] }.filter { $0.count > 1 }; let c = s.map { Self.color($0[1] as? String ?? "#000") } as CFArray, l = s.map { CGFloat(($0[0] as? NSNumber)?.doubleValue ?? 0) }; if let d = CGGradient(colorsSpace: CGColorSpace(name: CGColorSpace.sRGB), colors: c, locations: l) { return Deg(v, d) } }
    if (f as? String) == "p", let l = Self.de((a[a.startIndex + 1] as? NSNumber)?.intValue ?? 0) { return l }; return UIColor.black.cgColor }
  private func texto(_ t: String, _ x: CGFloat, _ y: CGFloat, _ trazo: Bool, _ tope: CGFloat?) { let q = trazo ? e.trazo : e.relleno, c: UIColor = CFGetTypeID(q as CFTypeRef) == CGColor.typeID ? UIColor(cgColor: q as! CGColor) : .white; var at: [NSAttributedString.Key: Any] = [.font: e.fuente, .foregroundColor: c]; if trazo { at[.strokeColor] = c; at[.strokeWidth] = e.ancho / e.fuente.pointSize * 100 }
    let s = NSMutableAttributedString(string: t.enLetra, attributes: at), z = s.size()
    // Las letras japonesas más gruesas de la web (900) no existen en tvOS: se engordan con un borde del mismo color.
    if !trazo, Self.negra(e.fuente) { var i = 0; for u in s.string.utf16 { if u >= 0x3040 && u <= 0x9FFF { s.addAttributes([.strokeColor: c, .strokeWidth: -5], range: NSRange(location: i, length: 1)) }; i += 1 } }
    var k: CGFloat = 1; if let m = tope, z.width > m { k = m / z.width }; let dx = e.alinea == "center" ? z.width * k / 2 : e.alinea == "right" || e.alinea == "end" ? z.width * k : 0; let dy = e.base == "middle" ? z.height / 2 : e.base == "top" || e.base == "hanging" ? 0 : e.base == "bottom" ? z.height : e.fuente.ascender
    sombra(true); UIGraphicsPushContext(g); g.saveGState(); g.translateBy(x: x - dx, y: y - dy); g.scaleBy(x: k, y: 1); s.draw(at: .zero); g.restoreGState(); UIGraphicsPopContext(); sombra(false) }
  static var textos: [String] = [], tintas: [Int: CGColor] = [:]
  func pinta(_ P: UnsafePointer<Double>, _ total: Int, _ X: [Any]) { modificando(); var i = 0
    while i + 1 < total { let k = Int(P[i]), n = Int(P[i + 1]), b = i + 2, m = max(0, min(n, total - b)); i += 2 + n
      func f(_ j: Int) -> CGFloat { j < m && P[b + j] < 1e14 ? CGFloat(P[b + j]) : 0 }
      func cosa(_ j: Int) -> Any { let v = P[b + j]; if v >= 2e15 { let q = Int(v - 2e15); return q < X.count ? X[q] : 0 }; if v >= 1e15 { let q = Int(v - 1e15); return q < Self.textos.count ? Self.textos[q] : "" }; return NSNumber(value: v) }
      func s(_ j: Int) -> String { j < m ? "\(cosa(j))" : "" }; func p(_ j: Int) -> CGPoint { CGPoint(x: f(j), y: f(j + 1)) }
      func tinta() -> Any { if m == 1, P[b] >= 1e15, P[b] < 2e15 { let q = Int(P[b] - 1e15); if let c = Self.tintas[q] { return c }; let c = Self.color(s(0)); Self.tintas[q] = c; return c }; return m > 0 ? estilo((0..<m).map(cosa)[...]) : UIColor.black.cgColor }
      func T() -> CGAffineTransform { g.ctm.concatenating(base0.inverted()) } // el camino se guarda en coordenadas del lienzo, como en la web
      func arco(_ x: CGFloat, _ y: CGFloat, _ rx: CGFloat, _ ry: CGFloat, _ ro: CGFloat, _ i0: CGFloat, _ f0: CGFloat, _ anti: Bool) { var m = T(); m = CGAffineTransform(scaleX: 1, y: ry / max(rx, 1e-6)).concatenating(CGAffineTransform(rotationAngle: ro)).concatenating(CGAffineTransform(translationX: x, y: y)).concatenating(m); let t = f0 - i0; if abs(t) >= 2 * .pi { camino.addRelativeArc(center: .zero, radius: max(0, rx), startAngle: i0, delta: 2 * .pi, transform: m) } else { camino.addArc(center: .zero, radius: max(0, rx), startAngle: i0, endAngle: f0, clockwise: anti, transform: m) } }
      func usa(_ b: () -> Void) { g.saveGState(); b(); g.restoreGState() }
      func local() -> CGPath { var m = T().inverted(); return camino.copy(using: &m) ?? camino }
      switch k {
      case 1: if e.borra == 0, CFGetTypeID(e.relleno as CFTypeRef) == CGColor.typeID { sombra(true); g.setFillColor(e.relleno as! CGColor); g.fill(CGRect(x: f(0), y: f(1), width: f(2), height: f(3))); sombra(false) } else { llena(e.relleno, CGPath(rect: CGRect(x: f(0), y: f(1), width: f(2), height: f(3)), transform: nil), false, trazo: false) }
      case 2: llena(e.trazo, CGPath(rect: CGRect(x: f(0), y: f(1), width: f(2), height: f(3)), transform: nil), false, trazo: true)
      case 3: g.clear(CGRect(x: f(0), y: f(1), width: f(2), height: f(3)))
      case 4: camino = CGMutablePath()
      case 5: camino.move(to: p(0), transform: T())
      case 6: if camino.isEmpty { camino.move(to: p(0), transform: T()) } else { camino.addLine(to: p(0), transform: T()) }
      case 7: arco(f(0), f(1), f(2), f(2), 0, f(3), f(4), m > 5 && f(5) != 0)
      case 8: arco(f(0), f(1), f(2), f(3), f(4), f(5), f(6), m > 7 && f(7) != 0)
      case 9: if camino.isEmpty { camino.move(to: p(0), transform: T()) }; camino.addQuadCurve(to: p(2), control: p(0), transform: T())
      case 10: if camino.isEmpty { camino.move(to: p(0), transform: T()) }; camino.addCurve(to: p(4), control1: p(0), control2: p(2), transform: T())
      case 11: if !camino.isEmpty { camino.closeSubpath() }
      case 12: camino.addRect(CGRect(x: f(0), y: f(1), width: f(2), height: f(3)), transform: T())
      case 13: let r = CGRect(x: f(0), y: f(1), width: f(2), height: f(3)).standardized, q = min(f(4), r.width / 2, r.height / 2); camino.addRoundedRect(in: r, cornerWidth: max(0, q), cornerHeight: max(0, q), transform: T())
      case 14: llena(e.relleno, local(), s(0) == "evenodd", trazo: false)
      case 15: llena(e.trazo, local(), false, trazo: true)
      case 16: g.addPath(local()); g.clip()
      case 17: g.saveGState(); pila.append(e)
      case 18: if let x = pila.popLast() { g.restoreGState(); e = x }
      case 19: g.translateBy(x: f(0), y: f(1))
      case 20: g.rotate(by: f(0))
      case 21: g.scaleBy(x: f(0), y: f(1))
      case 22: g.concatenate(CGAffineTransform(a: f(0), b: f(1), c: f(2), d: f(3), tx: f(4), ty: f(5)))
      case 23, 29: g.concatenate(T().inverted()); if k == 23 && n >= 6 { g.concatenate(CGAffineTransform(a: f(0), b: f(1), c: f(2), d: f(3), tx: f(4), ty: f(5))) }
      case 24, 25: texto(s(0), f(1), f(2), k == 25, m > 3 ? f(3) : nil)
      case 26: g.setLineDash(phase: 0, lengths: m == 0 ? [] : (0..<m).map { f($0) })
      case 27: if let l = Self.de(Int(f(0))), var im = l.fuentePara(self) { var d = CGRect(x: f(1), y: f(2), width: m >= 5 ? f(3) : CGFloat(l.w), height: m >= 5 ? f(4) : CGFloat(l.h)); if m >= 9 { if let c = im.cropping(to: CGRect(x: f(1), y: f(2), width: f(3), height: f(4))) { im = c }; d = CGRect(x: f(5), y: f(6), width: f(7), height: f(8)) }; usa { g.translateBy(x: d.minX, y: d.maxY); g.scaleBy(x: 1, y: -1); g.draw(im, in: CGRect(origin: .zero, size: d.size)) } }
      case 28: camino.addArc(tangent1End: p(0), tangent2End: p(2), radius: f(4), transform: T())
      case 40: e.relleno = tinta()
      case 41: e.trazo = tinta()
      case 42: e.ancho = f(0); g.setLineWidth(f(0))
      case 43: g.setAlpha(f(0))
      case 44: e.fuente = Self.fuente(s(0))
      case 45: e.alinea = s(0)
      case 46: e.base = s(0)
      case 47: g.setLineCap(s(0) == "round" ? .round : s(0) == "square" ? .square : .butt)
      case 48: g.setLineJoin(s(0) == "round" ? .round : s(0) == "bevel" ? .bevel : .miter)
      case 49: g.setBlendMode(["destination-out": .destinationOut, "destination-in": .destinationIn, "source-in": .sourceIn, "source-atop": .sourceAtop, "destination-over": .destinationOver, "lighter": .plusLighter, "multiply": .multiply, "screen": .screen, "overlay": .overlay, "soft-light": .softLight, "copy": .copy, "color": .color][s(0)] ?? .normal)
      case 50: e.sc = Self.color(s(0))
      case 51: e.sb = f(0)
      case 52: e.sx = f(0)
      case 53: e.sy = f(0)
      case 54: g.setMiterLimit(f(0))
      case 56: g.interpolationQuality = f(0) != 0 ? .default : .none
      case 55: let q = s(0); e.borra = q.hasPrefix("blur(") ? CGFloat(Double(q.dropFirst(5).prefix { "0123456789.".contains($0) }) ?? 0) : 0
      default: break }
    } }
}
