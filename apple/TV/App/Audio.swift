import AVFoundation

/// Efectos breves de confirmación y contacto. Una sola voz, sin colas ni descargas.
final class Audio {
    private let motor = AVAudioEngine()
    private let voz = AVAudioPlayerNode()
    private let formato = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)
    private var banco: [Int: AVAudioPCMBuffer] = [:]
    init() {
        guard let formato = formato else { return }
        motor.attach(voz)
        motor.connect(voz, to: motor.mainMixerNode, format: formato)
    }
    func parar() {
        if motor.isRunning { voz.stop(); motor.pause() }
    }
    func tocar(_ hz: Int) {
        guard hz > 0, let formato = formato else { return }
        if !motor.isRunning {
            do { try motor.start() } catch { return }
        }
        let tono = min(1500, max(120, hz / 10 * 10))
        if banco[tono] == nil {
            guard let buf = AVAudioPCMBuffer(pcmFormat: formato, frameCapacity: 4410),
                  let muestras = buf.floatChannelData?[0] else { return }
            buf.frameLength = buf.frameCapacity
            for i in 0..<Int(buf.frameLength) {
                let t = Double(i) / formato.sampleRate
                let fase = 2 * Double.pi * Double(tono) * t * (1.04 - t)
                let env = min(1, t * 350) * pow(max(0, 1 - 10*t), 3)
                muestras[i] = Float((sin(fase) + 0.16*sin(2.02*fase)) * env * 0.19)
            }
            banco[tono] = buf
        }
        if let buf = banco[tono] {
            voz.scheduleBuffer(buf, at: nil, options: .interrupts)
            if !voz.isPlaying { voz.play() }
        }
    }
}
