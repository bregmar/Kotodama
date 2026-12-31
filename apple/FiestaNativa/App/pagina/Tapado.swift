// Lo que queda debajo de una pantalla opaca y completa no se pinta: la gráfica deja de juntar capas que nadie ve.
import Foundation
import QuartzCore

final class Tapado { var ocultas: [ObjectIdentifier: (CALayer, Bool)] = [:], vistas: [ObjectIdentifier: (ObjectIdentifier, Bool, Int)] = [:], visto = 0.0
  /// Una imagen es opaca si ningún punto de su reducción a 24x24 deja ver lo de atrás.
  func opaca(_ l: CALayer) -> Bool { if let b = l.backgroundColor, b.alpha > 0.999, l.cornerRadius < 1 { return true }; guard let q = l.contents, CFGetTypeID(q as CFTypeRef) == CGImage.typeID else { return false }; let i = q as! CGImage, a = ObjectIdentifier(l), b = ObjectIdentifier(i); if let v = vistas[a], v.0 == b, v.2 == i.width << 16 | i.height { return v.1 }; if vistas.count > 80 { vistas = [:] }
    var r = [UInt8](repeating: 0, count: 24 * 24 * 4); r.withUnsafeMutableBytes { p in let c = CGContext(data: p.baseAddress, width: 24, height: 24, bitsPerComponent: 8, bytesPerRow: 96, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!; c.interpolationQuality = .medium; c.draw(i, in: CGRect(x: 0, y: 0, width: 24, height: 24)) }; let v = !stride(from: 3, to: r.count, by: 4).contains { r[$0] < 254 }; vistas[a] = (b, v, i.width << 16 | i.height); return v }
  func plana(_ m: CATransform3D) -> Bool { let a: CGFloat = abs(m.m12) + abs(m.m21), b: CGFloat = abs(m.m13) + abs(m.m23), c: CGFloat = abs(m.m34); return a + b + c < 1e-6 }
  func quieta(_ l: CALayer) -> Bool { let p = l.presentation() ?? l; if min(p.opacity, l.opacity) < 0.999 || l.mask != nil || l.compositingFilter != nil { return false }; return plana(l.transform) && plana(p.transform) }
  static func oculta(_ l: CALayer) -> Bool { var p: CALayer? = l; while let q = p { if q.isHidden { return true }; p = q.superlayer }; return false }
  func mira(_ r: CALayer, _ v: CGRect) { let ya = CACurrentMediaTime(); visto = ya; var N: [ObjectIdentifier: (CALayer, Bool)] = [:]
    func llena(_ l: CALayer) -> Bool { guard let p = l.presentation(), let rp = r.presentation() else { return false }; let q = p.convert(p.bounds, to: rp); return q.minX <= v.minX + 0.6 && q.minY <= v.minY + 0.6 && q.maxX >= v.maxX - 0.6 && q.maxY >= v.maxY - 0.6 }
    /// `par`: true cuando sus hijas son fondo y contenido de un mismo recuadro.
    func cubre(_ l: CALayer, _ par: Bool, _ prof: Int) -> Bool { if prof > 11 || !libre(l) || !quieta(l) { return false }; if l.masksToBounds && !llena(l) { return false }; let S = l.sublayers ?? []
      for k in S.indices.reversed() { let s = S[k], esFondo = par && k == 0; if s is CAMetalLayer || !libre(s) { continue }; var si = false
        if esFondo || (s.sublayers ?? []).isEmpty { si = llena(s) && opaca(s) && (esFondo || quieta(s)) } else { si = cubre(s, !par, prof + 1) }
        if !si { continue }
        for j in 0..<k { let b = par && j == 0; if b || libre(S[j]) { N[ObjectIdentifier(S[j])] = (S[j], b) } }
        return true }
      return false }
    func libre(_ l: CALayer) -> Bool { !l.isHidden || ocultas[ObjectIdentifier(l)] != nil }
    if Ajustes.ya.tapado != false { _ = cubre(r, false, 0) }; CATransaction.begin(); CATransaction.setDisableActions(true); for (k, x) in ocultas where N[k] == nil { if x.1 { x.0.opacity = 1 } else { x.0.isHidden = false } }; for x in N.values { if x.1 { x.0.opacity = 0 } else { x.0.isHidden = true } }; CATransaction.commit(); ocultas = N }
}
