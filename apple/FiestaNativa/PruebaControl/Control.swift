// Maneja la app instalada con el control remoto simulado y comprueba los textos en los dos idiomas.
import XCTest

final class Control: XCTestCase {
  func ve(_ a: XCUIApplication, _ s: String, _ t: Double = 9) { let ok = a.staticTexts[s].waitForExistence(timeout: t); let c = XCTAttachment(screenshot: XCUIScreen.main.screenshot()); c.name = s; c.lifetime = .keepAlways; add(c); XCTAssertTrue(ok, "no apareció: \(s)") }
  func partida(_ idioma: String, _ t: [String]) { continueAfterFailure = false; let a = XCUIApplication(bundleIdentifier: "jp.kotodama.fiestanativa"), r = XCUIRemote.shared; a.launchArguments = ["-AppleLanguages", "(\(idioma))", "--dado", "3"]; a.launch()
    ve(a, t[0]); sleep(2); r.press(.select); ve(a, t[1]); XCTAssertTrue(a.staticTexts[t[2]].exists); sleep(1); r.press(.select); ve(a, t[3], 7); XCTAssertTrue(a.staticTexts[t[4]].exists); r.press(.right); sleep(1); let c = XCTAttachment(screenshot: XCUIScreen.main.screenshot()); c.name = "derecha"; c.lifetime = .keepAlways; add(c); r.press(.left); sleep(1); r.press(.right); r.press(.select); ve(a, t[5], 8); a.terminate() }
  func carrera(_ idioma: String, _ t: [String]) { continueAfterFailure = false; let a = XCUIApplication(bundleIdentifier: "jp.kotodama.fiestanativa"), r = XCUIRemote.shared; a.launchArguments = ["-AppleLanguages", "(\(idioma))", "--carrera"]; a.launch(); ve(a, t[0]); ve(a, t[1]); let fin = Date().addingTimeInterval(28); while Date() < fin && !a.staticTexts[t[2]].exists { for _ in 0..<8 { r.press(.select) } }; ve(a, t[2], 3); a.terminate() }
  func testPartidaES() { partida("es", ["Jugador 1", "¡Tu turno!", "Pulsa para golpear el dado", "Elige el camino", "◀ ▶ para elegir · Pulsa para seguir", "Compu Azul"]) }
  func testPartidaEN() { partida("en", ["Player 1", "Your turn!", "Press to hit the dice", "Choose your path", "◀ ▶ to choose · Press to go", "Blue CPU"]) }
  func testCarreraEN() { carrera("en", ["Temple race!", "Press, press, press!", "+10 coins"]) }
}
