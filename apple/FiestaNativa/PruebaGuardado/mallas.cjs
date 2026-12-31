// Ejecutar mediante revisa.py. Los modelos y los guiones se leen de la exportación de prueba.
const fs = require('node:fs'), vm = require('node:vm'), crypto = require('node:crypto')
const assert = require('node:assert/strict')
const raiz = process.argv[2] + '/', modelos = raiz + 'img/fiesta/pj3d/'
Object.assign(globalThis, {
  window: globalThis, self: globalThis, ProgressEvent: class {}, K: {games: {}}, localStorage: {},
  nReloj: () => 0, nGuarda: () => assert.fail('Un modelo ha escrito en la partida')
})
for (const f of ['three', 'geo', 'horno-version', 'horno', 'fiesta-rig']) {
  vm.runInThisContext(fs.readFileSync(f + '.js', 'utf8'), {filename: f + '.js'})
}

// Usamos el mismo descompresor que tvOS. No hacen falta texturas para comparar vértices.
const programa = fs.readFileSync(raiz + 'apple/FiestaNativa/Exportar/modelos.js', 'utf8')
const descomprime = new Function('r', 'k', 'D', 'read', 'R', 'S', 'writeFile',
  programa.slice(programa.indexOf('const texto='), programa.indexOf('D.ready.then')) +
  programa.slice(programa.indexOf('  const b=read'), programa.indexOf('writeFile(S+k+')) + 'return t')
const fd = fs.openSync('pares.bin', 'w'), claves = {}
const escribe = a => fs.writeSync(fd, Buffer.from(a.buffer, a.byteOffset, a.byteLength))
let fin, bloques = 0
globalThis.nGuardaMalla = (a, t, p, d, n, q, o) => {
  if (fin) fin()
  claves[String(a)] = String(t)
  escribe(new Uint32Array([t, p, d, n, q, a.byteLength, o.byteLength]))
  escribe(a)
  escribe(o)
  fin = () => escribe(a)
  bloques++
  return false // JS ejecuta el camino alternativo. Se contrasta con Geo.cpp byte a byte.
}
async function prueba() {
  await THREE.MeshoptDecoder.ready
  const lista = fs.readdirSync(modelos).filter(f => f.endsWith('.glb'))
  for (const f of lista) {
    const k = f.slice(0, -4)
    const b = descomprime(f, k, THREE.MeshoptDecoder, p => fs.readFileSync(p), modelos, '', () => {})
    const n = new DataView(b.buffer).getUint32(12, true)
    const j = JSON.parse(new TextDecoder().decode(b.slice(20, 20 + n)))
    j.meshes.forEach(m => m.primitives.forEach(p => delete p.material))
    delete j.textures
    delete j.images
    delete j.materials
    j.buffers[0].uri = 'data:application/octet-stream;base64,' + Buffer.from(b.slice(28 + n)).toString('base64')
    const scene = await new THREE.GLTFLoader().parseAsync(JSON.stringify(j), '')
    K.games.FZ_RIG(scene, k)
    if (fin) fin()
    fin = null
  }
  fs.closeSync(fd)
  const swift = fs.readFileSync(raiz + 'apple/FiestaNativa/App/pagina/Puente.swift', 'utf8')
  const firmas = new Set(Array.from(swift.matchAll(/"([a-zA-Z0-9+/]{43}=)"/g), m => m[1]))
  for (const [clave, tipo] of Object.entries(claves)) {
    const firma = crypto.createHash('sha256').update(tipo + ':' + clave).digest('base64')
    assert.ok(firmas.has(firma), 'Revisar modelo cambiado sin eliminar las firmas antiguas')
  }
  assert.equal(bloques, 39)
  assert.equal(Object.keys(claves).length, 39)
  fs.writeFileSync('legado.json', JSON.stringify(claves))
  console.log(lista.length, 'personajes,', bloques, 'firmas, 0 llamadas a nGuarda')
}
prueba().catch(e => { console.error(e.stack); process.exitCode = 1 })
