# Fluidez en la tele: lo que daba tirones a media partida se prepara mientras se ve el tren de carga.
import sys
D = sys.argv[1] if len(sys.argv) > 1 else 'Datos/juego'
def v(f, a, b):
    p = f'{D}/{f}'; s = open(p, encoding='utf8').read(); assert s.count(a) == 1, (f, a, s.count(a)); open(p, 'w', encoding='utf8').write(s.replace(a, b))
# Las piezas de la Ruleta del Destino, para dibujarlas una vez antes de que haga falta.
v('fiesta-ruleta.js', "G.FZ_RULETA = { spin,", "G.FZ_RULETA = { spin, piezas: () => `<div class=\"ru-bg\"><i class=\"ru-rays\"></i><i class=\"ru-vig\"></i></div><div class=\"ru-top\"><div class=\"ru-kan\">運命のルーレット</div><div class=\"ru-tit\">¡RULETA DEL DESTINO!</div></div><div class=\"ru-stage\"><div class=\"ru-wheel\"><div class=\"ru-rot\">${wheelSVG()}</div>${frameSVG(24)}<div class=\"ru-hub\"><b>運</b><span class=\"ru-mult\"></span></div><div class=\"ru-pin\">${flapSVG()}</div></div></div>`,")
v('fiesta.js', "await pasoCarga(.55);", "window.ensaya && !test && await ensaya(MINI, esc); await pasoCarga(.55);")
# Pausa: cuadros por segundo y cuadro más largo del último minuto en cada pantalla. Se calcula al abrirla y no sale del aparato.
v('fiesta-mando.js', """<div class="kmd-lugar">${esc(B.n).replace(/-/g, '&#8209;')}</div>""", """<div class="kmd-lugar">${esc(B.n).replace(/-/g, '&#8209;')}</div>${window.nRitmo ? `<div class="kmd-ritmo" data-notr>${PB._ritmo ??= nRitmo((document.documentElement.lang || '').startsWith('en')) + (window.pausaLarga ? '<br>' + esc(pausaLarga((document.documentElement.lang || '').startsWith('en'))).replace('   |   ', '<br>') : '')}</div>` : ''}""")
# Música: el tema de cada tablero suena siempre. Las melodías cortas que lo callaban (Shibuya pixelado, tinta, cielo y agua) casi no se oían en la tele y dejaban el tablero en silencio.
v('fiesta-oido.js', "if(!nombre||!musica.on||", "if(true||!nombre||!musica.on||")
v('musica.js', "const VOL = { inicio: .5, minijuego: .42, duelo: .42 };", "const VOL = { inicio: .55, minijuego: .6, duelo: .6 };")
v('musica.js', "vol = VOL[k] || .46;", "vol = VOL[k] || .72;")
v('musica.js', "templo: [-.8,.78,.28]", "templo: [-.8,.9,.28]")
# Pantallas gigantes de Shibuya: fuera de cámara seguían dibujándose y dos veces por segundo se pagaba todo junto (35-39 ms). Si nadie ha visto el dibujo anterior, no se hace otro.
v('fiesta-shibuya.js', "if (acc < 1 / fps) return; acc = 0; draw(g, cw, ch, t);", "if (acc < 1 / fps || g.o?.length) return; acc = 0; draw(g, cw, ch, t);")
# Protege al Daruma en inglés: el consejo nuevo quedaba en español, pegado a una frase ya traducida.
v('fiesta-ediciones.js', '"Los sacos viajan más rápido.", "Lanza cuando el abanico esté en otro lado."', '...(window.KFJ && KFJ.en ? ["The sacks fly faster.", "Throw when the fan is on another side."] : ["Los sacos viajan más rápido.", "Lanza cuando el abanico esté en otro lado."])')
# Mikoshi veloz: la calle, los puestos y las casas se dibujaban en un solo cuadro largo (0.8 s) al entrar. Ahora van uno por cuadro, detrás de la cortina.
for a, b in (("    street(st, sc, L);\n", "    const respira = () => new Promise(r => kPause.raf(r)); G.FZ_ARMANDO = (G.FZ_ARMANDO || 0) + 1; await respira(); street(st, sc, L); await respira();\n"),
             ("    barrio(sc, L, tall);\n", "    await respira(); barrio(sc, L, tall); await respira();\n"),
             ("    // Cintas de la procesión. Cada tramo", "    await respira();\n    // Cintas de la procesión. Cada tramo"),
             ("    const P = []; for (const tm of TM) for (let j = 0;", "    await respira(); const P = []; for (const tm of TM) for (let j = 0;"),
             ("    // Una sombra compartida conserva el contacto", "    G.FZ_ARMANDO = Math.max(0, G.FZ_ARMANDO - 1);\n    // Una sombra compartida conserva el contacto")):
    v('fiesta-eq-mikoshi.js', a, b)
# La cortina de los minijuegos se abría a los 0.54 s aunque la escena siguiera armándose: se veían tirones y personajes que aparecían de uno en uno.
# Ahora espera a que no falte ningún personaje y haya cuatro cuadros seguidos sin trabajo pesado (3 s como mucho). Vale igual para la pantalla de los duelos.
# Cada una empieza de cero: un minijuego que falló o se cerró cargando no deja esperando a la siguiente, y si se sale de la partida se quita enseguida.
v('cine.js', "  const wipe = (fn, e = '⛩️') => new Promise(res => {", """  const armando = n => { const g = K().games; if (g && n != null) g.FZ_ARMANDO = n; return g?.FZ_ARMANDO || 0; };
  const alListo = (out, abre) => { const partida = K().games?._fz?.(); let quieto = 0, ya = 0, antes = nReloj(); const t0 = antes, suelta = () => { ya = 1; armando(0); }; Promise.resolve(out).then(suelta, suelta); window.TAPADO = (window.TAPADO || 0) + 1;
    const mira = () => { if (K().games?._fz?.() !== partida) suelta(); const n = nReloj(); quieto = !armando() && !window.ENTIBIA && n - antes < 90 ? quieto + 1 : 0; antes = n; if (ya && !window.ENTIBIA || quieto > 3 || n - t0 > 3000) { window.TAPADO--; window.ENTIBIA = 0; abre(); } else requestAnimationFrame(mira); }; requestAnimationFrame(mira); };
  const wipe = (fn, e = '⛩️') => new Promise(res => {""")
v('cine.js', "let out; try { out = fn && fn(); } catch (er) { console.error(er); } w.classList.add('out'); try { SND.back(0); } catch (er) {} setTimeout(() => w.remove(), 700);",
  "let out; const abre = () => { w.classList.add('out'); try { SND.back(0); } catch (er) {} setTimeout(() => w.remove(), 700); }, juego = fn && (k === 'grupo' || k === 'duelo' || k === 'premio'); if (juego) armando(0); try { out = fn && fn(); } catch (er) { console.error(er); } if (juego) alListo(out, abre); else abre();")
v('cine.js', "done = true; despedir?.(); let out; try { out = fn && fn(); } catch (er) { console.error(er); } v.classList.add('out'); try { SND.back(0); } catch (er) {}\n      setTimeout(() => v.remove(), 700);",
  "done = true; let out; const abre = () => { despedir?.(); v.classList.add('out'); try { SND.back(0); } catch (er) {} setTimeout(() => v.remove(), 700); }; if (fn) armando(0); try { out = fn && fn(); } catch (er) { console.error(er); } if (fn) alListo(out, abre); else abre();\n     ")
v('fiesta.js', "const makeMon = async (c, h) => {", "const makeMon = async (c, h) => { G.FZ_ARMANDO = (G.FZ_ARMANDO || 0) + 1; try { return await armaMon(c, h); } finally { G.FZ_ARMANDO = Math.max(0, G.FZ_ARMANDO - 1); } };\nconst armaMon = async (c, h) => {")

# Cuentas punto por punto que daban parones al armar escenas: mismas fórmulas, con el arreglo completo en C++ (App/motor/geo.js).
v('fiesta-fx2.js', "        for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; if (col == null && ca) c.setRGB(ca.getX(i), ca.getY(i), ca.getZ(i));",
  "        pos.set(aF32(a).subarray(0, a.count * 3), j * 3); geoMueve(pos, j * 3, a.count, m); const cA = col == null && ca ? aF32(ca) : null, cs = cA ? ca.itemSize : 3;\n        for (let i = 0; i < a.count; i++) { if (cA) { c.r = cA[i * cs]; c.g = cA[i * cs + 1]; c.b = cA[i * cs + 2]; }")
# Pelo del pasto: cada punto se revisaba una vez por triángulo que lo usa (unas seis). Ahora una sola vez.
v('fiesta-cesped.js', "const ok = (v) => { const wx = E[1] * nr.getX(v) + E[5] * nr.getY(v) + E[9] * nr.getZ(v), wl = Math.hypot(E[0] * nr.getX(v) + E[4] * nr.getY(v) + E[8] * nr.getZ(v), wx, E[2] * nr.getX(v) + E[6] * nr.getY(v) + E[10] * nr.getZ(v)) || 1; if (wx / wl < .45) return false; const r = (c ? c.getX(v) : 1) * mc.r, gg = (c ? c.getY(v) : 1) * mc.g, b = (c ? c.getZ(v) : 1) * mc.b; return isG(r, gg, b); };",
  "const NA = aF32(nr), CA = c ? aF32(c) : null, cs = c ? c.itemSize : 3, visto = new Uint8Array(p.count); const mide = (v) => { const X = NA[v * 3], Y = NA[v * 3 + 1], Z = NA[v * 3 + 2], wx = E[1] * X + E[5] * Y + E[9] * Z, a = E[0] * X + E[4] * Y + E[8] * Z, b0 = E[2] * X + E[6] * Y + E[10] * Z, wl = Math.sqrt(a * a + wx * wx + b0 * b0) || 1; if (wx / wl < .45) return false; const r = (CA ? CA[v * cs] : 1) * mc.r, gg = (CA ? CA[v * cs + 1] : 1) * mc.g, b = (CA ? CA[v * cs + 2] : 1) * mc.b; return isG(r, gg, b); }; const ok = (v) => (visto[v] || (visto[v] = mide(v) ? 2 : 1)) === 2;")
v('fiesta-cesped.js', "for (let t = 0; t < nT; t++) { const a = ix ? ix.getX(t * 3) : t * 3, b = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, d = ix ? ix.getX(t * 3 + 2) : t * 3 + 2; if (ok(a)", "const IA = ix && ix.array; for (let t = 0; t < nT; t++) { const a = IA ? IA[t * 3] : t * 3, b = IA ? IA[t * 3 + 1] : t * 3 + 1, d = IA ? IA[t * 3 + 2] : t * 3 + 2; if (ok(a)")
# Caras: la matriz de cada hueso se volvía a multiplicar en cada punto del modelo.
v('caras.js', "const vMat = (o, i, out, TM) => {", "const vMat = (o, i, out, TM, BC) => {")
v('caras.js', "TM.multiplyMatrices(bn.matrixWorld, o.skeleton.boneInverses[b]); const t = TM.elements;", "let t = BC && BC[b]; if (!t) { TM.multiplyMatrices(bn.matrixWorld, o.skeleton.boneInverses[b]); t = TM.elements; if (BC) t = BC[b] = t.slice(); }")
v('caras.js', "let mi = -1; const need = (i) => { if (mi === i) return; mi = i; vMat(o, i, M, TM)", "let mi = -1; const BC = []; const need = (i) => { if (mi === i) return; mi = i; vMat(o, i, M, TM, BC)")
# La clase de las mallas con huesos, para medirlas en C++. Va aquí y no en juego.sh: ese paso cuenta para el sello del horno y sus cuentas ya hechas dejarían de servir.
v('three.js', "window.THREE={", "window.THREE={SkinnedMesh:cr,")
# Copas de cerezos y pinos: girar cada normal una por una paraba el juego cerca de 1 s al aparecer los árboles de un minijuego.
v('fiesta-fx2.js', """      for(let i=0;i<n;i++) {
        v.fromBufferAttribute(a.normal,i).transformDirection(inclinacion);
        nor.setXYZ(inicio+i,v.x,v.y,v.z);
      }
""", "      nor.array.set(aF32(a.normal).subarray(0,n*3),inicio*3); geoGira(nor.array,inicio*3,n,inclinacion);\n")
# Con un control conectado, en cada cuadro se buscaban todos los botones de la página solo para saber si el elegido seguía ahí (unos 12 de los 17 ms; la tienda iba a la mitad de velocidad). Ahora se revisa ese botón, con la misma regla.
v('gamepad.js', "const reachable = () => {", "const reachable = (solo) => {")
v('gamepad.js', "    return $$(SEL).filter(el => {\n", "    return (solo ? (document.body.contains(solo) && solo.matches(SEL) ? [solo] : []) : $$(SEL)).filter(el => {\n")
v('gamepad.js', "    if (focus && !reachable().includes(focus)) setFocus(null);\n    try { backHint", "    if (focus && !reachable(focus).includes(focus)) setFocus(null);\n    try { backHint")
v('gamepad.js', "const press = () => { if (!focus || !reachable().includes(focus))", "const press = () => { if (!focus || !reachable(focus).includes(focus))")
# Los demás armadores de piezas, con las mismas cuentas en bloque.
for f in ('fiesta-eq-taue.js', 'fiesta-minis-taru.js'):
    v(f, "for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, k).transformDirection(m); N.push(v.x, v.y, v.z);",
      "const pm = geoCopia(p, m), nm = geoCopia(n, m, true); for (let k = 0, h = 0; k < p.count; k++, h += 3) { P.push(pm[h], pm[h + 1], pm[h + 2]); N.push(nm[h], nm[h + 1], nm[h + 2]);")
v('fiesta-premio-props.js', "for (let k = 0; k < P.count; k++) { v.set(P.getX(k), P.getY(k), P.getZ(k)).applyMatrix4(m.matrix); pos.push(v.x, v.y, v.z); if (N) { v.set(N.getX(k), N.getY(k), N.getZ(k)).transformDirection(m.matrix); nor.push(v.x, v.y, v.z); }",
  "const pm = geoCopia(P, m.matrix), nm = N && geoCopia(N, m.matrix, true); for (let k = 0, h = 0; k < P.count; k++, h += 3) { pos.push(pm[h], pm[h + 1], pm[h + 2]); if (N) nor.push(nm[h], nm[h + 1], nm[h + 2]);")
v('fiesta-shibuya.js', "for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; v.fromBufferAttribute(na, i).transformDirection(nm); nr[j * 3] = v.x; nr[j * 3 + 1] = v.y; nr[j * 3 + 2] = v.z; if (col == null && ca)",
  "pos.set(geoCopia(a, m), j * 3); nr.set(geoCopia(na, nm, true), j * 3); for (let i = 0; i < a.count; i++) { if (col == null && ca)")
v('fiesta-scene2.js', "for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; cl[j * 3] = c.r;",
  "pos.set(geoCopia(a, m), j * 3); for (let i = 0; i < a.count; i++) { cl[j * 3] = c.r;")
# El zorro trae el esqueleto girado y se vuelve a armar en cada minijuego.
v('fiesta-rig.js', "if (a) (n === 'position' ? a.applyMatrix4(Rg) : a.transformDirection(Rg)); });", "if (a) geoAtributo(a, Rg, n !== 'position'); });")
v('fiesta-rig.js', "const t = g.attributes.tangent, v = new TH.Vector3(); for (let i = 0; i < t.count; i++) { v.set(t.getX(i), t.getY(i), t.getZ(i)).applyMatrix4(Rg); t.setXYZ(i, v.x, v.y, v.z); } t.needsUpdate = true;", "const t = g.attributes.tangent; geoAtributo(t, Rg); t.needsUpdate = true;")
# Los cuatro personajes se abrían en el mismo instante (medio segundo parado): ahora de uno en uno, con un respiro entre ellos.
v('fiesta.js', "const pjParse = pjParse0;", "let pjTurno = Promise.resolve(); const pjParse = async k => { await pjLoad(k); const p = pjTurno.then(() => pjParse0(k)); pjTurno = p.catch(() => { }).then(pjYield); return p; };")
# La clave de los pliegues llevaba la caja con todos sus decimales: con cuentas en C++ el último dígito cambia y se repetían.
v('fiesta-look.js', "const key = k+'/'+n+'/'+box.min.y+'/'+box.max.x;", "const key = k+'/'+n+'/'+box.min.y.toFixed(3)+'/'+box.max.x.toFixed(3);")

# Los turnos de la CPU se siguen desde el sofá. Los relojes de las
# pruebas y la velocidad de los dados especiales conservan su escala.
v('fiesta-ritmo.js','cpuK: .38,','cpuK: .84,')
v('fiesta-ritmo.js','el turno de la compu va a 2.6× (pausas y animaciones del tablero); los letreros, a 1.6× (leer, en fiesta.js)','turnos de la CPU a 1,19×. El texto conserva su tiempo.')
v('fiesta-ritmo.js','S.fastCpu && !G.FZ_CURM && !S.test ? 1900 : 0',
  "S.fastCpu && !G.FZ_CURM && !S.test && !S.pl.some(p=>p.kind==='human') ? 3400 : 0")
v('fiesta.js','ms * Math.max(.6, RIT())','ms')
v('fiesta.js','await (S.fastCpu ? leer(500) : avisoTurno)','await avisoTurno')
v('fiesta.js','if (!S.fastCpu) await seVan;', 'await seVan;')
v('fiesta.js','await sleep(220); if (S) S.fastCpu = false;',
  "await leer(S?.fastCpu?620:220); if (S?.pl[i] === p) S.fastCpu = false;")
# Las placas narrativas se confirman. Mantener los avisos del dado y las
# puntuaciones breves automáticos, incluso en los minijuegos de prueba.
for nombre in ['fiesta-despertar.js','fiesta-feria.js','fiesta-leyendas.js']:
    ruta=D+'/'+nombre
    codigo=open(ruta).read()
    assert "'gold nb'" in codigo, nombre
    with open(ruta,'w') as salida:
        salida.write(''.join(l.replace("'gold nb'","'gold'") if 'await A.banner(' in l else l for l in codigo.splitlines(True)))
# La misma plaza decide el rótulo y la pulsación. Avisos comunes y CPU usan el primer mando.
# Se toma un flanco nuevo tras soltar. Mapa, pausa y minijuegos siguen por
# su camino normal y al desconectar se elige el primer mando disponible.
v('gamepad.js', "    // Al volver de la práctica, la palanca", """    if (!G.FZ_CURM && !window.kPause?.paused && G.FZ_LECTURA?.activa) {
      const ok=edge(0)===1;
      for(let j=1;j<B.length;j++)c.held[j]=pressed(B[j]);
      c.nav=null;
      if(ok&&k===G.FZ_LECTURA.mando(n))G.FZ_LECTURA.activa.click();
      return;
    }
    // Al volver de la práctica, la palanca""")
v('fiesta-ritmo.js','const R = G.FZ_RITMO = {',"""const lectura=G.FZ_LECTURA={
  activa:null,
  mando(n){
    const s=curS(),gp=G.GP,i=s?.who;
    if(i!=null&&s.pl[i]?.kind==='human'&&!s.pl[i].dev){
      for(let k=0;k<n;k++)if(gp?.playerOf?.(k)===i)return k;
    }
    return gp?.jefe?.()??0;
  },
  mostrar(btn){
    const s=curS();
    if(!s||G.FZ_CURM||s.test||!s.pl.some(p=>p.kind==='human'))return;
    lectura.activa=btn;
    btn.classList.add('lectorTV');
    let familia='';
    const actualizar=()=>{
      if(!btn.isConnected||lectura.activa!==btn){
        if(lectura.activa===btn)lectura.activa=null;
        return;
      }
      const gp=G.GP,mandos=[...(navigator.getGamepads?.()||[])].filter(Boolean);
      const k=lectura.mando(mandos.length),j=1+(gp?.playerOf?.(k)??0);
      const mando=mandos[k],f=mando&&gp?.famOf?.(mando)||'gen';
      if(familia!==f+j){
        familia=f+j;
        const rotulo=window.KFJ?.en?'P'+j+' · Continue':'J'+j+' · Seguir';
        const ico=G.FZ_GPSVG?.pos?.(f==='ns'?'R':f==='sr'?'*':'D',f,mando);
        btn.innerHTML=(ico?'<img alt="" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ico)+'">':'')+'<span>'+rotulo+'</span>';
      }
      setTimeout(actualizar,550);
    };
    actualizar();
  },
  soltar(btn){if(lectura.activa===btn)lectura.activa=null;}
};
const R = G.FZ_RITMO = {""")
v('fiesta-cuadros.js',"b.classList.add('fzb-wait');","b.classList.add('fzb-wait'); G.FZ_LECTURA?.mostrar(btn);")
v('fiesta-cuadros.js','done = true; clearInterval(iv); res();','done = true; G.FZ_LECTURA?.soltar(btn); clearInterval(iv); res();')
v('cine.js',"c.classList.add('kc-wait');","c.classList.add('kc-wait'); window.K.games.FZ_LECTURA?.mostrar(g);")
v('cine.js','c._done = 1; try { CQ.snd();','c._done = 1; window.K.games.FZ_LECTURA?.soltar(g); try { CQ.snd();')
# El tiempo de la frase no coincide con el de teclear su traducción. No
# cortar el audio al completar el texto y no volver al gesto por letra.
v('voces.js',"if(clave==='mapa') viaje.anuncio={env:envelope(b),inicio,desde,velocidad,curva};",
  "if(clave==='mapa') viaje.anuncio={env:envolventeMapa,inicio,desde,velocidad,curva};")
v('voces.js','const inicio=a.currentTime+.032,fin=inicio+duracion/velocidad;',
  """const envolventeMapa=clave==='mapa'?envelope(b):null;
    const inicio=a.currentTime+.032,fin=inicio+duracion/velocidad;""")
v('voces.js','inflexionFrase, silabaTanuki, bocaTanuki, jugada,',
  "inflexionFrase, silabaTanuki, bocaTanuki, hablaMapa:()=>!!viaje?.anuncio, jugada,")
v('fiesta.js','V && V.hi(); RG && RG.talk(true);',
  """V && V.hi(); RG && RG.talk(true);
    const fraseTV=RG&&{}; if(RG)RG.fraseTV=fraseTV;""")
v('fiesta.js','typing = false; RG && RG.talk(false); })();',
  'typing = false; if(RG && RG.fraseTV===fraseTV)RG.talk(false); })();')
v('fiesta.js','if(bienvenida)K.VOZ.finViaje?.();',
  'if(bienvenida)K.VOZ.finViaje?.(); if(RG)RG.fraseTV=null;')
v('tanuki-host.js','const nivel=C.talk ? K.VOZ?.bocaTanuki?.() : null;',
  """const grabacion=K.VOZ?.hablaMapa?.();
    const nivel=C.talk||grabacion ? K.VOZ?.bocaTanuki?.() : null;""")
v('tanuki-host.js','const jaw = C.talk ? 1 -','const jaw = C.talk||grabacion ? 1 -')
v('tanuki-host.js','(C.talk ? 63 : 22)','(C.talk||grabacion ? 63 : 22)')
v('tanuki-host.js','if (!C.talk && U.uKJaw.value','if (!C.talk && !grabacion && U.uKJaw.value')
# Inicio y fin del turno en el reloj real, por separado de los pasos simulados.
# Se marcan las interrupciones para excluir del cálculo los turnos pausados.
v('fiesta.js', 'const turnOf = async (i) => {\n  const partida=S;',
  'const turnOf = async (i) => {\n  const partida=S, inicioTV=nReloj(), pausaTV=window.kCorteTV||0;')
v('fiesta.js', 'if(G.FZ_REVES?.terminar(partida,i)&&S===partida)hud();',
  """if(G.FZ_REVES?.terminar(partida,i)&&S===partida)hud();
    if(S===partida&&partida.pl[i]?.kind==='cpu'&&!partida.test){
      nDi('turnoCPU mapa='+partida.bi+' ronda='+partida.round+' plaza='+i+
          ' ms='+Math.round(nReloj()-inicioTV)+' interrumpido='+(pausaTV===(window.kCorteTV||0)?0:1));
    }""")
v('fiesta-dado.js', 'J.waitHit = (txt, peek) => new Promise(res => { const s = S(),',
  """J.waitHit = (txt, peek) => new Promise(res => { const s = S();
  if(s && !s._primerDadoTV && window.kAbreTV!=null){
    s._primerDadoTV=true;
    nDi('primerDado mapa='+s.bi+' ronda='+s.round+' ms='+Math.round(nReloj()-window.kAbreTV)+
        ' horno='+HORNO.usados+' sinCache='+HORNO.faltan.length);
  }
  const """)

# Shinkansen: preparar cada tramo en una pulsación de la cortina. Nada
# de esto utiliza el reloj de frenado ni el de la cuenta atrás.
v('fiesta-minis-shinkansen.js',
  '    paisShk(st, sc, n, W2, ZP, nieve); tracks(sc, zs, W2); catenary(sc, zs, W2); station(st, sc, ZP, W2);',
  """    const tramo = () => new Promise(r => kPause.raf(r));
    G.FZ_ARMANDO = (G.FZ_ARMANDO || 0) + 1;
    try {
      await tramo(); paisShk(st, sc, n, W2, ZP, nieve);
      await tramo(); tracks(sc, zs, W2);
      await tramo(); catenary(sc, zs, W2);
      await tramo(); station(st, sc, ZP, W2);
      await tramo();
    } finally { G.FZ_ARMANDO = Math.max(0, G.FZ_ARMANDO - 1); }""")
v('fiesta-minis-shinkansen.js','    const fans = []; if (G.FZ_DARUMA3D)', '    await tramo(); const fans = []; if (G.FZ_DARUMA3D)')
v('fiesta-minis-shinkansen.js','      const zn = zone(z), tr = train(col(i), st);','      await tramo(); const zn = zone(z), tr = train(col(i), st);')

# Compartir la misma pintura de flechas y cuadros entre las cuatro vías.
v('fiesta-minis-shinkansen.js','    const zone = (z) =>', '    let cuadrosTV, flechasTV;\n    const zone = (z) =>')
v('fiesta-minis-shinkansen.js','const ck = C.canvasTex(32, 128,', 'const ck = cuadrosTV ??= C.canvasTex(32, 128,')
v('fiesta-minis-shinkansen.js','const arrows = [], ar = C.canvasTex(128, 128,', 'const arrows = [], ar = flechasTV ??= C.canvasTex(128, 128,')
v('fiesta-minis-shinkansen.js','    const tg = F.tags(st, P.map(p => p.tag),',
  """    if(typeof texturasTrenTV==='function')await texturasTrenTV(sc,st,tramo);
    const tg = F.tags(st, P.map(p => p.tag),""")

# Al entrar en la Ruleta del Destino ya se ve una imagen del tablero. Dejar
# esa imagen bajo la transición. El panel, los mandos y el reloj siguen vivos.
v('fiesta.js', 'this.tapaM = m; return false; }\n    if (this.tapaM !== m)',
  """this.tapaM = m;
      return !!this.r._tvFondo && (capa.classList.contains('ru-ov') || capa.classList.contains('kt-azar'));
    }
    if (this.tapaM !== m)""")
v('fiesta.js', 'return now - this.tapaT > 400;',
  "return now - this.tapaT > 400 || (!!this.r._tvFondo && (capa.classList.contains('ru-ov') || capa.classList.contains('kt-azar')));")

v('fiesta-ruleta.js', "root.classList.add('card'); await sleep(350);",
  '''root.classList.add('card');
      if(S.st)S.st.retornoTV={capa:root,desde:performance.now()+(human?125:1610)};
      await sleep(350);''')

# El reloj puede avanzar varias veces antes de una presentación. Conservar
# sólo el último dibujo completo de los lienzos que sustituyen todo el área.
# Los fondos, la escala, las zonas exteriores y los textos iniciales quedan
# fuera del bloque que se sustituye.
for juego, inicio, nombre in (
    ('impulso', '    g.setTransform(k,0,0,k,0,0);', 'g'),
    ('shuriken', '    g.setTransform(k,0,0,k,0,0);', 'g'),
    ('pulso', '      marcas.forEach(a=>{', 'c'),
    ('filo', '    function pintar(){\n      medir();', 'c'),
    ('patio', 'function dibujar(c,q,bg){', 'c'),
):
    senal = nombre+'.cuadroCompletoTV?.();'
    if juego in ('filo','patio'):
        v('fiesta-'+juego+'.js', inicio, inicio+'\n      '+senal)
    else:
        v('fiesta-'+juego+'.js', inicio, '    '+senal+'\n'+inicio)
