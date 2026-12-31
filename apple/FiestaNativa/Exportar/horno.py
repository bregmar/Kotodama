# Conecta el horno (App/motor/horno.js) a las cuentas largas del código original. Uso: horno.py Datos/juego
import sys,hashlib
D=sys.argv[1]
F=['three.js','fiesta-scene.js','fiesta-scene2.js','fiesta-fx.js','fiesta-lindo.js','fiesta-fx2.js','fiesta-rig.js','fiesta-anim.js','fiesta-boards.js','fiesta-nara.js','fiesta-noche.js','fiesta-jizo.js','fiesta-shibuya.js']
import os
ver=hashlib.sha1(b''.join(open(D+'/'+f,'rb').read() for f in F if os.path.exists(D+'/'+f))+open(os.path.dirname(os.path.abspath(__file__))+'/../App/motor/horno.js','rb').read()).hexdigest()[:10]
open(D+'/horno-version.js','w').write("var HORNOV='"+ver+"';\n")
def v(f,*P):
    p=D+'/'+f; t=open(p).read()
    for a,b in P:
        assert t.count(a)==1,(f,a[:80],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
# terreno de Sensō-ji, Chūreitō y Katsuō-ji
v('fiesta-scene.js',
 ("  const hs = new Float32Array(P.count); for (let i = 0; i < P.count; i++) {","  HORNO.tablero(B.id); const cocida = HORNO('suelo-' + B.id, [def, N.map(n => [n.x, n.z, n.y, n.br, n.deck, n.lift, n.nx])], () => {\n  const hs = new Float32Array(P.count); for (let i = 0; i < P.count; i++) {"),
 ("    cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b; }\n  geo.setAttribute('color'","    cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b; }\n  return [P.array, cols]; }); if (cocida[0] !== P.array) { P.array.set(cocida[0]); cols.set(cocida[1]); }\n  geo.setAttribute('color'"))
# terreno de los demás tableros
v('fiesta-scene2.js',
 ("  for (let i = 0; i < pa.count; i++) pa.setY(i, H(w, pa.getX(i), pa.getZ(i)));\n","  const alt = HORNO('alturas-' + B.id, w, () => { for (let i = 0; i < pa.count; i++) pa.setY(i, H(w, pa.getX(i), pa.getZ(i))); return [pa.array]; })[0]; if (alt !== pa.array) pa.array.set(alt);\n"),
 ("c = new TH.Color(), c2 = new TH.Color();\n  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), sl","c = new TH.Color(), c2 = new TH.Color();\n  const tinte = HORNO('tinte-' + B.id, w, () => { for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), sl"),
 ("    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }\n  pg.setAttribute('color'","    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }\n  return [cols]; })[0]; if (tinte !== cols) cols.set(tinte);\n  pg.setAttribute('color'"),
 ("FX.mood(st, S, w.mood);\n  // mar y olas","FX.mood(st, S, w.mood); HORNO.tablero(B.id);\n  // mar y olas"))
# agua con la orilla
v('fiesta-fx2.js',
 ("  const pos = [], e = [], idx = [], nx = xs.length; zs.forEach","  const cocida = HORNO.pieza('agua', [x0, x1, z0, z1, step, far], () => {\n  const pos = [], e = [], idx = [], nx = xs.length; zs.forEach"),
 ("idx.push(a, c, b, b, c, d); }\n  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new TH.Float32BufferAttribute(e, 1)); g.setIndex(idx); return g; };","idx.push(a, c, b, b, c, d); }\n  return [Float32Array.from(pos), Float32Array.from(e), pos.length / 3 > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx)]; });\n  const g = new TH.BufferGeometry(), BA = Object.getPrototypeOf(TH.Float32BufferAttribute); g.setAttribute('position', new BA(cocida[0], 3)); g.setAttribute('edge', new BA(cocida[1], 1)); g.setIndex(new BA(cocida[2], 1)); return g; };"))
# pasto y flores sueltas: una siembra fija por tablero y por estación
pone="(im, a, b, n) => { im.instanceMatrix.array.set(a); if (b.length) { im.setColorAt(0, new TH.Color()); im.instanceColor.array.set(b); } im.count = n; }"
v('fiesta-lindo.js',
 ("    for (let i = 0; i < N * 3 && k < N; i++) { const p = spot(i % (n * 3)); if (!p) continue; o.position.set(p[0] + rnd(","    const siembra = HORNO.pieza('pasto', [N, scale, cs.map(x => x.getHex())], () => {\n    for (let i = 0; i < N * 3 && k < N; i++) { const p = spot(i % (n * 3)); if (!p) continue; o.position.set(p[0] + rnd("),
 ("       im.setColorAt(k, c); k++; }\n","       im.setColorAt(k, c); k++; }\n    return [im.instanceMatrix.array, im.instanceColor ? im.instanceColor.array : new Float32Array(0), Uint32Array.of(k)]; });\n    if (siembra[0] !== im.instanceMatrix.array) { k = siembra[2][0]; ("+pone+")(im, siembra[0], siembra[1], k); }\n"),
 ("    for (let i = 0; i < N * 3 && k < N; i++) { const p = spot(i % (n * 3)); if (!p) continue; o.position.set(p[0], p[1] - .02, p[2]); o.rotation.set(rnd(","    const siembra = HORNO.pieza('flores', [N, pal, familia], () => {\n    for (let i = 0; i < N * 3 && k < N; i++) { const p = spot(i % (n * 3)); if (!p) continue; o.position.set(p[0], p[1] - .02, p[2]); o.rotation.set(rnd("),
 ("      B.setMatrixAt(k++, o.matrix); }\n","      B.setMatrixAt(k++, o.matrix); }\n    return [...flores, B].flatMap(im => [im.instanceMatrix.array, im.instanceColor ? im.instanceColor.array : new Float32Array(0)]).concat([Uint32Array.of(flores[0].count, flores[1].count, k)]); });\n    if (siembra[4] !== B.instanceMatrix.array) { k = siembra[6][2]; [...flores, B].forEach((im, i) => ("+pone+")(im, siembra[i * 2], siembra[i * 2 + 1], siembra[6][i])); }\n"))
# lugar de cada articulación, buscado entre todos los puntos del personaje
v('fiesta-rig.js',
 ("  const P = []; meshes.forEach(","  const muestra = meshes.map(o => { const a = o.geometry.attributes.position.array; let s = 0; for (let i = 0; i < a.length; i += 97) s = (s * 31 + Math.round(a[i] * 1e4)) | 0; return [a.length, s]; });\n  const postura = HORNO('postura-' + k, muestra, () => {\n  const P = []; meshes.forEach("),
 ("  // mueve los huesos (solo su posición; el giro de reposo se queda)","  return [Float64Array.from([x0, legH].concat(B.flatMap((b, i) => tgt[i] ? [tgt[i].x, tgt[i].y, tgt[i].z] : [NaN, NaN, NaN])))]; })[0];\n  const x0 = postura[0], legH = postura[1], hipY = bp[by.Hips].y, tgt = {}; B.forEach((b, i) => { const q = 2 + i * 3; if (postura[q] === postura[q]) tgt[i] = new TH.Vector3(postura[q], postura[q + 1], postura[q + 2]); });\n  // mueve los huesos (solo su posición; el giro de reposo se queda)"))
# pesos del esqueleto vuelto a armar
v('fiesta-rig.js',
 ("if (!si || !sw) return; const p = new TH.Vector3();\n","if (!si || !sw) return; const p = new TH.Vector3(); const R = HORNO('pesos-' + k + '-' + meshes.indexOf(o), [pos.count, si.array.length, x0, hipY, legR, armR, NB.map(v => [v.x, v.y, v.z])], () => {\n"),
 ("si.setXYZW(i, j, 0, 0, 0); sw.setXYZW(i, 1, 0, 0, 0); }\n","si.setXYZW(i, j, 0, 0, 0); sw.setXYZW(i, 1, 0, 0, 0); }\n    return [si.array, sw.array]; }); if (R[0] !== si.array) { si.array.set(R[0]); sw.array.set(R[1]); }\n"))
# vértices que apoyan en el suelo
v('fiesta-anim.js',
 ("    if (!indices) {\n      const celdas","    if (!indices) { indices = HORNO('pie-' + id + '-' + indice, clave, () => {\n      const celdas"),
 ("      indices = Array.from(celdas.values(), c => c.i);\n      huellas.set","      return [Uint32Array.from(celdas.values(), c => c.i)]; })[0];\n      huellas.set"))
# brazos del monje que no atraviesan la cabeza
v('fiesta.js',
 ("try { G.FZ_ANIM.clearHead(m, gl.animations); }","try { const L = gl.animations.flatMap(c => ['LeftArm', 'RightArm'].map(n => c.tracks.find(t => t.name === n + '.quaternion')).filter(Boolean)), R = HORNO('brazos-' + k, [gl.animations.map(c => [c.name, c.duration]), L.map(t => [t.values.length, t.values[0], t.values[t.values.length >> 1]])], () => { G.FZ_ANIM.clearHead(m, gl.animations); return L.map(t => t.values); }); L.forEach((t, i) => { t.values = R[i]; }); }"))
# mapa del pasto y pulido de normales: las mismas cuentas en C++ (App/Geo.cpp)
v('fiesta-cesped.js',
 ("  for (let i = 0; i < N * N; i++) { const a = dec(bG, i * 4, Y)","  const listo = typeof nCesped === 'function' && (() => { const E = []; if (prado) for (const a of S.nodes || []) for (const j of a.nx || []) { const b = S.nodes[j]; E.push(a.x, a.y, a.z, b.x, b.y, b.z); }\n    const paso = B.z / N, cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'), im = cx.createImageData(N, N), via = new Float32Array(N * N);\n    return nCesped(bG, bO, N, Y.y0, Y.r, cov, ao, gy, via, prado && E.length ? Float64Array.from(E) : null, paso, B.x + paso / 2, B.y + paso / 2, Math.max(2, Math.round(.55 / (B.z / N))), im.data) && (cx.putImageData(im, 0, 0), cv); })();\n  if (!listo) for (let i = 0; i < N * N; i++) { const a = dec(bG, i * 4, Y)"),
 ("  const via = new Float32Array(bO.buffer);\n  via.fill(0);\n  if (prado) cubrirSenderos(","  const via = new Float32Array(bO.buffer);\n  if (!listo) via.fill(0);\n  if (prado && !listo) cubrirSenderos("),
 ("  blur(ao, R);\n  const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'), im = cx.createImageData(N, N);","  if (!listo) blur(ao, R);\n  const cv = listo || document.createElement('canvas'); if (!listo) { cv.width = cv.height = N; const cx = cv.getContext('2d'), im = cx.createImageData(N, N);"),
 ("  cx.putImageData(im, 0, 0);\n  const tx = new TH.CanvasTexture(cv); tx.generateMipmaps = false;","  cx.putImageData(im, 0, 0); }\n  const tx = new TH.CanvasTexture(cv); tx.generateMipmaps = false;"))
v('fiesta-pulido.js',
 ("if (!n || n > 900000) return;\n","if (!n || n > 900000) return;\n  if (typeof nPule === 'function' && P.array instanceof Float32Array && P.itemSize === 3 && !P.normalized && !P.isInterleavedBufferAttribute) { const s = new Float32Array(n * 3); nPule(P.array, n, Math.cos(deg * Math.PI / 180), s); g.setAttribute('normal', new (T().Float32BufferAttribute)(s, 3)); return; }\n"))
