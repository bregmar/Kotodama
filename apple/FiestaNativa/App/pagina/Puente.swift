// Une la página con el juego: el árbol llega de JavaScript y las medidas regresan.
import UIKit
import JavaScriptCore
import ImageIO

enum Dibujos { // imágenes originales de la interfaz
  static let base = Bundle.main.bundleURL.appendingPathComponent("juego/ui"); static var memo: [String: CGImage] = [:], faltan = Set<String>()
  static func ruta(_ u: String) -> URL? { var q = String(u.split(separator: "?").first ?? ""); while q.hasPrefix("./") || q.hasPrefix("/") { q.removeFirst(q.hasPrefix("./") ? 2 : 1) }; if q.isEmpty || q.hasPrefix("data:") || q.hasPrefix("blob:") { return nil }; if q.hasSuffix(".webp") { q = q.dropLast(5) + ".heic" }; if let r = hay[q] { return r }; let f = base.appendingPathComponent(q); let r: URL? = FileManager.default.fileExists(atPath: f.path) ? f : nil; hay[q] = r; return r }; static var hay: [String: URL?] = [:]
  static func talla(_ f: URL) -> [Int] { guard let s = CGImageSourceCreateWithURL(f as CFURL, nil), let p = CGImageSourceCopyPropertiesAtIndex(s, 0, nil) as? [CFString: Any], let w = p[kCGImagePropertyPixelWidth] as? Int, let h = p[kCGImagePropertyPixelHeight] as? Int else { return [] }; return [w, h] }
  static func abre(_ f: URL) -> CGImage? { CGImageSourceCreateWithURL(f as CFURL, nil).flatMap { CGImageSourceCreateImageAtIndex($0, 0, nil) } }
  static func de(_ u: String) -> CGImage? { if u.isEmpty { return nil }; if u.hasPrefix("lienzo:") { return Lienzo.de(Int(u.dropFirst(7)) ?? 0)?.g.makeImage() }; if let m = memo[u] { return m }; if u.hasPrefix("data:"), let c = u.firstIndex(of: ",") { let t = String(u[u.index(after: c)...]); guard u[..<c].contains("base64"), let d = Data(base64Encoded: t), let s = CGImageSourceCreateWithData(d as CFData, nil), let i = CGImageSourceCreateImageAtIndex(s, 0, nil) else { return nil }; return i }; guard let f = ruta(u), let i = abre(f) else { if faltan.insert(u).inserted { Bitacora.di("falta imagen \(u.prefix(120))") }; return nil }; if memo.count > 60 { memo.removeAll() }; memo[u] = i; return i }
}
extension Motor {
  func puentesPagina() { guard let p = pagina else { return }; p.imagen = Dibujos.de; p.talla = { u in Dibujos.ruta(u).map(Dibujos.talla) ?? (u.hasPrefix("data:") || u.hasPrefix("lienzo:") ? Dibujos.de(u).map { [$0.width, $0.height] } ?? [] : []) }; p.dibujoDe = { Lienzo.de($0)?.g.makeImage() }
    if let f = Bundle.main.url(forResource: "pagina", withExtension: "css", subdirectory: "juego"), let c = try? String(contentsOf: f, encoding: .utf8) { let a = CACurrentMediaTime(); p.hojas.lee(c); Bitacora.di(String(format: "estilos: %d reglas en %.2f s", p.hojas.n, CACurrentMediaTime() - a)) }
    let pa: @convention(block) (JSValue) -> Void = { v in if let l = v.toArray() as? [[Any]] { p.recibe(l) } }; pon("nPagina", pa)
    let re: @convention(block) (Int) -> [CGFloat] = { p.rect($0) }; pon("nRect", re)
    let ta: @convention(block) (Int) -> [CGFloat] = { p.tam($0) }; pon("nTam", ta)
    let ca: @convention(block) (Int, String) -> String = { p.calc($0, $1) }; pon("nCalc", ca)
    let en: @convention(block) (Double, Double) -> Int = { p.en(CGFloat($0), CGFloat($1)) }; pon("nEn", en)
    let fo: @convention(block) (Int) -> Void = { p.enfoca($0) }; pon("nFoco", fo)
    let li: @convention(block) (Int, Int) -> Void = { p.repinta($0, $1) }; pon("nLienzoVivo", li); let gl: @convention(block) (Int) -> Void = { p.marcaGL($0) }; pon("nGL", gl) }
  /// Una vez por cuadro: trae los cambios del árbol y actualiza las capas.
  func refresca(_ p: Pagina) { js.objectForKeyedSubscript("refresca")?.call(withArguments: []); if !p.medido || p.sinPintar { let a = CACurrentMediaTime(); p.pinta(); peorPag = max(peorPag, CACurrentMediaTime() - a); nPag += 1 }
    for (i, n, s, es) in p.avisos { DispatchQueue.main.asyncAfter(deadline: .now() + max(0, s)) { [weak self] in _ = self?.js.objectForKeyedSubscript("finAnim")?.call(withArguments: [i, n, es]) } }; p.avisos = []
    if nJS == 299 { Bitacora.di(String(format: "página: %d cambios (%d completos), peor %.1f ms; estilo %.0f, cajas %.0f, pintura %.0f ms; %d nodos", nPag, p.nTodo, peorPag * 1000, p.tEst * 1000, p.tCaj * 1000, p.tPin * 1000, p.nodos.count)); nPag = 0; p.nTodo = 0; peorPag = 0; p.tEst = 0; p.tCaj = 0; p.tPin = 0 } }
  /// Vuelca la página con la medida de cada caja, para compararla con Chrome en la Mac.
  func vuelcaPagina(_ k: Int) { guard let p = pagina, let h = js.evaluateScript("volcado()")?.toString() else { return }; p.mide(); var R: [String: [CGFloat]] = [:]; for (i, n) in p.nodos where i > 0 && n.tag != "#text" { R["\(i)"] = p.rect(i).map { ($0 * 100).rounded() / 100 } }
    if let d = try? JSONSerialization.data(withJSONObject: ["html": h, "cajas": R]) { try? d.write(to: Bitacora.url.deletingLastPathComponent().appendingPathComponent("pagina\(k).json")); Bitacora.di("volcado \(k): \(R.count) cajas") } }
}
