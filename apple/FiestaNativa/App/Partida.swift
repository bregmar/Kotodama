// Turnos, dado, carrera y marcador de la muestra. Las reglas viven en reglas.js.
import UIKit
import Metal
import simd
import JavaScriptCore

let ES = !(Locale.preferredLanguages.first ?? "es").hasPrefix("en")
func L(_ es: String, _ en: String) -> String { ES ? es : en }
func suave(_ x: Double) -> Float { let k = Float(min(1, max(0, x))); return k * k * (3 - 2 * k) }
let NOMBRES = [L("Jugador 1", "Player 1"), L("Compu Azul", "Blue CPU"), L("Compu Amarillo", "Yellow CPU"), L("Compu Verde", "Green CPU")]
let COLORES = [UIColor(red: 0.95, green: 0.3, blue: 0.42, alpha: 1), UIColor(red: 0.24, green: 0.56, blue: 0.98, alpha: 1), UIColor(red: 0.97, green: 0.74, blue: 0.12, alpha: 1), UIColor(red: 0.22, green: 0.76, blue: 0.46, alpha: 1)]

struct Figura { var p: SIMD3<Float>, giro: Float, talla: Float, clip = "idle"
  var matriz: simd_float4x4 { let c = cos(giro) * talla, s = sin(giro) * talla; return simd_float4x4(SIMD4(c, 0, -s, 0), SIMD4(0, talla, 0, 0), SIMD4(s, 0, c, 0), SIMD4(p, 1)) } }

final class Dado { // cubo con puntos, con el mismo formato de vértice que el tablero
  let v: MTLBuffer, i: MTLBuffer, n: Int
  init(_ dev: MTLDevice, flecha: Bool = false) {
    var V = Data(), I: [UInt32] = []; func h(_ x: Float) -> UInt16 { let b = x.bitPattern, e = Int((b >> 23) & 255) - 112; return e <= 0 ? 0 : UInt16(e << 10 | Int(b >> 13) & 1023) }
    func ver(_ p: SIMD3<Float>, _ n: SIMD3<Float>, _ c: SIMD3<Float>) { withUnsafeBytes(of: (p.x, p.y, p.z)) { V.append(contentsOf: $0) }; for k in [n.x, n.y, n.z, 0] { V.append(UInt8(bitPattern: Int8(max(-127, min(127, k * 127))))) }; V.append(contentsOf: [UInt8](repeating: 0, count: 8)); for k in [c.x, c.y, c.z, 1, 0, 0, 0, 0.25] { withUnsafeBytes(of: h(k)) { V.append(contentsOf: $0) } } }
    if flecha { let q: [SIMD3<Float>] = [[-0.5, 0.45, -0.5], [0.5, 0.45, -0.5], [0.5, 0.45, 0.5], [-0.5, 0.45, 0.5]], b = SIMD3<Float>(0, -0.45, 0), o: SIMD3<Float> = [1, 0.5, 0.02]; for k in 0..<4 { for (x, y, z) in [(q[k], q[(k + 1) % 4], b), (q[k], q[(k + 1) % 4], SIMD3<Float>(0, 0.45, 0))] { var n = normalize(cross(y - x, z - x)); if dot(n, (x + y + z) / 3) < 0 { n = -n }; for p in [x, y, z] { I.append(UInt32(V.count / 40)); ver(p, n, o) } } } } else {
    let ejes: [(SIMD3<Float>, SIMD3<Float>)] = [([0, 0, 1], [1, 0, 0]), ([0, 1, 0], [1, 0, 0]), ([1, 0, 0], [0, 0, -1]), ([-1, 0, 0], [0, 0, 1]), ([0, -1, 0], [1, 0, 0]), ([0, 0, -1], [-1, 0, 0])] // caras 1 a 6
    let q: Float = 0.27, pt: [[SIMD2<Float>]] = [[[0, 0]], [[-q, -q], [q, q]], [[-q, -q], [0, 0], [q, q]], [[-q, -q], [q, q], [-q, q], [q, -q]], [[-q, -q], [q, q], [-q, q], [q, -q], [0, 0]], [[-q, -q], [q, q], [-q, q], [q, -q], [-q, 0], [q, 0]]]
    let N = 10 // cara redondeada: esfera inflada hacia el cubo
    for (f, (n, u)) in ejes.enumerated() { let w = cross(n, u), b = UInt32(V.count / 40)
      for y in 0...N { for x in 0...N { let c = n * 0.5 + u * (Float(x) / Float(N) - 0.5) + w * (Float(y) / Float(N) - 0.5), d = simd_clamp(c, SIMD3(repeating: -0.4), SIMD3(repeating: 0.4)), m = normalize(c - d); ver(d + m * 0.1, m, [0.96, 0.94, 0.88]) } }
      for y in 0..<N { for x in 0..<N { let a = b + UInt32(y * (N + 1) + x), e = a + UInt32(N + 1); I += [a, a + 1, e + 1, a, e + 1, e] } }
      for o in pt[f] { let b = UInt32(V.count / 40), c = n * 0.504 + u * o.x + w * o.y, r: Float = f == 0 ? 0.15 : 0.085, col: SIMD3<Float> = f == 0 ? [0.75, 0.02, 0.04] : [0.03, 0.02, 0.05]; ver(c, n, col); for k in 0..<18 { let a = Float(k) / 18 * 2 * .pi; ver(c + (u * cos(a) + w * sin(a)) * r, n, col); I += [b, b + 1 + UInt32(k), b + 1 + UInt32((k + 1) % 18)] } } } }
    v = V.withUnsafeBytes { dev.makeBuffer(bytes: $0.baseAddress!, length: V.count, options: .storageModeShared)! }; i = dev.makeBuffer(bytes: I, length: I.count * 4, options: .storageModeShared)!; n = I.count }
  /// Giro que deja la cara `k` mirando hacia +z.
  static func cara(_ k: Int) -> simd_quatf { [simd_quatf(angle: 0, axis: [0, 1, 0]), simd_quatf(angle: .pi / 2, axis: [1, 0, 0]), simd_quatf(angle: -.pi / 2, axis: [0, 1, 0]), simd_quatf(angle: .pi / 2, axis: [0, 1, 0]), simd_quatf(angle: -.pi / 2, axis: [1, 0, 0]), simd_quatf(angle: .pi, axis: [0, 1, 0])][k - 1] }
  func pinta(_ e: MTLRenderCommandEncoder, _ t: MTLRenderPipelineState, _ m: simd_float4x4, _ tablero: MTLBuffer) {
    var x: [Float] = [m.columns.0, m.columns.1, m.columns.2, m.columns.3].flatMap { [$0.x, $0.y, $0.z] } + [1, 1, 1, 0]; e.setRenderPipelineState(t); e.setCullMode(.none); e.setVertexBuffer(v, offset: 0, index: 0); e.setVertexBytes(&x, length: 64, index: 2); e.drawIndexedPrimitives(type: .triangle, indexCount: n, indexType: .uint32, indexBuffer: i, indexBufferOffset: 0); e.setVertexBuffer(tablero, offset: 0, index: 0) }
}

final class Marcador: UIView { // letra y tarjetas grandes: se lee desde el sillón
  var fichas: [UILabel] = [], tarjetas: [UIView] = []; let centro = UILabel(), pista = UILabel(), ronda = UILabel()
  static func letra(_ t: CGFloat) -> UIFont { let f = UIFont.systemFont(ofSize: t, weight: .heavy); return UIFont(descriptor: f.fontDescriptor.withDesign(.rounded) ?? f.fontDescriptor, size: t) }
  required init?(coder: NSCoder) { nil }
  override init(frame: CGRect) { super.init(frame: frame); isUserInteractionEnabled = false; let w: CGFloat = 400, h: CGFloat = 132, W = frame.width, H = frame.height
    for i in 0..<4 { let c = UIView(frame: CGRect(x: i % 2 == 0 ? 90 : W - 90 - w, y: i < 2 ? 64 : H - 60 - h, width: w, height: h)); c.backgroundColor = UIColor(red: 0.1, green: 0.06, blue: 0.2, alpha: 0.82); c.layer.cornerRadius = 30; c.layer.borderWidth = 6; c.layer.borderColor = COLORES[i].cgColor
      let n = UILabel(frame: CGRect(x: 28, y: 14, width: w - 50, height: 44)); n.text = NOMBRES[i]; n.font = Self.letra(36); n.textColor = COLORES[i]; let f = UILabel(frame: CGRect(x: 28, y: 58, width: w - 50, height: 62)); f.font = Self.letra(50); f.textColor = .white; c.addSubview(n); c.addSubview(f); addSubview(c); tarjetas.append(c); fichas.append(f) }
    for (l, y, t) in [(ronda, 64, 38), (centro, 190, 84), (pista, Int(H) - 150, 44)] { l.frame = CGRect(x: 500, y: CGFloat(y), width: W - 1000, height: CGFloat(t) * 1.4); l.font = Self.letra(CGFloat(t)); l.textColor = .white; l.textAlignment = .center; l.adjustsFontSizeToFitWidth = true; l.layer.shadowOpacity = 0.9; l.layer.shadowRadius = 8; l.layer.shadowOffset = CGSize(width: 0, height: 4); addSubview(l) } }
  func pon(_ f: [Int], _ r: Int, _ turno: Int) { ronda.text = L("Templo Sensō-ji · Ronda \(r)", "Sensō-ji Temple · Round \(r)"); for i in 0..<4 { fichas[i].text = L("\(f[i]) fichas", "\(f[i]) coins"); tarjetas[i].transform = i == turno ? CGAffineTransform(scaleX: 1.07, y: 1.07) : .identity; tarjetas[i].layer.borderWidth = i == turno ? 10 : 5 } }
}

final class Partida {
  enum Fase { case vuelo, espera, gira, camina, elige, efecto, aviso, carrera, final }
  let N: [SIMD3<Float>], js: JSContext; var fig: [Figura] = [], fase = Fase.vuelo, desde = 0.0, turno = 0, ronda = 1, fichas = [10, 10, 10, 10], camino: [Int] = [], valor = 1, texto = "", mini = false, auto = false, golpe = false, quien = 0, humanos = 1, faltan = 0, opciones: [Int] = [], sel = 0, forzado = 0, pasos = 0, flecha = false
  var pista: [SIMD3<Float>] = [], av: [Float] = [0, 0, 0, 0], vel: [Float] = [0, 0, 0, 0], gano = -1, antes = 0.0; var dadoEn: simd_float4x4?; weak var marco: Marcador? { didSet { marco?.pon(fichas, ronda, 0) } }
  var ojo: SIMD3<Float>?, mira = SIMD3<Float>(); let largo: Float
  init(_ c: [String: Any], _ per: [Personaje]) {
    let n = c["n"] as! [[String: Any]]; N = n.map { SIMD3(($0["x"] as! NSNumber).floatValue, ($0["y"] as! NSNumber).floatValue, ($0["z"] as! NSNumber).floatValue) }; js = JSContext()!; js.exceptionHandler = { _, e in Bitacora.di("error reglas \(e?.toString() ?? "")") }
    js.evaluateScript(try! String(contentsOf: Bundle.main.url(forResource: "reglas", withExtension: "js")!, encoding: .utf8)); _ = js.objectForKeyedSubscript("empezar").call(withArguments: [n, c["inicio"]!, 4])
    for p in per.suffix(4) { let r = p.raiz; fig.append(Figura(p: SIMD3(r.columns.3.x, r.columns.3.y, r.columns.3.z), giro: atan2(r.columns.2.x, r.columns.2.z), talla: length(SIMD3(r.columns.0.x, r.columns.0.y, r.columns.0.z)))) }
    var k = c["inicio"] as! Int, l: Float = 0; for _ in 0..<13 { let q = ((n[k]["nx"] as! [NSNumber]).first!).intValue; pista.append(N[k]); l += distance(N[k], N[q]); k = q }; pista.append(N[k]); largo = l }
  func aplica(_ f: String, _ x: Int) { let r = js.objectForKeyedSubscript(f).call(withArguments: [x])!.toDictionary()!; func e(_ k: String) -> Int { (r[k] as! NSNumber).intValue }; valor = e("dado"); faltan = e("faltan"); let c = e("cambio"), s = r["estado"] as! [AnyHashable: Any]
    camino = (r["camino"] as! [NSNumber]).map { $0.intValue }; opciones = (r["opciones"] as! [NSNumber]).map { $0.intValue }; orden = opciones.indices.sorted { N[opciones[$0]].x < N[opciones[$1]].x }; sel = 0; if !opciones.isEmpty { return }
    fichas = (s["fichas"] as! [NSNumber]).map { $0.intValue }; turno = (s["turno"] as! NSNumber).intValue; mini = (r["minijuego"] as! NSNumber).boolValue; gana = c; texto = c > 0 ? L("+\(c) fichas", "+\(c) coins") : c < 0 ? L("\(c) fichas", "\(c) coins") : L("¡Casilla especial!", "Special space!") }
  func mueve(_ d: Int, _ i: Int = 0) { if fase == .elige, i == quien, quien < humanos { let n = min(orden.count - 1, max(0, sel + d)); if n != sel { sel = n; Sonido.uno.toca("mueve") } } }
  var orden: [Int] = [], gana = 0
  func pulsa(_ i: Int = 0) { if fase == .carrera { vel[i] = min(6.5, vel[i] + 1.0) } else if i == quien || fase == .vuelo { golpe = true } }
  func ir(_ f: Fase, _ t: Double, _ s: String = "", _ p: String = "") { fase = f; desde = t; golpe = false; marco?.centro.text = s; marco?.pista.text = p }
  func en(_ d: Float) -> (SIMD3<Float>, SIMD3<Float>) { var r = max(0, d); for i in 1..<pista.count { let l = distance(pista[i - 1], pista[i]); if r <= l || i == pista.count - 1 { let u = (pista[i] - pista[i - 1]) / l; return (pista[i - 1] + u * min(r, l), u) }; r -= l }; return (pista[0], [0, 0, 1]) }
  func turnoNuevo(_ t: Double) { quien = turno; ir(.espera, t, turno == 0 && humanos == 1 ? L("¡Tu turno!", "Your turn!") : NOMBRES[turno], turno < humanos ? L("Pulsa para golpear el dado", "Press to hit the dice") : ""); marco?.pon(fichas, ronda, turno) }

  func avanza(_ t: Double) {
    let dt = Float(min(0.05, t - antes)); antes = t; let e = t - desde; dadoEn = nil; flecha = false; let i = quien, cab = fig[i].p + SIMD3(0, 2.35, 0)
    func dado(_ q: simd_quatf, _ p: SIMD3<Float>, _ z: Float) { let m = simd_float4x4(q); dadoEn = simd_float4x4(m.columns.0 * z, m.columns.1 * z, m.columns.2 * z, SIMD4(p, 1)) }
    let azar = simd_quatf(angle: Float(t * 9), axis: normalize([1, 0.7, 0.3]))
    if fase == .espera || fase == .final, let o = ojo { for k in 0..<4 where k == i || fase == .espera && distance(fig[k].p, fig[i].p) < 5 { gira(k, atan2(o.x - fig[k].p.x, o.z - fig[k].p.z), dt) } }
    switch fase {
    case .vuelo: if directo { directo = false; prepara(t) } else if e > 6 || golpe && e > 1 { turnoNuevo(t) }
    case .espera: dado(azar, cab, suave(e * 3) * 0.62); if golpe && i < humanos && e > 0.4 || e > (i < humanos && !auto ? 8 : 1.6) { fig[i].clip = "jump"; aplica("tirar", forzado > 0 ? forzado : Int.random(in: 1...6)); Sonido.uno.toca("golpe"); Sonido.uno.toca("gira"); ir(.gira, t) }
    case .gira: if e < 0.35 { dado(azar, cab, 0.62) } else { let g = simd_quatf(angle: atan2((ojo ?? cab).x - cab.x, (ojo ?? cab).z - cab.z), axis: [0, 1, 0]); dado(g * Dado.cara(valor), cab + SIMD3(0, 0.25 * Float(exp(-e * 4) * abs(sin(e * 14))), 0), 0.62 + 0.2 * suave((e - 0.35) * 5)) }; if e > 1.6 { fig[i].clip = "walk"; salida = fig[i].p; pasos = 0; ir(.camina, t, "\(valor)") }
    case .camina: let paso = 0.55, k = Int(e / paso); if k > pasos { pasos = k; Sonido.uno.toca("paso", 0.7) }; if k >= camino.count - 1 { if camino.count > 1 { fig[i].p = N[camino.last!] }
      if !opciones.isEmpty { fig[i].clip = "idle"; let h = i < humanos; ir(.elige, t, h ? L("Elige el camino", "Choose your path") : NOMBRES[i], h ? L("◀ ▶ para elegir · Pulsa para seguir", "◀ ▶ to choose · Press to go") : "") } else { fig[i].p += SIMD3(Float(i % 2) * 0.7 - 0.35, 0, Float(i / 2) * 0.7 - 0.35); fig[i].clip = gana < 0 ? "bow" : "cheer"; Sonido.uno.toca(gana > 0 ? "ficha" : gana < 0 ? "pierde" : "evento"); marco?.pon(fichas, ronda, i); ir(.efecto, t, texto) } } else { let a = k == 0 ? salida : N[camino[k]], b = N[camino[k + 1]], f = Float(e / paso - Double(k)); fig[i].p = a + (b - a) * f; let d = b - a; gira(i, atan2(d.x, d.z), dt); marco?.centro.text = "\(faltan + camino.count - 1 - k)" }
    case .elige: let h = i < humanos && !auto, q = N[opciones[orden[sel]]]; flecha = true; dado(simd_quatf(angle: Float(t * 2.5), axis: [0, 1, 0]), q + SIMD3(0, 1.5 + 0.18 * Float(sin(t * 5)), 0), 1); if !h && e < 0.05 { sel = Int.random(in: 0..<orden.count) }; gira(i, atan2(q.x - fig[i].p.x, q.z - fig[i].p.z), dt)
      if h && golpe && e > 0.3 || e > (h ? 12 : 1.3) { aplica("elegir", orden[sel]); Sonido.uno.toca("mueve"); fig[i].clip = "walk"; salida = fig[i].p; pasos = 0; ir(.camina, t) }
    case .efecto: if let o = ojo { gira(i, atan2(o.x - fig[i].p.x, o.z - fig[i].p.z), dt) }; if e > 1.8 { fig[i].clip = "idle"; if mini { prepara(t) } else { turnoNuevo(t) } }
    case .aviso: carriles(dt); if e > 3 { Sonido.uno.toca("ya"); ir(.carrera, t, L("¡Ya!", "Go!"), L("¡Pulsa, pulsa, pulsa!", "Press, press, press!")) }
    case .carrera: if e > 1 { marco?.centro.text = "" }; for k in 0..<4 { if k >= humanos || auto { vel[k] += (3.0 + Float(k) * 0.12 + 0.8 * sin(Float(t) * (0.8 + Float(k) * 0.37) + Float(k) * 2) - vel[k]) * dt * 2 } else { vel[k] *= exp(-1.15 * dt) }; av[k] += vel[k] * dt; fig[k].clip = vel[k] > 0.4 ? "run" : "idle"; if av[k] >= largo && gano < 0 { gano = k } }; carriles(dt)
      if gano >= 0 || e > 30 { if gano < 0 { gano = av.indices.max { av[$0] < av[$1] }! }; let s = js.objectForKeyedSubscript("premio").call(withArguments: [gano, 10])!.toDictionary()!; fichas = (s["fichas"] as! [NSNumber]).map { $0.intValue }; ronda = (s["ronda"] as! NSNumber).intValue; for k in 0..<4 { fig[k].clip = k == gano ? "cheer" : "idle" }; quien = gano; Sonido.uno.toca(gano < humanos ? "j-gana" : "j-pierde", 0.6); marco?.pon(fichas, ronda, gano); ir(.final, t, L("¡Gana \(NOMBRES[gano])!", "\(NOMBRES[gano]) wins!"), L("+10 fichas", "+10 coins")) }
    case .final: if e > 4 { for k in 0..<4 { fig[k].p = guardadas[k]; fig[k].clip = "idle" }; ojo = nil; Sonido.uno.musica("sensoji"); turnoNuevo(t) } }
  }
  var guardadas: [SIMD3<Float>] = []; var salida = SIMD3<Float>(), directo = false
  func gira(_ i: Int, _ a: Float, _ dt: Float) { var d = (a - fig[i].giro).truncatingRemainder(dividingBy: 2 * .pi); if d > .pi { d -= 2 * .pi }; if d < -.pi { d += 2 * .pi }; fig[i].giro += d * min(1, dt * 12) }
  func prepara(_ t: Double) { guardadas = fig.map { $0.p }; av = [0, 0, 0, 0]; vel = av; gano = -1; ojo = nil; Sonido.uno.musica("minijuego"); ir(.aviso, t, L("¡Carrera al templo!", "Temple race!"), L("Pulsa muy rápido para correr", "Press fast to run")); marco?.pon(fichas, ronda, -1) }
  func carriles(_ dt: Float) { for k in 0..<4 { let (p, u) = en(av[k]), l = normalize(cross(SIMD3<Float>(0, 1, 0), u)); let q = p + l * (Float(k) - 1.5) * 0.5; fig[k].p = fase == .aviso ? q : simd_mix(fig[k].p, q, SIMD3(repeating: min(1, dt * 14))); gira(k, atan2(u.x, u.z), dt) } }

  func camara(_ t: Double) -> (SIMD3<Float>, SIMD3<Float>) {
    var o: SIMD3<Float>, m: SIMD3<Float>, r: Float = 0.06
    switch fase {
    case .vuelo: let a = Float(t - desde) * 0.16 + 0.35; return (SIMD3(2 + sin(a) * 29, 19, -2 + cos(a) * 29), SIMD3(1, 0, -2))
    case .aviso, .carrera: let (p, u) = en((av.max()! + av.reduce(0, +) / 4) / 2 + 1); o = p - u * 7 + SIMD3(0, 5.2, 0); m = p + u * 2.5 + SIMD3(0, 0.6, 0); r = 0.05
    case .elige: let p = (fig[quien].p + opciones.reduce(SIMD3<Float>()) { $0 + N[$1] }) / Float(1 + opciones.count); o = p + SIMD3(0, 6.6, 6); m = p + SIMD3(0, 0.5, 0); r = 0.09
    case .camina: let p = fig[quien].p; o = p + SIMD3(0.8, 4.6, 5.4); m = p + SIMD3(0, 0.75, 0); r = 0.09
    default: let p = fig[quien].p; o = p + SIMD3(0.5, 3.1, 3.5); m = p + SIMD3(0, 1.45, 0); r = 0.09 }
    guard let v = ojo else { ojo = o; mira = m; return (o, m) }; let k = SIMD3<Float>(repeating: r); ojo = simd_mix(v, o, k); mira = simd_mix(mira, m, k); return (ojo!, mira) }
}
