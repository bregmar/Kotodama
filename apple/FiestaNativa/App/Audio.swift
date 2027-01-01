// Puente entre el Web Audio del juego y el mezclador en C++.
import AVFoundation
#if !HERMES
import JavaScriptCore
#endif

final class Audio {
  static let rate = 48000.0; let motor = AVAudioEngine(), cola = DispatchQueue(label: "sonidos", qos: .userInitiated), base: URL; var nodo: AVAudioSourceNode?; unowned let js: JSContext; var fFines: JSValue?, tmp = [Int32](repeating: 0, count: 256), aviso: NSObjectProtocol?
  init(_ c: JSContext, _ carpeta: URL, suena: Bool = true) { js = c; base = carpeta; sn_inicia(Audio.rate); puentes(); if suena { arranca() } }
  deinit { if let a = aviso { NotificationCenter.default.removeObserver(a) }; motor.stop() }
  func arranca() {
    #if os(tvOS) || os(iOS)
    try? AVAudioSession.sharedInstance().setCategory(.ambient); try? AVAudioSession.sharedInstance().setActive(true)
    #endif
    let f = AVAudioFormat(standardFormatWithSampleRate: Audio.rate, channels: 2)!; let n = AVAudioSourceNode(format: f) { _, _, k, l in let b = UnsafeMutableAudioBufferListPointer(l); guard b.count > 1, let i = b[0].mData, let d = b[1].mData else { return noErr }; sn_mezcla(i.assumingMemoryBound(to: Float.self), d.assumingMemoryBound(to: Float.self), Int32(k)); return noErr }
    nodo = n; motor.attach(n); motor.connect(n, to: motor.mainMixerNode, format: f); vuelve(); aviso = NotificationCenter.default.addObserver(forName: .AVAudioEngineConfigurationChange, object: motor, queue: .main) { [weak self] _ in self?.vuelve() } }
  // Consultar sólo al iniciar o al cambiar de salida, nunca en el hilo que mezcla.
  private var latencia: Double = 0.02
  func vuelve() { do {
    try motor.start()
    var salida = motor.outputNode.presentationLatency
    #if os(tvOS) || os(iOS)
    let sesion = AVAudioSession.sharedInstance()
    salida = max(salida, sesion.outputLatency + sesion.ioBufferDuration)
    #endif
    if salida.isFinite && salida > 0 { latencia = min(2, salida) }
  } catch { Bitacora.di("sonido sin salida: \(error.localizedDescription)") } }
  func calla(_ si: Bool) { if si { motor.pause() } else { vuelve() } }
  func ruta(_ u: String) -> URL? { if u.contains("..") { return nil }; let f = base.appendingPathComponent(u); return FileManager.default.fileExists(atPath: f.path) ? f : nil }
  /// Lee y decodifica fuera del hilo del juego.
  static func lee(_ u: URL) -> (Int32, Int, Double, Int)? { guard let a = try? AVAudioFile(forReading: u, commonFormat: .pcmFormatInt16, interleaved: true), a.length > 0, let b = AVAudioPCMBuffer(pcmFormat: a.processingFormat, frameCapacity: AVAudioFrameCount(a.length)) else { return nil }; do { try a.read(into: b) } catch { return nil }; guard let p = b.int16ChannelData?[0], b.frameLength > 0 else { return nil }; let c = Int(a.processingFormat.channelCount), n = Int(b.frameLength), r = a.processingFormat.sampleRate; return (sn_bufer16(p, Int32(c), Int32(n), r), n, r, c) }
  func fines() { let k = Int(sn_fines(&tmp, 256)); if k > 0 { if fFines == nil { fFines = js.objectForKeyedSubscript("sonFines") }; fFines?.call(withArguments: [tmp[0..<k].map { Int($0) }]) } }
  static func cuenta() -> (Int, Int) { var a: Int32 = 0, b: Int32 = 0; sn_cuenta(&a, &b); return (Int(a), Int(b)) }
  private func floats(_ v: JSValue) -> (UnsafeMutablePointer<Float>, Int)? { let c = js.jsGlobalContextRef; guard v.isObject, let o = v.jsValueRef else { return nil }; let n = JSObjectGetTypedArrayLength(c, o, nil); guard n > 0, let p = JSObjectGetTypedArrayBytesPtr(c, o, nil) else { return nil }; return ((p + JSObjectGetTypedArrayByteOffset(c, o, nil)).assumingMemoryBound(to: Float.self), n) }
  private func puentes() { let o = JSValue(newObjectIn: js)!; func pon(_ k: String, _ f: Any) { o.setObject(f, forKeyedSubscript: k as NSString) }
    let retardo: @convention(block) () -> Double = { [weak self] in self?.latencia ?? 0.02 }
    pon("retardo", retardo)
    let a: @convention(block) () -> Double = { sn_tiempo() }; pon("tiempo", a); let a2: @convention(block) () -> Double = { Double(sn_nivel()) }; pon("nivel", a2); let b: @convention(block) () -> Double = { Audio.rate }; pon("rate", b); let c: @convention(block) (Int32) -> Int32 = { sn_nodo($0) }; pon("nodo", c); let d: @convention(block) (Int32) -> Void = { sn_suelta($0) }; pon("suelta", d); let e: @convention(block) (Int32, Int32, Int32) -> Void = { sn_une($0, $1, $2) }; pon("une", e); let f: @convention(block) (Int32, Int32, Int32) -> Void = { sn_separa($0, $1, $2) }; pon("separa", f)
    let g: @convention(block) (Int32, Int32, Int32, Double, Double, Double) -> Void = { sn_evento($0, $1, $2, $3, $4, $5) }; pon("evento", g); let h: @convention(block) (Int32, Int32) -> Double = { sn_valor($0, $1) }; pon("valor", h); let i: @convention(block) (Int32, Int32, Double) -> Void = { sn_pon($0, $1, $2) }; pon("pon", i); let j: @convention(block) (Int32, Double, Double, Double) -> Void = { sn_arranca($0, $1, $2, $3) }; pon("arranca", j); let k: @convention(block) (Int32, Double) -> Void = { sn_para($0, $1) }; pon("para", k)
    let l: @convention(block) (Int32, Int32) -> Void = { sn_usa($0, $1) }; pon("usa", l); let m: @convention(block) (Int32, JSValue) -> Void = { [unowned self] n, v in if let (p, q) = floats(v) { sn_curva(n, p, Int32(q)) } }; pon("curva", m); let n: @convention(block) (Int32) -> Void = { sn_sueltaBufer($0) }; pon("sueltaBufer", n)
    let q: @convention(block) (Double, Int, JSValue) -> Int32 = { [unowned self] r, n, v in let c = Int(v.objectForKeyedSubscript("length").toInt32()); let P = (0..<c).compactMap { floats(v.atIndex($0)) }; guard P.count == c, c > 0, P.allSatisfy({ $0.1 >= n }) else { return 0 }; let L: [UnsafePointer<Float>?] = P.map { UnsafePointer($0.0) }; return L.withUnsafeBufferPointer { sn_bufer($0.baseAddress!, Int32(c), Int32(n), r) } }; pon("bufer", q)
    let r: @convention(block) (Int32, Int32, Int) -> JSValue? = { [unowned self] i, c, n in guard let v = js.objectForKeyedSubscript("Float32Array").construct(withArguments: [n]), let (p, m) = floats(v) else { return nil }; _ = sn_datos(i, c, p, Int32(m)); return v }; pon("datos", r)
    let s: @convention(block) (String) -> Int = { [unowned self] u in guard let f = ruta(u) else { return 0 }; return ((try? FileManager.default.attributesOfItem(atPath: f.path))?[.size] as? Int) ?? 0 }; pon("hay", s)
    let t: @convention(block) (String, JSValue) -> Void = { [weak self] u, cb in guard let y = self, let f = y.ruta(u) else { cb.call(withArguments: [0]); return }; 
      #if targetEnvironment(simulator)
      Bitacora.di("sonido \(u)")
      #endif
      y.cola.async { let x = Audio.lee(f); DispatchQueue.main.async { if let (id, n, r, c) = x { cb.call(withArguments: [Int(id), n, r, c]) } else { Bitacora.di("sonido sin leer \(u)"); cb.call(withArguments: [0]) } } } }; pon("lee", t)
    js.setObject(o, forKeyedSubscript: "nSon" as NSString) }
}
