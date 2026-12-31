// Une la página con el juego: el árbol llega de JavaScript y las medidas regresan.
import UIKit
#if !HERMES
import JavaScriptCore
#endif
import ImageIO

enum Dibujos { // imágenes originales de la interfaz
  static let base = Bundle.main.bundleURL.appendingPathComponent("juego/ui"); static var faltan = Set<String>()
  /// Imágenes ya leídas. Al pasar del tope salen las que llevan más tiempo sin usarse; antes se vaciaba todo y había que leerlas otra vez en plena pantalla.
  static let cerrojo = NSLock(); static var guardadas: [String: (CGImage, Int)] = [:], peso = 0, reloj = 0, tope = 64 << 20
  static func vista(_ u: String) -> CGImage? { cerrojo.lock(); defer { cerrojo.unlock() }; guard let v = guardadas[u] else { return nil }; reloj += 1; guardadas[u] = (v.0, reloj); return v.0 }
  static func deja(_ u: String, _ i: CGImage) { cerrojo.lock(); defer { cerrojo.unlock() }; if guardadas[u] != nil { return }; reloj += 1; guardadas[u] = (i, reloj); peso += i.bytesPerRow * i.height; if peso > tope { for (k, v) in guardadas.sorted(by: { $0.value.1 < $1.value.1 }) { if peso <= tope * 3 / 4 || k == u { break }; guardadas[k] = nil; peso -= v.0.bytesPerRow * v.0.height } } }
  /// Lee por adelantado, en otro hilo, lo que la próxima pantalla va a enseñar.
  static let fila = DispatchQueue(label: "imagenes", qos: .utility)
  static func adelanta(_ L: [String]) { for u in L where !u.hasPrefix("data:") && !u.hasPrefix("lienzo:") && vista(u) == nil { guard let f = ruta(u) else { continue }; fila.async { if vista(u) == nil, let i = abre(f) { deja(u, i) } } } }
  static func ruta(_ u: String) -> URL? { var q = String(u.split(separator: "?").first ?? ""); while q.hasPrefix("./") || q.hasPrefix("/") { q.removeFirst(q.hasPrefix("./") ? 2 : 1) }; if q.isEmpty || q.hasPrefix("data:") || q.hasPrefix("blob:") { return nil }; if q.hasSuffix(".webp") { q = q.dropLast(5) + ".heic" }; if let r = hay[q] { return r }; let f = base.appendingPathComponent(q); let r: URL? = FileManager.default.fileExists(atPath: f.path) ? f : nil; hay[q] = r; return r }; static var hay: [String: URL?] = [:]
  static func talla(_ f: URL) -> [Int] { guard let s = CGImageSourceCreateWithURL(f as CFURL, nil), let p = CGImageSourceCopyPropertiesAtIndex(s, 0, nil) as? [CFString: Any], let w = p[kCGImagePropertyPixelWidth] as? Int, let h = p[kCGImagePropertyPixelHeight] as? Int else { return [] }; return [w, h] }
  static func abre(_ f: URL) -> CGImage? { CGImageSourceCreateWithURL(f as CFURL, nil).flatMap { CGImageSourceCreateImageAtIndex($0, 0, [kCGImageSourceShouldCacheImmediately: true] as CFDictionary) } }
  /// Los SVG se guardan a 3 veces su tamaño.
  static func densidad(_ u: String) -> CGFloat { u.contains("data:image/svg") ? (densos[argumentos(u).trimmingCharacters(in: CharacterSet(charactersIn: "\"' "))] ?? densos[u] ?? 1) : 1 }; static var densos: [String: CGFloat] = [:]
  static func de(_ u: String) -> CGImage? { if u.isEmpty { return nil }; if u.hasPrefix("lienzo:") { return Lienzo.de(Int(u.dropFirst(7)) ?? 0)?.g.makeImage() }; if let m = vista(u) { return m }; if u.hasPrefix("data:"), let c = u.firstIndex(of: ",") { let t = String(u[u.index(after: c)...]); if u[..<c].contains("svg") { let x = u[..<c].contains("base64") ? Data(base64Encoded: t) : t.removingPercentEncoding?.data(using: .utf8); let v = SvgSuelto(), i = x.flatMap { v.imagen($0) }; densos[u] = v.k; if i == nil, faltan.insert(String(u.prefix(200))).inserted { Bitacora.di("svg sin leer \(u.prefix(120))") }; if let i = i { deja(u, i) }; return i }; guard u[..<c].contains("base64"), let d = Data(base64Encoded: t), let s = CGImageSourceCreateWithData(d as CFData, nil), let i = CGImageSourceCreateImageAtIndex(s, 0, nil) else { return nil }; return i }; guard let f = ruta(u), let i = abre(f) else { if faltan.insert(u).inserted { Bitacora.di("falta imagen \(u.prefix(120))") }; return nil }; deja(u, i); return i }
}
extension Motor {
  func puentesPagina() { let p = pagina; p.imagen = Dibujos.de; p.talla = { u in Dibujos.ruta(u).map(Dibujos.talla) ?? (u.hasPrefix("data:") || u.hasPrefix("lienzo:") ? Dibujos.de(u).map { let d = Dibujos.densidad(u); return [Int((CGFloat($0.width) / d).rounded()), Int((CGFloat($0.height) / d).rounded())] } ?? [] : []) }; p.dibujoDe = { Lienzo.de($0)?.g.makeImage() }
    if let f = Bundle.main.url(forResource: "pagina", withExtension: "css", subdirectory: "juego"), let c = try? String(contentsOf: f, encoding: .utf8) { let a = CACurrentMediaTime(); p.hojas.lee(c); Bitacora.di(String(format: "estilos: %d reglas en %.2f s", p.hojas.n, CACurrentMediaTime() - a)) }
    let pa: @convention(block) (JSValue) -> Void = { v in if let l = v.toArray() as? [[Any]] { p.recibe(l) } }; pon("nPagina", pa)
    let re: @convention(block) (Int) -> [CGFloat] = { p.rect($0) }; pon("nRect", re)
    let ta: @convention(block) (Int) -> [CGFloat] = { p.tam($0) }; pon("nTam", ta)
    let ca: @convention(block) (Int, String) -> String = { p.calc($0, $1) }; pon("nCalc", ca)
    let en: @convention(block) (Double, Double) -> Int = { p.en(CGFloat($0), CGFloat($1)) }; pon("nEn", en); let ad: @convention(block) ([String]) -> Void = { Dibujos.adelanta($0) }; pon("nAdelanta", ad)
    let fo: @convention(block) (Int) -> Void = { p.enfoca($0) }; pon("nFoco", fo)
    let li: @convention(block) (Int, Int) -> Void = { p.repinta($0, $1) }; pon("nLienzoVivo", li); let gl: @convention(block) ([Int]) -> Void = { p.marcaGL($0) }; pon("nGL", gl) }
  func puentesSistema() { puentesCinta(); let fo: @convention(block) (Int, Int, Int, Int) -> Void = { [unowned self] in foto($0, $1, $2, $3) }; pon("nFoto", fo); let co: @convention(block) (Int, Int) -> Void = { guard let l = Lienzo.de($0) else { return }; let c = Lienzo(l.w, l.h); if let a = l.g.data, let b = c.g.data, l.g.bytesPerRow == c.g.bytesPerRow { memcpy(b, a, l.g.bytesPerRow * l.h) }; Lienzo.todos[$1] = c }; pon("nCopia", co); let gu: @convention(block) (String, String) -> Void = { Guardado.pon($0, $1) }; pon("nGuarda", gu); let qu: @convention(block) (String) -> Void = { Guardado.pon($0, nil) }; pon("nOlvida", qu); let re: @convention(block) () -> Void = { [weak self] in self?.recarga?() }; pon("nRecarga", re) }
  var enInicio: Bool { js.evaluateScript("enInicio()")?.toBool() ?? true }
  func oculta(_ si: Bool) { js.evaluateScript("aFondo(\(si))"); audio.calla(si); if si { Guardado.escribe() } }
  /// Una vez por cuadro: trae los cambios del árbol y actualiza las capas.
  func refresca(_ p: Pagina) { fRefresca.call(withArguments: []); if !p.medido || p.sinPintar { let a = CACurrentMediaTime(); p.pinta(); peorPag = max(peorPag, CACurrentMediaTime() - a); nPag += 1; if let f = alVer { alVer = nil; f(); CATransaction.flush(); Bitacora.di(String(format: "primera página a los %.2f s de abrir", CACurrentMediaTime() - arranque)) } }
    for (i, n, s, es) in p.avisos { DispatchQueue.main.asyncAfter(deadline: .now() + max(0, s)) { [weak self] in _ = self?.fFin.call(withArguments: [i, n, es]) } }; p.avisos = []
    if nJS == 299 { let C = Pagina.costo.sorted { $0.value.1 > $1.value.1 }.prefix(7).filter { $0.value.1 > 0.02 }; Pagina.costo = [:]; if !C.isEmpty { Bitacora.di("pintar: " + C.map { String(format: "%.0f ms en %d · %@", $0.value.1 * 1000, $0.value.0, String($0.key.prefix(90))) }.joined(separator: " | ")) }; Bitacora.di(String(format: "página: %d cambios (%d completos), peor %.1f ms; estilo %.0f, cajas %.0f, pintura %.0f ms; %d nodos", nPag, p.nTodo, peorPag * 1000, p.tEst * 1000, p.tCaj * 1000, p.tPin * 1000, p.nodos.count)); nPag = 0; p.nTodo = 0; peorPag = 0; p.tEst = 0; p.tCaj = 0; p.tPin = 0 } }
  /// Vuelca la página con la medida de cada caja, para compararla con Chrome en la Mac.
  func vuelcaPagina(_ k: Int) { let p = pagina; guard let h = js.evaluateScript("volcado()")?.toString() else { return }; p.mide(); var R: [String: [CGFloat]] = [:]; for (i, n) in p.nodos where i > 0 && n.tag != "#text" { R["\(i)"] = p.rect(i).map { ($0 * 100).rounded() / 100 } }
    if let d = try? JSONSerialization.data(withJSONObject: ["html": h, "cajas": R]) { try? d.write(to: Bitacora.url.deletingLastPathComponent().appendingPathComponent("pagina\(k).json")); Bitacora.di("volcado \(k): \(R.count) cajas") } }
}

/// Lo que el juego guarda (partidas, opciones). tvOS solo garantiza medio mega en los ajustes; lo que no quepa va a un archivo.
enum Guardado { static var d: [String: String] = { let u = UserDefaults.standard.dictionary(forKey: "juego") as? [String: String]; if let u = u { return u }; return (try? Data(contentsOf: archivo)).flatMap { try? JSONDecoder().decode([String: String].self, from: $0) } ?? [:] }(); static let archivo = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("juego.json"); static var espera = false
  static func todo() -> String { (try? JSONSerialization.data(withJSONObject: d)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}" }
  static func pon(_ k: String, _ v: String?) { if d[k] == v { return }; d[k] = v; if !espera { espera = true; DispatchQueue.main.asyncAfter(deadline: .now() + 1) { escribe() } } }
  static func escribe() { espera = false; guard let x = try? JSONEncoder().encode(d) else { return }; try? x.write(to: archivo, options: .atomic); if x.count < 400_000 { UserDefaults.standard.set(d, forKey: "juego") } else { UserDefaults.standard.removeObject(forKey: "juego"); Bitacora.di("guardado grande: \(x.count)") } }
}

/// Un SVG que llega como imagen: se arma con los mismos nodos de la página y se pinta a 3 veces su tamaño.
final class SvgSuelto: NSObject, XMLParserDelegate { var pila: [Nodo] = [], raiz: Nodo?, n = 0, k: CGFloat = 1
  func imagen(_ d: Data) -> CGImage? { let p = XMLParser(data: d); p.delegate = self; guard p.parse(), let r = raiz else { return nil }; let (w, h) = Acomodo().natural(r); guard w > 0, h > 0, w * h < 4_000_000 else { return nil }; k = w * h > 250_000 ? 1 : 3
    guard let c = CGContext(data: nil, width: Int((w * k).rounded(.up)), height: Int((h * k).rounded(.up)), bitsPerComponent: 8, bytesPerRow: 0, space: Tinta.esp, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return nil }; c.translateBy(x: 0, y: h * k); c.scaleBy(x: k, y: -k); Pincelada.svg(c, r, CGRect(x: 0, y: 0, width: w, height: h)); return c.makeImage() }
  func parser(_ p: XMLParser, didStartElement t: String, namespaceURI: String?, qualifiedName: String?, attributes a: [String: String]) { n -= 1; let t = t.lowercased(), q = Nodo(n); q.tag = t; q.at = a; q.ident = a["id"] ?? ""; let s = a["style"].map { Hojas.decl($0) } ?? []; q.e = Est(Pagina.pres.compactMap { k in a[k].map { (k, $0, false) } } + s, pila.last?.e, t); if let u = pila.last { q.padre = u; u.hijos.append(q) } else { raiz = q }; pila.append(q) }
  func parser(_ p: XMLParser, didEndElement: String, namespaceURI: String?, qualifiedName: String?) { pila.removeLast() }
  func parser(_ p: XMLParser, foundCharacters x: String) { guard let u = pila.last, !x.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }; n -= 1; let q = Nodo(n); q.tag = "#text"; q.texto = x; q.padre = u; q.e = u.e; u.hijos.append(q) }
}
