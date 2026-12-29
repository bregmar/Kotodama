import UIKit
import GameController

@main
final class Fiesta: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let ventana = UIWindow(frame: UIScreen.main.bounds)
        ventana.rootViewController = Pantalla()
        ventana.makeKeyAndVisible()
        window = ventana
        return true
    }
    func applicationWillResignActive(_ application: UIApplication) {
        (window?.rootViewController as? Pantalla)?.suspender()
    }
    func applicationDidBecomeActive(_ application: UIApplication) {
        (window?.rootViewController as? Pantalla)?.reanudar()
    }
}

final class Pantalla: UIViewController {
    private let imagen = UIView()
    private let audio = Audio()
    private var juego: Partida?
    private var enlace: CADisplayLink?
    private var anterior: CFTimeInterval = 0
    private var acumulado = 0.0
    private var margen = 0
    private var pulsadas = Set<UIPress.PressType>()
    private var toque = false, atras = false
    private var mandos = [GCController?](repeating: nil, count: 4)
    private var menuPrevio = false
    private var remoto: GCMicroGamepad?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.045, green: 0.038, blue: 0.12, alpha: 1)
        imagen.layer.magnificationFilter = .nearest
        imagen.layer.minificationFilter = .nearest
        view.addSubview(imagen)
        do { juego = try Partida() } catch { mostrar(error); return }
        NotificationCenter.default.addObserver(self, selector: #selector(actualizarMandos),
            name: .GCControllerDidConnect, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(actualizarMandos),
            name: .GCControllerDidDisconnect, object: nil)
        actualizarMandos()
        reanudar()
    }
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let b = view.bounds
        let escala = min(b.width / CGFloat(Partida.ancho), b.height / CGFloat(Partida.alto)) * (1 - CGFloat(margen) / 50)
        let ancho = CGFloat(Partida.ancho) * escala, alto = CGFloat(Partida.alto) * escala
        imagen.frame = CGRect(x: (b.width-ancho)/2, y: (b.height-alto)/2, width: ancho, height: alto)
    }
    private func mostrar(_ error: Error) {
        enlace?.invalidate(); enlace = nil
        let aviso = UILabel(frame: view.bounds.insetBy(dx: 125, dy: 85))
        aviso.autoresizingMask = [.flexibleWidth,.flexibleHeight]
        aviso.numberOfLines = 0
        aviso.textAlignment = .center
        aviso.textColor = .white
        aviso.text = "Kotodama Fiesta Japan\n\n" + String(describing: error)
        view.addSubview(aviso)
        juego = nil
    }
    @objc private func actualizarMandos() {
        remoto = GCController.controllers().first { $0.extendedGamepad == nil && $0.microGamepad != nil }?.microGamepad
        remoto?.allowsRotation = false
        remoto?.reportsAbsoluteDpadValues = true
        let lista = GCController.controllers().filter { $0.extendedGamepad != nil }
        let anteriores = mandos.compactMap { $0 }
        let salio = anteriores.contains { viejo in !lista.contains { $0 === viejo } }
        for i in mandos.indices {
            if let mando = mandos[i], !lista.contains(where: { $0 === mando }) { mandos[i] = nil }
        }
        for mando in lista where !mandos.contains(where: { $0 === mando }) {
            if let i = mandos.firstIndex(where: { $0 == nil }) { mandos[i] = mando }
        }
        if salio { juego?.pausar(); limpiar() }
    }
    private func limpiar() {
        pulsadas.removeAll(); toque = false; atras = false
        anterior = 0; acumulado = 0
    }
    func suspender() {
        enlace?.invalidate(); enlace = nil; juego?.pausar()
        limpiar(); audio.parar()
    }
    func reanudar() {
        guard enlace == nil, juego != nil else { return }
        limpiar()
        let reloj = CADisplayLink(target: self, selector: #selector(tick(_:)))
        reloj.preferredFramesPerSecond = 60
        reloj.add(to: .main, forMode: .common)
        enlace = reloj
    }
    override func pressesBegan(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        var sistema = Set<UIPress>()
        for p in presses {
            // Los gamepads se leen por su propia plaza, nunca como otra
            // pulsación del Siri Remote en J1.
            if p.type == .menu {
                if juego?.enInicio != false { sistema.insert(p) } else { atras = true }
            } else if p.type == .playPause { atras = true }
            else if p.type == .select || [.leftArrow,.rightArrow,.upArrow,.downArrow].contains(p.type) {
                if !mandos.contains(where: { $0 != nil }) {
                    pulsadas.insert(p.type)
                    if p.type == .select { toque = true }
                }
            } else { sistema.insert(p) }
        }
        if !sistema.isEmpty { super.pressesBegan(sistema, with: event) }
    }
    override func pressesEnded(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        for p in presses { pulsadas.remove(p.type) }
        super.pressesEnded(presses, with: event)
    }
    override func pressesCancelled(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        limpiar(); super.pressesCancelled(presses, with: event)
    }
    private func leer() -> [[Double]] {
        func dir(_ a: UIPress.PressType, _ b: UIPress.PressType) -> Double {
            (pulsadas.contains(a) ? 1.0 : 0) - (pulsadas.contains(b) ? 1.0 : 0)
        }
        func eje(_ stick: Float, _ dpad: Float) -> Double {
            let x = abs(dpad) > 0.2 ? dpad : stick
            return abs(x) < 0.16 ? 0 : Double(x)
        }
        var menu = false
        var datos: [[Double]] = []
        for mando in mandos {
            guard let pad = mando?.extendedGamepad else { datos.append([]); continue }
            let x = eje(pad.leftThumbstick.xAxis.value,pad.dpad.xAxis.value)
            let y = eje(pad.leftThumbstick.yAxis.value,pad.dpad.yAxis.value)
            let a = pad.buttonA.isPressed || pad.buttonX.isPressed
            menu = menu || pad.buttonMenu.isPressed || pad.buttonB.isPressed
            datos.append([x,-y,a ? 1 : 0])
        }
        if menu && !menuPrevio { atras = true }
        menuPrevio = menu
        if datos.allSatisfy({ $0.isEmpty }) {
            let x = dir(.rightArrow,.leftArrow)
            let y = dir(.downArrow,.upArrow)
            let dx = eje(remoto?.dpad.xAxis.value ?? 0, 0)
            let dy = eje(remoto?.dpad.yAxis.value ?? 0, 0)
            let accion = toque || pulsadas.contains(.select) || remoto?.buttonA.isPressed == true
            datos[0] = [x == 0 ? dx : x, y == 0 ? -dy : y, accion ? 1 : 0]
        }
        return datos
    }
    @objc private func tick(_ reloj: CADisplayLink) {
        guard let juego = juego else { return }
        let delta = anterior == 0 ? 1.0/60.0 : max(0, min(0.1, reloj.timestamp - anterior))
        anterior = reloj.timestamp; acumulado += delta
        let pasos = min(6, Int((acumulado + 0.000001) * 60))
        guard pasos > 0 else { return }
        acumulado -= Double(pasos)/60
        let controles = leer()
        defer { toque = false; atras = false }
        do {
            let cuadro = try juego.cuadro(pasos: pasos, entradas: controles, atras: atras)
            if margen != juego.margen { margen = juego.margen; view.setNeedsLayout() }
            CATransaction.begin(); CATransaction.setDisableActions(true)
            imagen.layer.contents = cuadro
            CATransaction.commit()
            audio.tocar(juego.frecuencia)
        } catch { mostrar(error) }
    }
}
