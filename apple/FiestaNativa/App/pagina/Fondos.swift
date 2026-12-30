// Fondos grandes que tardan en pintarse: la primera vez se guardan en Caches/fondos y después se leen del disco sin volver a pintar.
import Foundation
import QuartzCore
import CryptoKit

enum Fondos { static let casa: URL = { let u = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("fondos"); try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true); limpia(u); return u }(); static let fila = DispatchQueue(label: "fondos", qos: .utility)
  static let traidos = Bundle.main.bundleURL.appendingPathComponent("juego/fondos")
  /// Una versión nueva de la app empieza de cero, por si cambió cómo se pinta.
  static func limpia(_ u: URL) { let v = u.appendingPathComponent("version"), f = (try? FileManager.default.attributesOfItem(atPath: Bundle.main.executablePath ?? ""))?[.modificationDate] as? Date, y = "\(f?.timeIntervalSince1970 ?? 0)"; if (try? String(contentsOf: v, encoding: .utf8)) == y { return }
    for x in (try? FileManager.default.contentsOfDirectory(at: u, includingPropertiesForKeys: nil)) ?? [] { try? FileManager.default.removeItem(at: x) }; try? y.write(to: v, atomically: true, encoding: .utf8) }
  /// Todo lo que decide el dibujo de un SVG: etiquetas, atributos, estilos y textos.
  static func rama(_ n: Nodo, _ h: inout SHA256) { h.update(data: Data("<\(n.tag) \(n.texto) ".utf8)); for (k, x) in n.at.sorted(by: { $0.key < $1.key }) { h.update(data: Data("\(k)=\(x);".utf8)) }; for (k, x) in n.e.p.sorted(by: { $0.key < $1.key }) { h.update(data: Data("\(k):\(x);".utf8)) }; for q in n.hijos { rama(q, &h) } }
  /// Solo fondos grandes sin fotos ni lienzos: degradados y SVG de la página.
  static func nombre(_ n: Nodo, _ key: String, _ k: CGFloat) -> URL? { guard n.w * n.h > 15_000 else { return nil }; var h = SHA256(); h.update(data: Data("\(n.w)x\(n.h)|\(k)|".utf8)); if n.tag == "svg" { rama(n, &h) } else { if key.isEmpty || n.tag == "canvas" || n.tag == "img" || key.contains("lienzo:") { return nil }; h.update(data: Data((key + (n.e["color"])).utf8)) }
    return casa.appendingPathComponent(h.finalize().prefix(16).map { String(format: "%02x", $0) }.joined()) }
  static func lee(_ n: Nodo, _ key: String, _ k: CGFloat) -> CGImage? { guard let u = nombre(n, key, k), let z = (try? Data(contentsOf: traidos.appendingPathComponent(u.lastPathComponent), options: .mappedIfSafe)) ?? (try? Data(contentsOf: u, options: .mappedIfSafe)), z.count > 16, let d = try? (z as NSData).decompressed(using: .lzfse) as Data, d.count > 16 else { return nil }; let c = d.withUnsafeBytes { p in (0..<4).map { Int(p.loadUnaligned(fromByteOffset: $0 * 4, as: UInt32.self)) } }; guard c[3] == 0x464f4e44, d.count == 16 + c[1] * c[2], let q = CGDataProvider(data: d.subdata(in: 16..<d.count) as CFData) else { return nil }
    return CGImage(width: c[0], height: c[1], bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: c[2], space: Tinta.esp, bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue), provider: q, decode: nil, shouldInterpolate: true, intent: .defaultIntent) }
  static func guarda(_ n: Nodo, _ key: String, _ k: CGFloat, _ i: CGImage, _ t: Double) { guard t > 0.015, i.width * i.height < 6_000_000, let u = nombre(n, key, k) else { return }
    fila.async { guard let x = i.dataProvider?.data as Data?, x.count >= i.bytesPerRow * i.height else { return }; var d = Data(); for v in [i.width, i.height, i.bytesPerRow, 0x464f4e44] { withUnsafeBytes(of: UInt32(v)) { d.append(contentsOf: $0) } }; d.append(x.prefix(i.bytesPerRow * i.height)); let L = (try? FileManager.default.contentsOfDirectory(at: casa, includingPropertiesForKeys: nil)) ?? []; if L.count < 160 { try? (d as NSData).compressed(using: .lzfse).write(to: u, options: .atomic) } } }
}
