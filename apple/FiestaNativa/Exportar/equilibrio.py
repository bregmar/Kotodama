#!/usr/bin/env python3
# Selección y nivel de los minijuegos de Apple TV.
import sys
D = sys.argv[1]
def v(f, *P):
    t = open(D + '/' + f).read()
    for a, b in P: assert t.count(a) == 1, (f, a[:90], t.count(a)); t = t.replace(a, b)
    open(D + '/' + f, 'w').write(t)
# Las rondas de tablero se agrupan de tres en tres. Una de las tres tiene
# equipos y las otras dos son libres. Dentro del bloque la posición se sortea.
v('fiesta-equipos.js',
 ("return { tbag, tcuando, lastTeam:s.lastTeam, lastMode:s.lastMode };", """const grupoTV = Array.isArray(s.grupoTV) ? s.grupoTV.filter(x=>x===0||x===1).slice(0,2) : [];
  return { tbag, tcuando, grupoTV, lastTeam:s.lastTeam, lastMode:s.lastMode };"""),
 ("// ¿qué toca esta ronda? Con 4: mitad todos contra todos, un cuarto 2 contra 2 y un cuarto 3 contra 1. Con 3: un tercio 2 contra 1.", "// Apple TV guarda también el orden pendiente para que continuar no repita el sorteo."),
 ("""    const r = Math.random(); let mode = null; if (n === 4) mode = r < .25 ? '2v2' : r < .5 ? '3v1' : null; else mode = r < .34 ? '2v1' : null;
    if (S.lastMode && S.lastMode === mode && Math.random() < .5) mode = null; // que no se repita tanto el mismo tipo""",
 """    S.tbag ||= {};
    if(!S.grupoTV?.length){
      S.grupoTV=shuffle([0,0,1]);
      if(S.lastMode&&S.grupoTV[2])S.grupoTV.reverse();
    }
    const equipo=S.grupoTV.pop();
    const mode=equipo?(n===4?(Math.random()<.5?'2v2':'3v1'):'2v1'):null;"""))
# Ajuste de reflejos de la CPU. Solo las partidas de tres contra uno.
v('fiesta-eq-ninja.js',
 # El fogonazo captura al pulsar y durante la parte brillante. El resplandor
 # posterior no puede barrer el patio. Dos contra uno mantiene sus reglas.
 ("const D = 15, R0 = 1.65, RFLASH = 2.48, META = 1.25, EXPOSICION = .24;", """function patioTV(trio){
const D = 15, R0 = trio ? 1.58 : 1.65, RFLASH = trio ? 2.32 : 2.48, META = 1.25, EXPOSICION = trio ? .34 : .24;
const residuo = trio ? .12 : 0;"""),
 ("guard.flash > 0 && d <= RFLASH","guard.flash > residuo && d <= RFLASH"),
 ("TEAM.ninja = {", """return {D,R0,RFLASH,META,EXPOSICION,RECARGA,HUMO,RECARGA_HUMO,distancia,correr,vigilar,avanzar,resolver,residuo};
}
const patiosTV=[patioTV(false),patioTV(true)];
TEAM.ninja = {"""),
 ("    const luzLista =", """    const {D,R0,RFLASH,META,EXPOSICION,RECARGA,HUMO,RECARGA_HUMO,distancia,correr,vigilar,avanzar,resolver,residuo}=patiosTV[+(S0.teams[0].length===3)];
    const luzLista ="""),
 ("const fuerte = guard.flash > 0,", "const fuerte = guard.flash > residuo,"),
 ("Math.min(3.65, avance * ritmo * destreza) : 3.65;", "Math.min(3.65, avance * ritmo * destreza) : ajustado ? 3 : 3.65;"),
 ("const ajustado = tall && ninjas.length === 3;", "const ajustado = ninjas.length === 3;"),
 ("[0, .54, .44, .42][guard.cpu]", "[0, .38, .58, .43][guard.cpu]"),
 ("[0, .91, 1, 1.01][guard.cpu]", "[0, 1, 1.025, 1.062][guard.cpu]"))
v('fiesta-eq-kanabo.js',
 ("(run.length === 2 ? .65 : .57) + .05 * p.cpu", "run.length === 2 ? .65 + .05 * p.cpu : [0,.585,.62,.50][p.cpu]"))
v('fiesta-eq-daruma.js',
 ("[.26, .17, .09][Gd.cpu - 1]", "(att.length===3?[.201,.16,.155]:[.26,.17,.09])[Gd.cpu - 1]"),
 ("[.2, .1, .03][Gd.cpu - 1]", "(att.length===3?[.143,.097,.088]:[.2,.1,.03])[Gd.cpu - 1]"))
v('fiesta-eq-oni.js',
 ("s.azar()*(.49-.025*n)","s.azar()*(s.m===3 ? .39-.004*n : .49-.025*n)"),
 ("p.espera=.41-.067*n+s.azar()*.10;", "p.espera=(s.m===3 ? [.41,.34,.257,.21][n] : .41-.067*n)+s.azar()*.10;"),
 (".079+.026*n", ".116+.002*n"))
# Consultar la geometría de un panel en la tele sincroniza con el motor
# nativo. Comprobar antes la plaza evita medir las otras tres cada vez.
v('gamepad.js',
 ("forEach(el => { if (!visible(el)) return; const color = (el.firstElementChild?.style.getPropertyValue('--c')", "forEach(el => { const color = (el.firstElementChild?.style.getPropertyValue('--c')"),
 ("if (color === col) out.push(el); return; }", "if (color === col && visible(el)) out.push(el); return; }\n      if (!visible(el)) return;"))
