// Música con vuelta cruzada (como musica.js) y efectos cortos.
import AVFoundation

final class Sonido {
  static let uno = Sonido(); private var fx: [String: [AVAudioPlayer]] = [:], turno: [String: Int] = [:], tema = "", ya: AVAudioPlayer?, viejos: [AVAudioPlayer] = [], reloj: Timer?
  private let vuelta: [String: Double] = ["sensoji": 1.75, "minijuego": 0.75], nivel: [String: Float] = ["sensoji": 0.46, "minijuego": 0.42]
  private func abre(_ n: String, _ e: String) -> AVAudioPlayer? { guard let u = Bundle.main.url(forResource: n, withExtension: e, subdirectory: "sonidos"), let p = try? AVAudioPlayer(contentsOf: u) else { Bitacora.di("error sonido \(n)"); return nil }; p.prepareToPlay(); return p }
  private init() { try? AVAudioSession.sharedInstance().setCategory(.ambient); try? AVAudioSession.sharedInstance().setActive(true); for n in ["paso", "ficha", "pierde", "gira", "golpe", "evento", "ya", "mueve"] { fx[n] = (0..<3).compactMap { _ in abre(n, "wav") } }; for n in ["j-gana", "j-pierde"] { fx[n] = [abre(n, "mp3")].compactMap { $0 } } }
  func toca(_ n: String, _ v: Float = 1) { guard let l = fx[n], !l.isEmpty else { return }; let k = turno[n, default: 0]; turno[n] = k + 1; let p = l[k % l.count]; p.currentTime = 0; p.volume = v; p.play() }
  func musica(_ n: String) { if n == tema { return }; tema = n; lanza(0, 1.1); reloj?.invalidate(); let r = Timer(timeInterval: 0.2, repeats: true) { [weak self] _ in guard let s = self, let p = s.ya else { return }; if p.duration - p.currentTime < 2.5 { s.lanza(s.vuelta[s.tema] ?? 0, 2.4) }; s.viejos.removeAll { !$0.isPlaying || $0.volume < 0.001 } }; RunLoop.main.add(r, forMode: .common); reloj = r }
  private func lanza(_ t: Double, _ cruce: Double) { if let p = ya { p.setVolume(0, fadeDuration: cruce); viejos.append(p) }; guard let p = abre(tema, "mp3") else { ya = nil; return }; p.currentTime = t; p.volume = 0; p.play(); p.setVolume(nivel[tema] ?? 0.45, fadeDuration: cruce); ya = p; Bitacora.di("musica \(tema) suena \(p.isPlaying)") }
}
