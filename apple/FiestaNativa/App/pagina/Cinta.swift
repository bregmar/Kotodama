// Videos de demostración: cada <video> de la página es una capa de AVPlayer dentro de su caja.
import AVFoundation
#if !HERMES
import JavaScriptCore
#endif

final class Cinta { static var todas: [Int: Cinta] = [:]
  let p = AVPlayer(), capa = AVPlayerLayer(); var ritmo: Float = 1, bucle = true, anda = false, fin: NSObjectProtocol?
  init(_ u: URL, _ b: Bool, _ mudo: Bool) { bucle = b; p.isMuted = mudo; p.allowsExternalPlayback = false; p.preventsDisplaySleepDuringVideoPlayback = false; capa.player = p; capa.actions = Capa.quieto; capa.videoGravity = .resizeAspect; let i = AVPlayerItem(url: u); p.actionAtItemEnd = .none; p.replaceCurrentItem(with: i)
    fin = NotificationCenter.default.addObserver(forName: .AVPlayerItemDidPlayToEndTime, object: i, queue: .main) { [weak self] _ in guard let s = self else { return }; if s.bucle { s.p.seek(to: .zero) } else { s.anda = false; s.p.pause() } } }
  deinit { if let f = fin { NotificationCenter.default.removeObserver(f) }; p.pause(); p.replaceCurrentItem(with: nil) }
  /// Tiempo, duración, si avanza y si falló.
  var estado: [Double] { let d = p.currentItem?.duration.seconds ?? 0; return [p.currentTime().seconds, d.isFinite ? d : 0, anda && p.timeControlStatus == .playing ? 1 : 0, p.currentItem?.status == .failed ? 1 : 0] }
}
extension Motor {
  func puentesCinta() { let q = pagina
    let ab: @convention(block) (Int, String, Bool, Bool) -> Bool = { i, u, b, m in Cinta.todas[i] = nil; guard !u.isEmpty, let f = Dibujos.ruta(u) else { q.quitaCinta(i); return false }; let c = Cinta(f, b, m); Cinta.todas[i] = c; q.ponCinta(i, c.capa); return true }; pon("nCintaAbre", ab)
    let mu: @convention(block) (Int, String, Double) -> Void = { i, o, x in guard let c = Cinta.todas[i] else { return }; switch o { case "anda": c.anda = true; c.p.playImmediately(atRate: c.ritmo); case "para": c.anda = false; c.p.pause(); case "ritmo": c.ritmo = Float(x); if c.anda { c.p.rate = c.ritmo }; case "va": c.p.seek(to: CMTime(seconds: x, preferredTimescale: 600), toleranceBefore: .zero, toleranceAfter: .zero); default: break } }; pon("nCinta", mu)
    let es: @convention(block) (Int) -> [Double] = { Cinta.todas[$0]?.estado ?? [] }; pon("nCintaEstado", es) }
}
extension Pagina {
  func ponCinta(_ i: Int, _ c: AVPlayerLayer) { quitaCinta(i); cintas[i] = c; if let n = nodos[i] { porPintar.append(n) }; sinPintar = true }
  func quitaCinta(_ i: Int) { guard let c = cintas.removeValue(forKey: i) else { return }; c.removeFromSuperlayer(); (c as? AVPlayerLayer)?.player = nil }
}
