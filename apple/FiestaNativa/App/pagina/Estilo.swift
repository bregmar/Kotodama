// Hojas de estilo: lee el CSS original, elige las reglas de cada nodo y calcula su estilo.
import Foundation
import CoreGraphics

/// Medida: parte fija en puntos más parte proporcional; las funciones guardan sus argumentos.
indirect enum Lon { case auto, lin(CGFloat, CGFloat), menor([Lon]), mayor([Lon]), suma(Lon, Lon, CGFloat), por(Lon, CGFloat), minc, maxc, cabe
  func en(_ b: CGFloat?) -> CGFloat? { switch self {
    case .auto, .minc, .maxc, .cabe: return nil
    case .lin(let p, let c): if c == 0 { return p }; guard let b = b, b.isFinite else { return nil }; return p + c * b
    case .menor(let l): let v = l.compactMap { $0.en(b) }; return v.count == l.count ? v.min() : nil
    case .mayor(let l): let v = l.compactMap { $0.en(b) }; return v.count == l.count ? v.max() : nil
    case .suma(let x, let y, let s): guard let i = x.en(b), let j = y.en(b) else { return nil }; return i + s * j
    case .por(let x, let k): return x.en(b).map { $0 * k } } }
  var esAuto: Bool { if case .auto = self { return true }; return false } }

struct Vista { static var w: CGFloat = 1280, h: CGFloat = 720 }

/// Parte un texto por un separador, sin entrar en paréntesis ni comillas.
func corta(_ s: String, _ sep: UInt8, _ vacios: Bool = false) -> [String] { var r: [String] = [], p = 0, q: UInt8 = 0; let u = Array(s.utf8); var i0 = 0; for (i, c) in u.enumerated() { if q != 0 { if c == q { q = 0 }; continue }; if c == 34 || c == 39 { q = c } else if c == 40 || c == 91 { p += 1 } else if c == 41 || c == 93 { p -= 1 } else if p == 0 && (c == sep || sep == 32 && (c == 10 || c == 9)) { if i > i0 || vacios { r.append(String(decoding: u[i0..<i], as: UTF8.self)) }; i0 = i + 1 } }; if i0 < u.count || vacios { r.append(String(decoding: u[i0...], as: UTF8.self)) }; return r.map(limpio) }
func limpio(_ s: String) -> String { s.trimmingCharacters(in: .whitespacesAndNewlines) }
func argumentos(_ s: String) -> String { guard let a = s.firstIndex(of: "("), let b = s.lastIndex(of: ")"), a < b else { return "" }; return String(s[s.index(after: a)..<b]) }
func numero(_ s: String) -> CGFloat? { Double(s).map { CGFloat($0) } }

func lon(_ t: String, _ fs: CGFloat) -> Lon { let s = limpio(t); if s.isEmpty || s == "auto" || s == "none" || s == "normal" { return .auto }; if s == "min-content" { return .minc }; if s == "max-content" { return .maxc }; if s.hasPrefix("fit-content") { return .cabe }
  let c = s.utf8.first!; if (c >= 48 && c <= 57) || c == 46 || ((c == 45 || c == 43) && s.utf8.count > 1 && !s.hasPrefix("--")) && !s.contains("(") { var k = s.endIndex; while k > s.startIndex, let u = s[s.index(before: k)].asciiValue, (u >= 97 && u <= 122) || u == 37 { k = s.index(before: k) }; guard let n = numero(String(s[..<k])) else { return .lin(0, 0) }
    switch s[k...] { case "", "px": return .lin(n, 0); case "%": return .lin(0, n / 100); case "em": return .lin(n * fs, 0); case "rem": return .lin(n * 16, 0); case "vw", "dvw", "svw", "lvw", "cqw", "cqi": return .lin(n * Vista.w / 100, 0); case "vh", "dvh", "svh", "lvh", "cqh": return .lin(n * Vista.h / 100, 0); case "vmin", "cqmin": return .lin(n * min(Vista.w, Vista.h) / 100, 0); case "vmax", "cqmax": return .lin(n * max(Vista.w, Vista.h) / 100, 0); case "ch", "ex": return .lin(n * fs * 0.55, 0); case "pt": return .lin(n * 1.333, 0); default: return .lin(n, 0) } }
  if s.hasPrefix("min(") { return .menor(corta(argumentos(s), 44).map { lon2($0, fs) }) }; if s.hasPrefix("max(") { return .mayor(corta(argumentos(s), 44).map { lon2($0, fs) }) }
  if s.hasPrefix("clamp(") { let a = corta(argumentos(s), 44).map { lon2($0, fs) }; if a.count == 3 { return .mayor([a[0], .menor([a[1], a[2]])]) } }; if s.hasPrefix("env(") { let a = corta(argumentos(s), 44); return a.count > 1 ? lon(a[1], fs) : .lin(0, 0) }
  if s.hasPrefix("calc(") || s.hasPrefix("(") || s.contains(" ") { return lon2(s.hasPrefix("calc(") && s.hasSuffix(")") ? argumentos(s) : s, fs) }; return .auto }
/// Operaciones con + − × ÷ y paréntesis.
func lon2(_ s: String, _ fs: CGFloat) -> Lon { var u = Array(s.utf8), i = 0; u.append(32)
  func salta() { while i < u.count, u[i] == 32 || u[i] == 10 || u[i] == 9 { i += 1 } }
  func atomo() -> Lon { salta(); if i >= u.count { return .lin(0, 0) }; if u[i] == 40 { i += 1; let v = suma(); salta(); if i < u.count, u[i] == 41 { i += 1 }; return v }; let a = i; if u[i] == 45 || u[i] == 43 { i += 1; if i < u.count, u[i] == 40 { let v = atomo(); return u[a] == 45 ? .por(v, -1) : v } }; var p = 0; while i < u.count { let c = u[i]; if c == 40 { p += 1 } else if c == 41 { if p == 0 { break }; p -= 1; if p == 0 { i += 1; break } } else if p == 0, c == 32 || c == 42 || c == 47 || c == 44 { break }; i += 1 }; let t = String(decoding: u[a..<max(a, i)], as: UTF8.self); return t.isEmpty ? .lin(0, 0) : lon(t, fs) }
  func plano(_ l: Lon) -> CGFloat { if case .lin(let p, _) = l { return p }; return l.en(0) ?? 0 }
  func prod() -> Lon { var v = atomo(); while true { salta(); guard i < u.count, u[i] == 42 || u[i] == 47 else { return v }; let d = u[i] == 47; i += 1; let w = atomo(); if d { let k = plano(w); v = .por(v, k == 0 ? 0 : 1 / k) } else if case .lin(let p, let c) = v, c == 0, case .lin(_, let e) = w, e != 0 { v = .por(w, p) } else { v = .por(v, plano(w)) } } }
  func suma() -> Lon { var v = prod(); while true { salta(); guard i < u.count, u[i] == 43 || u[i] == 45 else { return v }; let r: CGFloat = u[i] == 45 ? -1 : 1; i += 1; let w = prod(); if case .lin(let a, let b) = v, case .lin(let c, let d) = w { v = .lin(a + r * c, b + r * d) } else { v = .suma(v, w, r) } } }
  return suma() }

// ---------- selectores ----------
/// Nombres de clases, etiquetas e identificadores como números: comparar es inmediato.
enum Nombre { static var n: [String: Int] = [:]; static func de(_ s: String) -> Int { if let i = n[s] { return i }; let i = n.count + 1; n[s] = i; return i } }
final class Simple { var tag = "", id = "", cl: [String] = [], nt = 0, ni = 0, nc: [Int] = [], at: [(String, String, String)] = [], ps: [(String, [Sel], Int, Int)] = [], pseudo = "" }
final class Sel { var c: [(Character, Simple)] = [], esp = 0, req: [Int] = []
  static func lista(_ s: String) -> [Sel] { corta(s, 44).compactMap { Sel($0) } }
  init?(_ s: String) { let u = Array(s.utf8); var i = 0, op: Character = " ", act: Simple? = nil
    func pal() -> String { let a = i; while i < u.count, (u[i] >= 97 && u[i] <= 122) || (u[i] >= 65 && u[i] <= 90) || (u[i] >= 48 && u[i] <= 57) || u[i] == 45 || u[i] == 95 || u[i] > 127 || u[i] == 92 { i += 1 }; return String(decoding: u[a..<i], as: UTF8.self).replacingOccurrences(of: "\\", with: "") }
    func dentro(_ c: UInt8, _ d: UInt8) -> String { var p = 0; let a = i + 1; while i < u.count { if u[i] == c { p += 1 }; if u[i] == d { p -= 1; if p == 0 { break } }; i += 1 }; let r = String(decoding: u[min(a, i)..<i], as: UTF8.self); i += 1; return r }
    func s1() -> Simple { if act == nil { act = Simple() }; return act! }
    while i < u.count { let k = u[i]; switch k {
      case 32, 10, 9, 62, 43, 126: if let a = act { c.append((op, a)); act = nil; op = " " }; if k > 32 { op = Character(UnicodeScalar(k)) }; i += 1
      case 42: _ = s1(); i += 1
      case 35: i += 1; s1().id = pal(); esp += 10000
      case 46: i += 1; s1().cl.append(pal()); esp += 100
      case 38: return nil
      case 91: let t = dentro(91, 93); esp += 100; if let e = t.firstIndex(of: "=") { var n = String(t[..<e]), o = "="; if let z = n.last, "~^$*|".contains(z) { o = String(z) + "="; n.removeLast() }; var v = limpio(String(t[t.index(after: e)...])); if v.hasSuffix(" i") { v.removeLast(2) }; s1().at.append((limpio(n), o, v.trimmingCharacters(in: CharacterSet(charactersIn: "\"'")))) } else { s1().at.append((limpio(t), "", "")) }
      case 58: i += 1; let dos = i < u.count && u[i] == 58; if dos { i += 1 }; let n = pal(); var arg = ""; if i < u.count, u[i] == 40 { arg = dentro(40, 41) }
        if dos || n == "before" || n == "after" { s1().pseudo = n; esp += 1 } else if ["not", "is", "where", "has"].contains(n) { let l = Sel.lista(arg); if n != "where" { esp += l.map { $0.esp }.max() ?? 0 }; s1().ps.append((n, l, 0, 0)) } else { esp += 100; var a = 0, b = 0; if n.hasPrefix("nth") { let q = limpio(arg.components(separatedBy: " of ")[0]).replacingOccurrences(of: " ", with: ""); if q == "odd" { a = 2; b = 1 } else if q == "even" { a = 2 } else if let z = q.firstIndex(of: "n") { let f = String(q[..<z]); a = f.isEmpty || f == "+" ? 1 : f == "-" ? -1 : Int(f) ?? 0; b = Int(q[q.index(after: z)...].replacingOccurrences(of: "+", with: "")) ?? 0 } else { b = Int(q) ?? 0 } }; s1().ps.append((n, [], a, b)) }
      default: let t = pal(); if t.isEmpty { return nil }; s1().tag = t.lowercased(); esp += 1 } }
    if let a = act { c.append((op, a)) }; if c.isEmpty { return nil }; for (_, s) in c { s.nt = s.tag.isEmpty ? 0 : Nombre.de(s.tag); s.ni = s.id.isEmpty ? 0 : Nombre.de("#" + s.id); s.nc = s.cl.map { Nombre.de("." + $0) } }; for i in 0..<(c.count - 1) where c[i + 1].0 == " " || c[i + 1].0 == ">" { req += c[i].1.nc; if c[i].1.ni != 0 { req.append(c[i].1.ni) } } }
  func casa(_ n: Nodo, _ raiz: Nodo? = nil) -> Bool { va(n, c.count - 1, raiz) }
  private func va(_ n: Nodo, _ i: Int, _ r: Nodo?) -> Bool { guard Sel.uno(n, c[i].1, r) else { return false }; if i == 0 { if let r = r { switch c[0].0 { case ">": return n.padre === r; case "+": return r.vecino(1) === n; case "~": return n.padre === r.padre; default: return n !== r } }; return true }
    switch c[i].0 { case ">": return n.padre.map { va($0, i - 1, r) } ?? false; case "+": return n.vecino(-1).map { va($0, i - 1, r) } ?? false; case "~": var p = n.vecino(-1); while let q = p { if va(q, i - 1, r) { return true }; p = q.vecino(-1) }; return false; default: var p = n.padre; while let q = p { if va(q, i - 1, r) { return true }; p = q.padre }; return false } }
  static func uno(_ n: Nodo, _ s: Simple, _ r: Nodo?) -> Bool { if s.nt != 0 && s.nt != n.nTag { return false }; if s.ni != 0 && s.ni != n.nId { return false }; for x in s.nc where !n.nCl.contains(x) { return false }
    for (k, o, v) in s.at { guard let q = n.at[k] else { return false }; switch o { case "": break; case "=": if q != v { return false }; case "^=": if !q.hasPrefix(v) { return false }; case "$=": if !q.hasSuffix(v) { return false }; case "*=": if !q.contains(v) { return false }; default: if !q.split(separator: " ").contains(Substring(v)) { return false } } }
    for (k, l, a, b) in s.ps { switch k { case "not": if l.contains(where: { $0.casa(n) }) { return false }; case "is", "where": if !l.contains(where: { $0.casa(n) }) { return false }; case "has": if !l.contains(where: { tiene(n, $0) }) { return false }; case "root": if n.tag != "html" { return false }; case "scope": if n !== r { return false }
      case "first-child": if n.lugar.0 != 0 { return false }; case "last-child": if n.lugar.0 != n.lugar.1 - 1 { return false }; case "only-child": if n.lugar.1 != 1 { return false }; case "empty": if n.hijos.contains(where: { $0.tag != "#text" || !$0.texto.isEmpty }) { return false }; case "disabled": if n.at["disabled"] == nil { return false }; case "enabled": if n.at["disabled"] != nil { return false }; case "checked": if n.at["checked"] == nil { return false }
      case "nth-child", "nth-last-child", "nth-of-type", "nth-last-of-type", "first-of-type", "last-of-type", "only-of-type": let tipo = k.hasSuffix("type"), L = (n.padre?.hijos ?? []).filter { $0.tag != "#text" && (!tipo || $0.tag == n.tag) }; guard let j = L.firstIndex(where: { $0 === n }) else { return false }; if k == "first-of-type" { if j != 0 { return false }; continue }; if k == "last-of-type" { if j != L.count - 1 { return false }; continue }; if k == "only-of-type" { if L.count != 1 { return false }; continue }; let p = k.contains("last") ? L.count - j : j + 1; if a == 0 { if p != b { return false } } else { let d = p - b; if d % a != 0 || d / a < 0 { return false } }
      case "focus", "focus-visible", "focus-within": if !n.foco { return false }; default: return false } }
    return true }
  static func tiene(_ n: Nodo, _ s: Sel) -> Bool { if let o = s.c.first?.0, o == "+" || o == "~" { var p = n.vecino(1); while let q = p { if s.casa(q, n) { return true }; if o == "+" { break }; p = q.vecino(1) }; return false }; func b(_ m: Nodo) -> Bool { for h in m.hijos where h.tag != "#text" { if s.casa(h, n) || b(h) { return true } }; return false }; return b(n) } }

struct Regla { let sel: Sel, dec: [(String, String, Bool)], orden: Int, pseudo: String }
final class Hojas { var clase: [String: [Regla]] = [:], ident: [String: [Regla]] = [:], tag: [String: [Regla]] = [:], todas: [Regla] = [], cuadros: [String: [(CGFloat, [(String, String, Bool)])]] = [:], n = 0
  static func decl(_ s: String) -> [(String, String, Bool)] { corta(s, 59).compactMap { d in guard let i = d.firstIndex(of: ":") else { return nil }; var k = limpio(String(d[..<i])), v = limpio(String(d[d.index(after: i)...])), im = false; if !k.hasPrefix("--") { k = k.lowercased() }; if let r = v.range(of: "!important") { v = limpio(String(v[..<r.lowerBound])); im = true }; return (k, v, im) } }
  func media(_ q: String) -> Bool { corta(q, 44).contains { parte in var t = parte.replacingOccurrences(of: "only ", with: ""); var no = false; if t.hasPrefix("not ") { no = true; t = String(t.dropFirst(4)) }; let ok = t.replacingOccurrences(of: ")and", with: ") and").replacingOccurrences(of: "and(", with: "and (").components(separatedBy: " and ").allSatisfy { c in let x = limpio(c); if x == "screen" || x == "all" || x.isEmpty { return true }; if x == "print" { return false }; let d = x.trimmingCharacters(in: CharacterSet(charactersIn: "() ")); if d.contains("<") || d.contains(">") { return false }; let p = d.components(separatedBy: ":"), k = limpio(p[0]), v = p.count > 1 ? limpio(p[1]) : ""; func px() -> CGFloat { lon(v, 16).en(0) ?? 0 }; func ra() -> CGFloat { let z = v.components(separatedBy: "/").compactMap { numero(limpio($0)) }; return z.count == 2 ? z[0] / z[1] : z.first ?? 1 }
      switch k { case "min-width": return Vista.w >= px(); case "max-width": return Vista.w <= px(); case "min-height": return Vista.h >= px(); case "max-height": return Vista.h <= px(); case "orientation": return v == "landscape"; case "min-aspect-ratio": return Vista.w / Vista.h >= ra(); case "max-aspect-ratio": return Vista.w / Vista.h <= ra(); case "prefers-reduced-motion": return v == "no-preference"; case "hover": return v == "none"; case "any-hover": return v == "none"; case "pointer", "any-pointer": return v == "coarse"; case "prefers-color-scheme": return v == "light"; default: return false } }; return ok != no } }
  func lee(_ s: String) { var u = Array(s.utf8); if u.isEmpty { return }; var i = 0; while i + 1 < u.count { if u[i] == 47, u[i + 1] == 42 { var j = i + 2; while j + 1 < u.count, !(u[j] == 42 && u[j + 1] == 47) { j += 1 }; for k in i..<min(j + 2, u.count) { u[k] = 32 }; i = j + 2 } else { i += 1 } }; bloque(u, 0, u.count) }
  private func bloque(_ u: [UInt8], _ a: Int, _ z: Int) { var i = a; while i < z { while i < z, u[i] <= 32 || u[i] == 59 || u[i] == 125 { i += 1 }; let i0 = i; var q: UInt8 = 0; while i < z { let c = u[i]; if q != 0 { if c == q { q = 0 } } else if c == 34 || c == 39 { q = c } else if c == 123 || c == 59 { break }; i += 1 }; if i >= z { return }; let cab = limpio(String(decoding: u[i0..<i], as: UTF8.self)); if u[i] == 59 { i += 1; continue }; var p = 0; let b = i + 1; q = 0; while i < z { let c = u[i]; if q != 0 { if c == q { q = 0 } } else if c == 34 || c == 39 { q = c } else if c == 123 { p += 1 } else if c == 125 { p -= 1; if p == 0 { break } }; i += 1 }; let f = min(i, z); i += 1
      if cab.hasPrefix("@") { if cab.hasPrefix("@media") { if media(limpio(String(cab.dropFirst(6)))) { bloque(u, b, f) } } else if cab.hasPrefix("@supports") || cab.hasPrefix("@layer") { bloque(u, b, f) } else if cab.contains("keyframes") { var L: [(CGFloat, [(String, String, Bool)])] = []; for t in String(decoding: u[b..<f], as: UTF8.self).components(separatedBy: "}") { let d = t.components(separatedBy: "{"); if d.count < 2 { continue }; let de = Hojas.decl(d[1]); for o in d[0].components(separatedBy: ",") { let x = limpio(o); let v: CGFloat? = x == "from" ? 0 : x == "to" ? 1 : numero(x.replacingOccurrences(of: "%", with: "")).map { $0 / 100 }; if let v = v { L.append((v, de)) } } }; L.sort { $0.0 < $1.0 }; cuadros[limpio(cab.components(separatedBy: "keyframes")[1])] = L }; continue }
      let d = Hojas.decl(String(decoding: u[b..<f], as: UTF8.self)); if d.isEmpty { continue }
      for s in Sel.lista(cab) { n += 1; anota(s); let r = Regla(sel: s, dec: d, orden: n, pseudo: s.c.last!.1.pseudo), x = s.c.last!.1; if let c = x.cl.first { clase[c, default: []].append(r) } else if !x.id.isEmpty { ident[x.id, default: []].append(r) } else if !x.tag.isEmpty { tag[x.tag, default: []].append(r) } else { todas.append(r) } } } }
  /// Clases de los antepasados del nodo que se está calculando.
  var arriba: [Int: Int] = [:], vecinas = Set<String>()
  func entra(_ n: Nodo) { for c in n.nCl { arriba[c, default: 0] += 1 }; if n.nId != 0 { arriba[n.nId, default: 0] += 1 } }
  func sale(_ n: Nodo) { for c in n.nCl + (n.nId != 0 ? [n.nId] : []) { if let k = arriba[c] { arriba[c] = k > 1 ? k - 1 : nil } } }
  func sube(_ n: Nodo) { arriba = [:]; var p = n.padre; while let q = p { entra(q); p = q.padre } }
  /// Clases y atributos que cambian el estilo de los hermanos o del padre.
  func anota(_ s: Sel, _ todo: Bool = false) { for (i, (_, x)) in s.c.enumerated() { let v = todo || i + 1 < s.c.count && (s.c[i + 1].0 == "+" || s.c[i + 1].0 == "~"); if v { x.cl.forEach { vecinas.insert("." + $0) }; x.at.forEach { vecinas.insert($0.0) }; if !x.id.isEmpty { vecinas.insert("id") }; if x.ps.contains(where: { ["enabled", "disabled"].contains($0.0) }) { vecinas.insert("disabled") } }; for (k, l, _, _) in x.ps { for q in l { anota(q, v || k == "has") } } } }
  /// El elemento y sus dos adornos se resuelven en una visita a los
  /// índices. No guardar resultados entre cuadros. Un hermano, el foco o
  /// un cambio de clase pueden alterar incluso las reglas de un hijo.
  struct Grupos {
    var base = [Regla](), antes = [Regla](), despues = [Regla]()
  }
  func reglas(_ n: Nodo) -> Grupos {
    var g = Grupos()
    func mira(_ lista: [Regla]?) {
      guard let lista = lista else { return }
      for x in lista {
        guard x.sel.req.allSatisfy({ arriba[$0] != nil }), x.sel.casa(n) else { continue }
        switch x.pseudo {
        case "": g.base.append(x)
        case "before": g.antes.append(x)
        case "after": g.despues.append(x)
        default: break
        }
      }
    }
    for c in n.clases { mira(clase[c]) }
    if !n.ident.isEmpty { mira(ident[n.ident]) }
    mira(tag[n.tag])
    mira(todas)
    func menor(_ a: Regla, _ b: Regla) -> Bool {
      (a.sel.esp, a.orden) < (b.sel.esp, b.orden)
    }
    if g.base.count > 1 { g.base.sort(by: menor) }
    if g.antes.count > 1 { g.antes.sort(by: menor) }
    if g.despues.count > 1 { g.despues.sort(by: menor) }
    return g
  }
  func junta(_ L: [Regla], _ inl: [(String, String, Bool)]) -> [(String, String, Bool)] { var a: [(String, String, Bool)] = [], b: [(String, String, Bool)] = []; for r in L { for d in r.dec { if d.2 { b.append(d) } else { a.append(d) } } }; for d in inl { if d.2 { b.append(d) } else { a.append(d) } }; return a + b } }

// ---------- estilo calculado ----------
final class Est { var p: [String: String] = [:], v: [String: String] = [:], fs: CGFloat = 16; var memo: [String: Lon] = [:]
  static let hereda: Set<String> = ["color", "font-size", "font-family", "font-weight", "font-style", "line-height", "text-align", "letter-spacing", "white-space", "text-transform", "text-shadow", "visibility", "-webkit-text-stroke", "-webkit-text-fill-color", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-opacity", "fill-opacity", "fill-rule", "stroke-dasharray", "stroke-dashoffset", "text-anchor", "text-wrap", "writing-mode", "paint-order", "word-break", "overflow-wrap", "list-style"]
  static let bloque: Set<String> = ["div", "p", "h1", "h2", "h3", "h4", "h5", "section", "main", "header", "footer", "article", "nav", "ul", "ol", "li", "body", "html", "figure", "figcaption", "form", "fieldset", "details", "summary", "dialog", "aside", "blockquote", "pre", "hr", "table", "tr", "tbody", "thead", "dl", "dt", "dd"]
  subscript(_ k: String) -> String { p[k] ?? "" }
  func l(_ k: String) -> Lon { if let m = memo[k] { return m }; let r = lon(p[k] ?? "", fs); memo[k] = r; return r }
  func f(_ k: String, _ b: CGFloat? = 0) -> CGFloat { l(k).en(b) ?? 0 }
  func n(_ k: String, _ d: CGFloat) -> CGFloat { guard let s = p[k] else { return d }; if s.hasSuffix("%") { return numero(String(s.dropLast())).map { $0 / 100 } ?? d }; return numero(s) ?? lon(s, fs).en(0) ?? d }
  lazy var display: String = { var d = p["display"] ?? "inline"; if fijo || p["float"] ?? "none" != "none" { if d == "inline" || d == "inline-block" { d = "block" } else if d == "inline-flex" { d = "flex" } else if d == "inline-grid" { d = "grid" } }; return d }()
  lazy var pos: String = p["position"] ?? "static"; lazy var fijo: Bool = pos == "absolute" || pos == "fixed"
  lazy var transf: String = { var s = ""; if let t = p["translate"], t != "none" { let a = corta(t, 32); s += "translate(\(a[0]),\(a.count > 1 ? a[1] : "0")) " }; if let t = p["rotate"], t != "none" { s += "rotate(\(t)) " }; if let t = p["scale"], t != "none" { let a = corta(t, 32); s += "scale(\(a[0]),\(a.count > 1 ? a[1] : a[0])) " }; if let t = p["transform"], t != "none" { s += t }; return s }()
  lazy var z: Int = Int(p["z-index"] ?? "") ?? 0
  static func variables(_ s: String, _ v: [String: String], _ prof: Int = 0) -> String? { guard prof < 12, let r = s.range(of: "var(") else { return s }; var p = 1, i = r.upperBound; while i < s.endIndex { if s[i] == "(" { p += 1 } else if s[i] == ")" { p -= 1; if p == 0 { break } }; i = s.index(after: i) }; guard i < s.endIndex else { return nil }; let d = String(s[r.upperBound..<i]); let c = d.firstIndex(of: ","), k = limpio(String(c.map { d[..<$0] } ?? d[...])); guard let x = v[k] ?? c.map({ limpio(String(d[d.index(after: $0)...])) }) else { return nil }; return variables(String(s[..<r.lowerBound]) + x + String(s[s.index(after: i)...]), v, prof + 1) }
  static let lados = ["top", "right", "bottom", "left"], esq = ["top-left", "top-right", "bottom-right", "bottom-left"]
  func cuatro(_ v: String) -> [String] { let a = corta(v, 32); switch a.count { case 0: return ["0", "0", "0", "0"]; case 1: return [a[0], a[0], a[0], a[0]]; case 2: return [a[0], a[1], a[0], a[1]]; case 3: return [a[0], a[1], a[2], a[1]]; default: return Array(a[0..<4]) } }
  func borde(_ k: String, _ v: String) { p[k + "-width"] = "0"; p[k + "-style"] = "none"; p[k + "-color"] = "currentcolor"; for x in corta(v, 32) { let c = x.utf8.first ?? 0; if ["solid", "dashed", "dotted", "double", "none", "hidden", "groove", "ridge", "inset", "outset"].contains(x) { p[k + "-style"] = x } else if (c >= 48 && c <= 57) || c == 46 || x.hasPrefix("calc") || x.hasPrefix("clamp") || x.hasPrefix("min(") || x.hasPrefix("max(") { p[k + "-width"] = x } else { p[k + "-color"] = x } }; if p[k + "-style"] != "none" && !v.contains(where: { $0.isNumber }) { p[k + "-width"] = "3px" } }
  func pon(_ k: String, _ v: String, _ pa: Est?) { if v == "inherit" { p[k] = pa?.p[k]; return }; if v == "initial" || v == "unset" || v == "revert" { p[k] = Est.hereda.contains(k) && v != "initial" ? pa?.p[k] : nil; if k == "background" { p["background-image"] = nil; p["background-color"] = nil }; if k == "animation" { p["animation"] = nil }; return }
    switch k {
    case "margin", "padding": for (a, b) in zip(Est.lados, cuatro(v)) { p[k + "-" + a] = b }
    case "inset": for (a, b) in zip(Est.lados, cuatro(v)) { p[a] = b }
    case "margin-inline-start", "padding-inline-start": p[String(k.dropLast(13)) + "-left"] = v
    case "margin-inline-end", "padding-inline-end": p[String(k.dropLast(11)) + "-right"] = v
    case "margin-inline", "padding-inline": let a = corta(v, 32), q = String(k.dropLast(7)); if a.isEmpty { return }; p[q + "-left"] = a[0]; p[q + "-right"] = a.last!
    case "margin-block", "padding-block": let a = corta(v, 32), q = String(k.dropLast(6)); if a.isEmpty { return }; p[q + "-top"] = a[0]; p[q + "-bottom"] = a.last!
    case "inset-inline": let a = corta(v, 32); if a.isEmpty { return }; p["left"] = a[0]; p["right"] = a.last!
    case "inset-block": let a = corta(v, 32); if a.isEmpty { return }; p["top"] = a[0]; p["bottom"] = a.last!
    case "border": for a in Est.lados { borde("border-" + a, v) }
    case "border-top", "border-right", "border-bottom", "border-left": borde(k, v)
    case "border-width", "border-style", "border-color": let s = k.dropFirst(7); for (a, b) in zip(Est.lados, cuatro(v)) { p["border-\(a)-\(s)"] = b }
    case "border-radius": let d = corta(v, 47), a = cuatro(d.first ?? "0"), b = d.count > 1 ? cuatro(d[1]) : a; for i in 0..<4 { p["border-\(Est.esq[i])-radius"] = d.count > 1 ? a[i] + " " + b[i] : a[i] }
    case "outline": borde("outline", v)
    case "background": let L = corta(v, 44); p["background-color"] = nil; p["background-size"] = nil; p["background-position"] = nil; p["background-repeat"] = nil; var im: [String] = [], ta: [String] = [], po: [String] = [], re: [String] = []; for (i, c) in L.enumerated() { var g = "none", s = "auto", ps: [String] = [], r = "repeat", tras = false; for t in corta(c.replacingOccurrences(of: "/", with: c.contains("url(") ? "/" : " / "), 32) { if t.contains("gradient(") || t.hasPrefix("url(") { g = t } else if t == "/" { tras = true; s = "" } else if ["no-repeat", "repeat", "repeat-x", "repeat-y", "round", "space"].contains(t) { r = t } else if ["fixed", "scroll", "local", "border-box", "padding-box", "content-box", "none"].contains(t) { if t.hasSuffix("box") { p["background-origin"] = t; p["background-clip"] = t } } else if t == "text" { p["background-clip"] = "text" } else if ["center", "left", "right", "top", "bottom", "cover", "contain", "auto"].contains(t) || (t.utf8.first.map { ($0 >= 48 && $0 <= 57) || $0 == 45 || $0 == 46 } ?? false) || t.hasPrefix("calc") { if tras { s += (s.isEmpty ? "" : " ") + t } else { ps.append(t) } } else if i == L.count - 1 { p["background-color"] = t } }; im.append(g); ta.append(s); po.append(ps.isEmpty ? "0% 0%" : ps.joined(separator: " ")); re.append(r) }; p["background-image"] = im.joined(separator: ","); p["background-size"] = ta.joined(separator: ","); p["background-position"] = po.joined(separator: ","); p["background-repeat"] = re.joined(separator: ",")
    case "font": let a = corta(v.replacingOccurrences(of: " / ", with: "/"), 32); p["font-weight"] = "400"; p["font-style"] = "normal"; p["line-height"] = "normal"; for (i, t) in a.enumerated() { if t == "italic" { p["font-style"] = t } else if t == "normal" { continue } else if t == "bold" || (numero(t) != nil && !t.contains(".") && (numero(t) ?? 0) >= 100) { p["font-weight"] = t } else { let s = corta(t, 47); p["font-size"] = s[0]; if s.count > 1 { p["line-height"] = s[1] }; let f = a[(i + 1)...].joined(separator: " "); if !f.isEmpty && f != "inherit" { p["font-family"] = f } else if f == "inherit" { p["font-family"] = pa?.p["font-family"] }; break } }
    case "flex": let a = corta(v, 32); if v == "none" { p["flex-grow"] = "0"; p["flex-shrink"] = "0"; p["flex-basis"] = "auto" } else if v == "auto" { p["flex-grow"] = "1"; p["flex-shrink"] = "1"; p["flex-basis"] = "auto" } else { var n: [String] = [], b: String?; for t in a { if numero(t) != nil && n.count < 2 { n.append(t) } else { b = t } }; p["flex-grow"] = n.first ?? "1"; p["flex-shrink"] = n.count > 1 ? n[1] : "1"; p["flex-basis"] = b ?? "0px" }
    case "flex-flow": for t in corta(v, 32) { p[t.hasPrefix("row") || t.hasPrefix("col") ? "flex-direction" : "flex-wrap"] = t }
    case "gap", "grid-gap": let a = corta(v, 32); if a.isEmpty { return }; p["row-gap"] = a[0]; p["column-gap"] = a.last!
    case "place-items": let a = corta(v, 32); p["align-items"] = a[0]; p["justify-items"] = a.last!
    case "place-content": let a = corta(v, 32); p["align-content"] = a[0]; p["justify-content"] = a.last!
    case "place-self": let a = corta(v, 32); p["align-self"] = a[0]; p["justify-self"] = a.last!
    case "grid-column", "grid-row": let a = corta(v, 47); p[k + "-start"] = a[0]; p[k + "-end"] = a.count > 1 ? a[1] : "auto"
    case "grid-area": let a = corta(v, 47); if a.count == 1 { p["grid-area"] = a[0] }; p["grid-row-start"] = a[0]; p["grid-column-start"] = a.count > 1 ? a[1] : a[0]; p["grid-row-end"] = a.count > 2 ? a[2] : numero(a[0]) != nil ? "auto" : a[0]; p["grid-column-end"] = a.count > 3 ? a[3] : a.count > 1 ? "auto" : numero(a[0]) != nil ? "auto" : a[0]
    case "grid-template": let a = corta(v, 47); p["grid-template-rows"] = a[0]; if a.count > 1 { p["grid-template-columns"] = a[1] }
    case "overflow": let a = corta(v, 32); p["overflow-x"] = a[0]; p["overflow-y"] = a.last!
    case "-webkit-background-clip": p["background-clip"] = v
    case "-webkit-mask", "mask", "-webkit-mask-image": p["mask-image"] = v
    case "-webkit-clip-path": p["clip-path"] = v
    case "animation-name", "animation-delay", "animation-duration", "animation-iteration-count", "animation-timing-function", "animation-fill-mode", "animation-direction", "animation-play-state": p[k] = v
    case "animation": for q in p.keys where q.hasPrefix("animation-") { p[q] = nil }; p[k] = v
    default: p[k] = v } }
  init() {}
  init(_ d: [(String, String, Bool)], _ pa: Est?, _ tag: String) { if let a = pa { v = a.v; for k in Est.hereda { if let x = a.p[k] { p[k] = x } } }
    if Est.bloque.contains(tag) { p["display"] = tag == "li" ? "block" : "block" } else if tag == "button" || tag == "input" || tag == "select" { p["display"] = "inline-block"; p["text-align"] = "center"; p["padding-top"] = "1px"; p["padding-bottom"] = "1px"; p["padding-left"] = "6px"; p["padding-right"] = "6px" } else if ["script", "style", "head", "template", "link", "meta", "title", "noscript"].contains(tag) { p["display"] = "none" }
    if tag == "b" || tag == "strong" || tag == "h1" || tag == "h2" || tag == "h3" || tag == "h4" { p["font-weight"] = "700" }; if tag == "i" || tag == "em" { p["font-style"] = "italic" }; if tag == "small" { p["font-size"] = "0.8333em" }; if tag == "p" || tag == "ul" || tag == "ol" { p["margin-top"] = "1em"; p["margin-bottom"] = "1em" }; if tag == "ul" || tag == "ol" { p["padding-left"] = "40px" }; if tag == "h1" { p["font-size"] = "2em" }; if tag == "h2" { p["font-size"] = "1.5em" }; if tag == "h3" { p["font-size"] = "1.17em" }; if tag == "center" { p["display"] = "block"; p["text-align"] = "center" }
    for (k, x, _) in d where k.hasPrefix("--") { v[k] = x }
    for (k, x, _) in d where !k.hasPrefix("--") { guard let y = x.contains("var(") ? Est.variables(x, v) : x else { continue }; pon(k, y, pa) }
    let pf = pa?.fs ?? 16; let s = p["font-size"] ?? "\(pf)px"; switch s { case "small": fs = 13; case "smaller": fs = pf * 0.83; case "medium": fs = 16; case "large": fs = 18; case "larger": fs = pf * 1.2; case "x-large": fs = 24; default: fs = lon(s, pf).en(pf) ?? pf }; p["font-size"] = "\(fs)px"
    if let h = p["line-height"], h.hasSuffix("%") || h.hasSuffix("em"), let e = lon(h, fs).en(fs) { p["line-height"] = "\(e)px" }; if let h = p["letter-spacing"], h.hasSuffix("em"), let e = lon(h, fs).en(0) { p["letter-spacing"] = "\(e)px" } } }

final class Nodo { let id: Int; var tag = "" { didSet { nTag = Nombre.de(tag) } }
  var clases = Set<String>() { didSet { nCl = clases.map { Nombre.de("." + $0) } } }
  var ident = "" { didSet { nId = ident.isEmpty ? 0 : Nombre.de("#" + ident) } }
  var at: [String: String] = [:], nTag = 0, nId = 0, nCl: [Int] = [], texto = "", hijos: [Nodo] = [], inlT = "", inl: [(String, String, Bool)] = []; weak var padre: Nodo?; var e = Est(), antes: Nodo?, despues: Nodo?, foco = false, clave: [Int] = [], clA: [Int] = [], clD: [Int] = [], inlN = 0; weak var cb: Nodo?; var paE: Est?, cbx: CGFloat = 0, cby: CGFloat = 0
  var x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0, lineas: [Linea] = [], bor = [CGFloat](repeating: 0, count: 4), rel = [CGFloat](repeating: 0, count: 4), mar = [CGFloat](repeating: 0, count: 4), estX: CGFloat = 0, estY: CGFloat = 0, imin: CGFloat = -1, imax: CGFloat = -1, frag: [CGRect] = [], capa: Capa?, natW: CGFloat = 0, natH: CGFloat = 0, version = 0
  init(_ i: Int) { id = i }
  func vecino(_ d: Int) -> Nodo? { guard let L = padre?.hijos, var i = L.firstIndex(where: { $0 === self }) else { return nil }; i += d; while i >= 0 && i < L.count { if L[i].tag != "#text" { return L[i] }; i += d }; return nil }
  var lugar: (Int, Int) { var i = -1, n = 0; for h in padre?.hijos ?? [] where h.tag != "#text" { if h === self { i = n }; n += 1 }; return (i, n) }
  /// Hijos que ocupan lugar: incluye ::before y ::after, y abre los que usan display:contents.
  var cajas: [Nodo] = []
  func arma() { cajas = { var r: [Nodo] = []; if let a = antes { r.append(a) }; for h in hijos { if h.tag == "#text" { if !h.texto.isEmpty { r.append(h) } } else if h.e.display == "contents" { r += h.cajas } else if h.e.display != "none" { r.append(h) } }; if let a = despues { r.append(a) }; return r }() } }
