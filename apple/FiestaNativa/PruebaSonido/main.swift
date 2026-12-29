import Foundation
import JavaScriptCore
@_silgen_name("JSSynchronousGarbageCollectForDebugging") func junta(_ c: JSContextRef)
enum Bitacora { static func di(_ s: String) { print(s) } }
let js = JSContext()!; js.exceptionHandler = { _, e in print("ERROR \(e!)") }
let au = Audio(js, URL(fileURLWithPath: CommandLine.arguments[2]), suena: false)
for f in ["App/motor/audio.js", "PruebaSonido/casos.js"] { js.evaluateScript(try! String(contentsOfFile: f, encoding: .utf8)) }
var L = [Float](repeating: 0, count: 48000), D = L, sale: [String: Any] = [:]
js.evaluateScript("var REAL=new AudioContext(),fin=0;")
for k in js.evaluateScript("Object.keys(CASOS)").toArray() as! [String] {
  js.evaluateScript("{const t0=REAL.currentTime;const mueve=(o,ns)=>new Proxy(o,{get:(x,p)=>{const v=x[p];if(typeof v==='function')return (...a)=>{if(/AtTime$/.test(p)){a[p==='cancelScheduledValues'?0:1]+=t0}if(p==='start'||p==='stop')a[0]=(a[0]||0)+t0;const r=v.apply(x,a.map(q=>q&&q._x||q));return r&&typeof r==='object'?mueve(r):r};if(p==='_x')return x;return v instanceof AudioParam?mueve(v):v},set:(x,p,v)=>{x[p]=v&&v._x||v;return true}});const g=REAL.createGain();g.connect(REAL.destination);globalThis.G0=g;CASOS['\(k)'](mueve(REAL),g)}")
  sn_mezcla(&L, &D, 48000); js.setObject(L, forKeyedSubscript: "aL" as NSString); js.setObject(D, forKeyedSubscript: "aD" as NSString); sale[k] = js.evaluateScript("resume(aL,aD)").toArray(); js.evaluateScript("G0.disconnect()"); sn_mezcla(&L, &D, 4800); au.fines() }
if let f = CommandLine.arguments.dropFirst(3).first, let (id, n, r, c) = Audio.lee(URL(fileURLWithPath: f)) { print("lee \(f.split(separator: "/").last!): bufer \(id), \(n) muestras, \(r) Hz, \(c) canales") }
let t = CFAbsoluteTimeGetCurrent(); js.evaluateScript("for(let i=0;i<60;i++){CASOS.bus(REAL,REAL.destination)}"); sn_mezcla(&L, &D, 48000); print(String(format: "60 voces x3: %.1f ms por segundo de sonido; nodos %@", (CFAbsoluteTimeGetCurrent() - t) * 1000, "\(Audio.cuenta())"))
js.evaluateScript("G0=0"); for _ in 0..<6 { junta(js.jsGlobalContextRef); RunLoop.main.run(until: Date().addingTimeInterval(0.15)); au.fines(); sn_mezcla(&L, &D, 48000) }; sn_mezcla(&L, &D, 48000); print("después: \(Audio.cuenta())")
try! JSONSerialization.data(withJSONObject: sale).write(to: URL(fileURLWithPath: CommandLine.arguments[1]))
