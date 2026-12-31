// Prueba aislada para macOS. La prepara revisa.py a partir de Puente.swift.
import Foundation
import CryptoKit

enum Bitacora { static func di(_ texto: String) { print(texto) } }
let carpeta = URL(fileURLWithPath: FileManager.default.currentDirectoryPath, isDirectory: true)
let suite = "guardado-prueba-" + UUID().uuidString
let ajustesPrueba = UserDefaults(suiteName: suite)!
defer { ajustesPrueba.removePersistentDomain(forName: suite) }

// GUARDADO

extension Guardado {
  static func comprueba() throws {
    let url = carpeta.appendingPathComponent("legado.json")
    let malla = try JSONDecoder().decode([String: String].self, from: Data(contentsOf: url))
    let ajena = malla.keys.first! + ",0"
    let progreso = ["fj:perfil": "Ágata", "idioma": "es", "fj:partida": "25", ajena: "0"]
    try JSONEncoder().encode(malla.merging(progreso) { _, _ in fatalError() }).write(to: archivo)
    precondition(actual.datos == progreso)
    escribe()
    precondition(lee().datos == progreso)
    let ajustesAnteriores = ajustesPrueba.data(forKey: "juego")!
    let archivoAnterior = try Data(contentsOf: archivo)
    for i in 1...25 {
      pon("ronda", String(i))
      if i % 2 == 0 { pendiente?.cancel(); encola() }
    }
    pon("idioma", nil)
    escribe()
    let final = actual.datos
    precondition(final["ronda"] == "25" && final["idioma"] == nil)
    precondition(lee().datos == final)
    let ajustesFinales = ajustesPrueba.data(forKey: "juego")!
    ajustesPrueba.set(ajustesAnteriores, forKey: "juego")
    precondition(lee().datos == final)
    ajustesPrueba.set(ajustesFinales, forKey: "juego")
    try archivoAnterior.write(to: archivo)
    precondition(lee().datos == final)
    try Data([0]).write(to: archivo)
    precondition(lee().datos == final)
    try FileManager.default.removeItem(at: archivo)
    precondition(lee().datos == final)
    ajustesPrueba.set(["idioma": "en"], forKey: "juego")
    precondition(lee().datos == ["idioma": "en"])
    print("Migración, 25 rondas, cierre con cambios pendientes y recuperación correctos")
  }
}
try Guardado.comprueba()
