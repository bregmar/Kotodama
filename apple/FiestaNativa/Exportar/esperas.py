#!/usr/bin/env python3
# Esperas propias de la tele: lo que se puede tener hecho antes de que se pida.
import re, sys
F = 'fiesta.js'
D = sys.argv[1] if len(sys.argv) > 1 else 'Datos/juego'
def v(f, *pares):
    p = f'{D}/{f}'; s = open(p, encoding='utf8').read()
    for a, b in pares:
        assert s.count(a) == 1, (f, a, s.count(a)); s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
# Personajes del minijuego por detrás: mientras se leen las instrucciones se abre un modelo de cada jugador (lo que más tarda al armar la escena).
# Lo hecho se usa al empezar; si se pulsa antes, se arma lo que falte como siempre. Uno de repuesto por jugador, nada más.
v(F, ("const TH = T(), gl = await pjParse(k); if (!gl) return null; await pjYield();", "const TH = T(), cr = await pjRepuesto(k) || await pjCrudo(k); if (!cr) return null; const { gl, CA, cc0 } = cr;\n  /*~"),
  ("G.FZ_ANIM.apply(gl, k) : false; await pjYield(); const g = new TH.Group(), m = gl.scene;", "G.FZ_ANIM.apply(gl, k) : false; await pjYield(); ~*/ const g = new TH.Group(), m = gl.scene;"))
p = f'{D}/{F}'; s = open(p, encoding='utf8').read(); i = s.index('/*~'); j = s.index('~*/'); arma = s[i + 3:j].replace('/*', '«').replace('*/', '»')
arma = re.sub('«.*?»', '', arma).strip()  # las notas del original se quedan fuera de la copia
s = s[:i].rstrip() + '\n ' + s[j + 3:]
a = "const pjMon = async (k, h) => {"; assert s.count(a) == 1
s = s.replace(a, "const pjCrudo = async k => { const gl = await pjParse(k); if (!gl) return null; await pjYield(); " + arma + " return { gl, CA, cc0 }; };\n"
  "const PJ_LISTOS = new Map(); let pjTanda = 0;\n"
  "const pjRepuesto = k => { const r = PJ_LISTOS.get(k); PJ_LISTOS.delete(k); return r && r.partida === S ? r.c : null; };\n"
  "// Uno por uno y con un respiro entre ellos, para que la pantalla de instrucciones siga fluida.\n"
  "const pjPrepara = async pl => { const n = ++pjTanda, partida = S; for (const [k, r] of PJ_LISTOS) if (r.partida !== S || !pl.some(p=>p.c?.pj===k)) PJ_LISTOS.delete(k); await new Promise(r => setTimeout(r, 450));\n"
  "  for (const p of pl) { const k = p.c && p.c.pj; if (n !== pjTanda || S !== partida) return; if (!k || k === 'hakuryu' || PJ_LISTOS.has(k)) continue;\n"
  "    const c = pjCrudo(k).catch(() => null); const fila = { c, partida }; PJ_LISTOS.set(k, fila); const hecho = await c; if (!hecho && PJ_LISTOS.get(k) === fila) PJ_LISTOS.delete(k); if (n !== pjTanda || S !== partida) return; await new Promise(r => setTimeout(r, 60)); } };\n" + a)
open(p, 'w', encoding='utf8').write(s)
v(F, ("soltarMini(S.st); G.FZ_OIDO?.salir?.();", "pjTanda++; PJ_LISTOS.clear(); soltarMini(S.st); G.FZ_OIDO?.salir?.();"))
v(F, ("sfx.event(); const r = await new Promise(res => { $('#go', o).onclick", "sfx.event(); pjPrepara(pl); const r = await new Promise(res => { $('#go', o).onclick"),
  ("o.remove(); if (S?.st !== S0.st || r === 'go') return;", "pjTanda++; if(r==='skip')PJ_LISTOS.clear(); o.remove(); if (S?.st !== S0.st || r === 'go') return;"))

# Trabajos cortos dentro de la pantalla de carga. La hora de los temporizadores
# simulados no mide trabajo de CPU. Usar el reloj de la app y ceder al superar 4 ms.
v(F, ("const pjYield = () => new Promise(r => setTimeout(r, 0));", '''let turnoCargaTV=-1, desdeCargaTV=0;
const pjYield = () => {
  if ((window.CARGANDO || window.TAPADO) && typeof nReloj === 'function' && typeof CUA === 'number') {
    const ahora=nReloj();
    if(turnoCargaTV!==CUA){turnoCargaTV=CUA;desdeCargaTV=ahora;}
    if(ahora-desdeCargaTV < 4) return Promise.resolve();
  }
  return new Promise(r=>setTimeout(r,0));
};'''))

# El sorteo y la duración se conservan. Fuera del centro la escala y la
# opacidad se saturan. No mandar dos cambios a la capa si se ven idénticos.
v(F,
  ("const CW = cards[1].offsetLeft - cards[0].offsetLeft || 150;",
   """const CW = cards[1].offsetLeft - cards[0].offsetLeft || 150;
  const escalasTV = [], alfasTV = [];"""),
  ("""    cards.forEach((el, j) => { const d = Math.abs(j * CW + CW / 2 - (x + W / 2)) / CW; el.style.transform = `scale(${Math.max(.72, 1.22 - d * .32)})`; el.style.opacity = Math.max(.35, 1 - d * .3); });""",
   """    for (let j = 0; j < cards.length; j++) {
      const d = Math.abs(j * CW + CW / 2 - (x + W / 2)) / CW;
      const escala = Math.max(.72, 1.22 - d * .32), alfa = Math.max(.35, 1 - d * .3);
      if (escalasTV[j] !== escala) {
        cards[j].style.transform = `scale(${escala})`;
        escalasTV[j] = escala;
      }
      if (alfasTV[j] !== alfa) {
        cards[j].style.opacity = alfa;
        alfasTV[j] = alfa;
      }
    }"""))
