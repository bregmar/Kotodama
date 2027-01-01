"""Separar Fiesta de los premios de estudio solo en la copia de tvOS."""
from pathlib import Path
import sys
import json

d = Path(sys.argv[1])
# Si se reconstruye sobre una exportación anterior, retirar la copia obsoleta.
(d/'rewards.js').unlink(missing_ok=True)

def cambia(s, antes, despues):
    if s.count(antes) != 1:
        raise ValueError(('Revisar el exportador de Fiesta', antes[:70], s.count(antes)))
    return s.replace(antes, despues)
def tramo(s, inicio, fin, valor=''):
    a = s.index(inicio)
    b = s.index(fin, a)
    return cambia(s, s[a:b], valor)

# El guardado de tablero y la colección ya escriben en el espacio fj:.
# No iniciar sincronización de perfiles de la app educativa al guardar.
p = d/'core.js'
s = p.read_text()
s = tramo(s, '// Modo pruebas', 'K.today =', 'K.tester = () => true;\n')
s = tramo(s,"  K.cap.db = await get('db');", "};")
s = tramo(s,'// japonés: las palabras sueltas','K.speak =','K.jaSay = text => text;\n')
s = tramo(s,'// lo que cambia por idioma','// ---------- datos')
s = tramo(s, 'const KEY = ', '// Un fallo al guardar', Path(__file__).with_name('perfiles-tv.js').read_text())
s = tramo(s, 'K.save = (id) =>', '// ---------- sello goshuin', '''K.save=id=>{
  const perfil=id==='_settings'?K.state.settings:K.state.profiles[id];
  if(perfil)perfil.t=Date.now();
  return K.lsSet(KEY,JSON.stringify(K.state));
};
''')
p.write_text(s)

# Se quedan los ajustes de ayuda y las voces. Quitar el plan, mesada,
# premios, historias educativas y acceso al repositorio de la familia.
p = d/'core2.js'
s = p.read_text()
s = tramo(s,'// ---------- dinero','K.age =')
s = tramo(s,'K.plan =','// ---------- pronunciación')
s = s[:s.index('// ---------- micrófono propio')]+'})();\n'
p.write_text(s)
p=d/'inicio.js'
s=p.read_text()
p.write_text(s[:s.index('// ---------- menú principal (Inicio)')])

# La ficha ganada durante el minijuego continúa en la partida. El resultado
# final solamente muestra lo que el jugador conserva dentro de Fiesta.
p = d/'fiesta.js'
s = p.read_text()
s = tramo(s,'PJ_OWNER.inoshishi =','const PJ_READY =',"PJ.samurai = 'Samurái';\n")
s = tramo(s, "const PJ_READY =", "const pjOpen =", "const PJ_READY=['samurai','inoshishi','zumian','kitsune'];\n")
s = tramo(s, 'const pjHas =', 'PJ_SECRET.forEach')
s = tramo(s, 'const pjOpen =','\n', "const pjOpen=()=>G.FZ_ESTAMPAS?.lista()||PJ_READY;")
s = tramo(s,'  // personaje secreto nuevo: revelación sorpresa','  const rz =')
s = tramo(s,'  if (nw.length) { const k = nw[0];','  const ov = document.createElement', "  let act0=0,tab='pj',st3=null;\n")
s = cambia(s, '  G.FZ_DESBLOQUEOS?.boton(o,P);', '')
s = tramo(s,' // el monje se gana practicando','\n')
inicio = s.index("El monje vive en el templo")
viejo = s[inicio:s.index("']",inicio)]
nuevo = 'Al amanecer, el monje barre los escalones de Katsuō-ji. Dicen que, antes de tocar la campana, cuenta los daruma que han llegado durante la noche. Termina una partida en Katsuō-ji para que te acompañe.'
s = cambia(s, viejo, nuevo)
# Las rondas ya no desbloquean a Grulla ni a Fénix. El premio depende del mapa.
s = tramo(s,'    const prize = (r) =>','    const ring = (n) =>', '''    const prize = () => '';
''')
s = cambia(s, '  const F = K.fichas ? K.fichas(P) : { f: 0 };\n', '')
a = s.index('<button class="fz-cs-chip" id="xch"')
s = cambia(s, s[a:s.index('</button>',a)+9], '')
s = tramo(s,"    $('#xch', ov).onclick", "    $$('[data-tab]', ov)")
s = tramo(s,'    const fz = K.fichaGain', '    if (S.rounds >= 30)', '''    if(S.test)continue;
    const F=K.fichas(P);
    if(k===0||p.lan>(p.hc===2?1:0)){
      const rk=G.FZ_RANK?G.FZ_RANK(S.bi):S.bi;
      F.cleared=Math.max(F.cleared||0,rk+1);
    }
''')
s = tramo(s,'    if (k === 0) { F.wins', '  const FN = G.FZ_FINAL, B0', '''    if(k===0)F.wins=(F.wins||0)+1;
    const hj=G.FZ_HOJU?.save(S,p,P);
    const traje=G.FZ_ROPERO?.premios(F,S,p,k);
    K.save(P.id);
    const propios=[];
    if(k===0)propios.push(sorteoTV.L('Goshuin de campeón','Champion seal'));
    if(hj)propios.push(sorteoTV.L('Trofeo misterioso','Mystery trophy'));
    if(traje)propios.push(sorteoTV.L('Taller','Wardrobe')+' · '+esc(traje));
    if(propios.length)lines.push('<div><b>'+esc(p.name)+'</b> · <span class="g">'+propios.join(' · ')+'</span></div>');
  }
  const logrosTV=lines.length?'<div class="gn">'+lines.join('')+'</div>':'';
''')
s = cambia(s,"    if (S.rounds >= 30) F.r30 = 1; if (S.rounds >= 15) F.r15 = 1; if (k <= 1)", "    if (k <= 1)")
s = tramo(s,', nx = G.FZ_BOARDS[G.FZ_BYRANK ?', ', RKJ =')
s = tramo(s,'    ${lines.length ? `<div class="gn">','    <button class="ok" id="ok">','    ${logrosTV}\n')
s = tramo(s,'    ${lines.length ? `<div class="card"','    <button class="btn wide" id="ok">','    ${logrosTV}\n')
s = tramo(s,'  const gs = lines.filter(l => l.st);','\n};','  toMenu();')
s = cambia(s,'+${gain} fichas de fiesta','+${gain} fichas')
p.write_text(s)

# Nadie debe ver la pista de estudio al cambiar de idioma.
p=d/'fiesta-japon-en.js'
s=p.read_text()
a=s.index('const DIC = ')+len('const DIC = ')
dic,n=json.JSONDecoder().raw_decode(s[a:])
dic={k:v for k,v in dic.items() if k!=viejo and not any(t in k.lower() for t in
     ('esencia','fichas de fiesta','practica 7 días seguidos','practica § días seguidos'))}
dic[nuevo]='At dawn, the monk sweeps the steps of Katsuō-ji. Before ringing the bell, he counts the daruma that arrived overnight. Finish a game at Katsuō-ji and he will join you.'
dic['+§ fichas']='+§ coins'
p.write_text(s[:a]+json.dumps(dic,ensure_ascii=False,separators=(',',':'))+s[a+n:])
