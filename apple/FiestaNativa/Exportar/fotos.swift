// Saca una foto de cada video de «Cómo se juega» para la lista de minijuegos de la tele.
// swift Exportar/fotos.swift carpeta-de-videos carpeta-de-fotos
import AVFoundation
import AppKit

let de = URL(fileURLWithPath: CommandLine.arguments[1]), a = URL(fileURLWithPath: CommandLine.arguments[2])
try? FileManager.default.createDirectory(at: a, withIntermediateDirectories: true)
/// Cuánto detalle tiene el cuadro: evita quedarse con uno liso o en transición.
func detalle(_ i: CGImage) -> Double {
  let w = 64, h = 36; var p = [UInt8](repeating: 0, count: w * h)
  let c = CGContext(data: &p, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
  c.draw(i, in: CGRect(x: 0, y: 0, width: w, height: h)); var s = 0.0
  for y in 1..<h { for x in 1..<w { let q = Double(p[y * w + x]); s += abs(q - Double(p[y * w + x - 1])) + abs(q - Double(p[(y - 1) * w + x])) } }
  return s
}
let L = try FileManager.default.contentsOfDirectory(at: de, includingPropertiesForKeys: nil).filter { $0.pathExtension == "mp4" }
DispatchQueue.concurrentPerform(iterations: L.count) { n in
  let v = AVURLAsset(url: L[n]), g = AVAssetImageGenerator(asset: v); g.appliesPreferredTrackTransform = true; g.maximumSize = CGSize(width: 400, height: 225); g.requestedTimeToleranceBefore = .zero; g.requestedTimeToleranceAfter = .zero
  let T = [0.8, 0.87, 0.93].compactMap { f in try? g.copyCGImage(at: CMTime(seconds: CMTimeGetSeconds(v.duration) * f, preferredTimescale: 600), actualTime: nil) }
  guard let i = T.max(by: { detalle($0) < detalle($1) }), let j = NSBitmapImageRep(cgImage: i).representation(using: .jpeg, properties: [.compressionFactor: 0.8]) else { return print("sin foto: \(L[n].lastPathComponent)") }
  try? j.write(to: a.appendingPathComponent(L[n].deletingPathExtension().lastPathComponent + ".jpg"))
}
