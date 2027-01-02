// Generar las postales en el Mac de compilación. Cero filtros durante la navegación.
import Foundation
import CoreGraphics
import ImageIO
let dir = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let fotos = try FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)
var cuenta = 0
for url in fotos where url.pathExtension == "webp" {
    guard let archivo = CGImageSourceCreateWithURL(url as CFURL, nil),
          let imagen = CGImageSourceCreateImageAtIndex(archivo, 0, nil) else { fatalError(url.lastPathComponent) }
    let escala = min(1, 720 / Double(max(imagen.width, imagen.height)))
    let w = Int(Double(imagen.width) * escala), h = Int(Double(imagen.height) * escala)
    guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
                              space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue) else { fatalError() }
    ctx.interpolationQuality = .high
    ctx.draw(imagen, in: CGRect(x: 0, y: 0, width: CGFloat(w), height: CGFloat(h)))
    let ruta = url.deletingPathExtension().appendingPathExtension("gris.png")
    guard let foto = ctx.makeImage(),
          let out = CGImageDestinationCreateWithURL(ruta as CFURL, "public.png" as CFString, 1, nil) else { fatalError() }
    CGImageDestinationAddImage(out, foto, nil)
    precondition(CGImageDestinationFinalize(out))
    cuenta += 1
}
precondition(cuenta >= 11)
print("Postales en tinta", cuenta)
