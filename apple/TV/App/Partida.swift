import UIKit
import JavaScriptCore

/// Un solo contexto sin navegador. Las reglas y los dibujos viajan en el paquete firmado.
final class Partida {
    enum Fallo: Error { case recurso(String), motor(String), cuadro }
    private let contexto: JSContext
    private let salon: JSValue
    static let ancho = 448, alto = 252
    private let espacio = CGColorSpaceCreateDeviceRGB()
    private let formato = CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue)
        .union(.byteOrder32Big)
    private(set) var margen = 0
    private(set) var frecuencia = 0
    private(set) var enInicio = true

    init() throws {
        guard let js = JSContext() else { throw Fallo.motor("JSContext") }
        contexto = js
        js.evaluateScript("var K = {games:{}};")
        for archivo in ["PincelTV", "fiesta-pixel-reparto", "fiesta-arcade", "fiesta-arcade-juegos",
                        "fiesta-arcade-mina", "fiesta-arcade-pista", "fiesta-arcade-paisajes",
                        "Idiomas", "Ruta", "Salon"] {
            guard let url = Bundle.main.url(forResource: archivo, withExtension: "js")
                else { throw Fallo.recurso(archivo) }
            js.evaluateScript(try String(contentsOf: url, encoding: .utf8), withSourceURL: url)
            if let error = js.exception { throw Fallo.motor(error.toString() ?? archivo) }
        }
        guard let tv = js.objectForKeyedSubscript("SalonTV"), tv.isObject else { throw Fallo.motor("SalonTV") }
        salon = tv
        let idioma = Locale.preferredLanguages.first?.hasPrefix("es") == true ? "es" : "en"
        let guardado = UserDefaults.standard.string(forKey: "salon1") ?? ""
        tv.invokeMethod("arrancar", withArguments: [idioma, guardado, UIAccessibility.isReduceMotionEnabled])
        if let error = js.exception { throw Fallo.motor(error.toString() ?? "arrancar") }
    }

    func pausar() { salon.invokeMethod("pausar", withArguments: []); guardar() }

    private func guardar() {
        if let dato = salon.invokeMethod("guardar", withArguments: []), dato.isString,
           let texto = dato.toString(), texto.utf8.count < 16384 {
            UserDefaults.standard.set(texto, forKey: "salon1")
        }
    }

    /// Lee el único Uint32Array al terminar la simulación. La copia del búfer
    /// se hace antes de cualquier otra llamada a JavaScriptCore.
    func cuadro(pasos: Int, entradas: [[Double]], atras: Bool) throws -> CGImage {
        guard let estado = salon.invokeMethod("avanzar", withArguments: [pasos, entradas, atras]),
              contexto.exception == nil, estado.isObject else {
            throw Fallo.motor(contexto.exception?.toString() ?? "avanzar")
        }
        margen = Int(estado.forProperty("margen").toInt32())
        frecuencia = Int(estado.forProperty("sonido").toInt32())
        enInicio = estado.forProperty("inicio").toBool()
        if estado.forProperty("guardar").toBool() { guardar() }
        guard let datos = estado.forProperty("pixels"), datos.isObject else { throw Fallo.cuadro }
        let ctx = contexto.jsGlobalContextRef
        let total = Self.ancho * Self.alto * 4
        var error: JSValueRef?
        guard let arreglo = JSValueToObject(ctx, datos.jsValueRef, &error), error == nil,
              JSObjectGetTypedArrayByteLength(ctx, arreglo, &error) == total, error == nil,
              let origen = JSObjectGetTypedArrayBytesPtr(ctx, arreglo, &error), error == nil else {
            throw Fallo.cuadro
        }
        let copia = Data(bytes: origen, count: total)
        guard let proveedor = CGDataProvider(data: copia as CFData),
              let imagen = CGImage(width: Self.ancho, height: Self.alto, bitsPerComponent: 8, bitsPerPixel: 32,
                  bytesPerRow: Self.ancho * 4, space: espacio, bitmapInfo: formato,
                  provider: proveedor, decode: nil, shouldInterpolate: false, intent: .defaultIntent)
              else { throw Fallo.cuadro }
        return imagen
    }
}
