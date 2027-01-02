"""Voces de la tele: snd/voces5 y snd/voces5-es (tools/voces5) sobre el voces.js ya exportado.
Kabukimaru con voz propia, risa, grito, tirada y remontada de cada personaje, y boca
precalculada (diccion5.json) para cada toma. Se ejecuta en juego.sh después de salon.py.
La web no cambia: sigue con snd/voces4.
"""
from pathlib import Path
import hashlib, json, re, sys
aqui = Path(__file__).resolve().parent; raiz = aqui.parents[2]
f = Path(sys.argv[1]) / 'voces.js'; t = f.read_text()
def v(viejo, nuevo, n=1):
    global t
    assert t.count(viejo) == n, (viejo[:80], t.count(viejo))
    t = t.replace(viejo, nuevo)

# 1. Carpeta nueva y boca medida sobre el audio final. Una toma cuyo mp3 cambió sin
#    volver a medir se queda sin datos (la boca vuelve a la medida local).
v("const DIRS = { en: 'snd/voces4/', es: 'snd/voces4-es/' };", "const DIRS = { en: 'snd/voces5/', es: 'snd/voces5-es/' };")
tomas = {}
for clave, (huella, *datos) in json.loads((aqui / 'diccion5.json').read_text()).items():
    idioma, resto = clave.split('/', 1)
    pista = raiz / 'snd' / ('voces5-es' if idioma == 'es' else 'voces5') / (resto + '.mp3')
    if pista.exists() and hashlib.sha256(pista.read_bytes()).hexdigest()[:16] == huella: tomas[clave] = datos
t, n = re.subn(r'^const tomasTV=\{.*\};$', lambda m: 'const tomasTV=' + json.dumps(tomas, separators=(',', ':')) + ';', t, flags=re.M)
assert n == 1

# 2. Kabukimaru deja de prestar la voz de Samurái.
v("const key = lang() + '/' + (k==='kabukimaru'?'samurai':k) + '/' + e;", "const key = lang() + '/' + k + '/' + e;")
v("const voz=k==='kabukimaru'?'samurai':k;", "const voz=k;")
v("if(k==='kabukimaru'){if(e==='visita')e='elige';if(e==='hup')return;}", "if(k==='kabukimaru'){}")
v("      if(k==='kabukimaru')k='samurai';\n      if (off() || !PJS.includes(k)) return;",
  "      if (off() || !(PJS.includes(k) || k==='kabukimaru')) return;\n"
  "      for(const t of Object.values(TV5).flat())preparar(lang()+'/'+k+'/'+t,0);")
v("for(const t of [...salto[k],...breves[k],...reacciones[k],saludoCorto[k],...escenaCorta[k]])",
  "for(const t of [...(salto[k]||[]),...(breves[k]||[]),...(reacciones[k]||[]),saludoCorto[k]||'elige1',...(escenaCorta[k]||[])])")

# 3. Bancos: la tirada del dado usa sus frases propias; el turno alterna con el grito
#    del personaje y el festejo con su risa. El sorteo existente no repite la toma anterior.
v("const banco = e === 'visita' ? visitas[k] : e === 'hup' ? salto[k] : null;",
  "const banco = e === 'visita' ? [...new Set((visitas[k]||['feliz1','feliz2']).concat('grito1'))] : e === 'hup' ? TV5.tira : BANCO5[e] || null;")
v("  const cortasDe=k=>", """  // Tele (tools/voces5): cuatro momentos nuevos por personaje.
  const TV5={risa:['risa1','risa2'],grito:['grito1','grito2'],tira:['tira1','tira2','tira3'],recupera:['recupera1','recupera2']};
  const BANCO5={turno:['turno1','turno2','turno3','grito1','grito2'],festeja:['festeja1','festeja2','festeja3','risa1','risa2']};
  respuestaCorta.kabukimaru=['feliz1','feliz3','wow3','auch3'];
  const cortasDe=k=>""")
# 4. Reacciones dentro de los minijuegos: más de una opción por papel, risa y grito propios,
#    y la remontada con su frase. Solo tomas ya cargadas de 1.26 s o menos.
v("""    const opciones=remonta?[lista[1],'festeja1','festeja2',lista[0],'feliz2','feliz3']:
      papel<2?[lista[papel],lista[1-papel],'feliz3','feliz1','feliz2']:
      papel===2?[lista[2],'wow3','wow1','wow2']:[lista[3],'auch2','auch3','auch1'];""",
  """    const opciones=remonta?['recupera1','recupera2',lista[1],'festeja1',lista[0],'feliz2']:
      papel===1?[lista[1],'risa1','grito1',lista[0],'risa2','feliz3','grito2','feliz1']:
      papel===0?[lista[0],'grito1',lista[1],'feliz3','grito2','feliz1','feliz2']:
      papel===2?[lista[2],'wow3','wow1','wow2']:[lista[3],'auch2','auch3','auch1'];""")
v("    if (!PJS.includes(k) || off() || t<reservadoHasta || hablando() || oculta() ||",
  "    if (!(PJS.includes(k) || k==='kabukimaru') || off() || t<reservadoHasta || hablando() || oculta() ||")
v("if(!b||b.duration>1.26||last[k]?.id===id&&t-last[k].t<8)continue;",
  "if(!b||b.duration>(remonta?1.9:1.26)||last[k]?.id===id&&t-last[k].t<8)continue;")
v("      if (!PJS.includes(k)) return false;", "      if (!PJS.includes(k) && k!=='kabukimaru') return false;")
# 5. Sin cambios artificiales de velocidad en los diálogos grabados.
v("const base=i?1.065:1.035;", "const base=1;")
f.write_text(t)

# 6. Tanuki en el premio: sus reacciones nuevas se alternan con las de snd/tanuki-v1,
#    sin repetir la anterior. Misma voz (cute_boy); se precargan con las demás.
p = Path(sys.argv[1]) / 'fiesta-premio.js'; t = p.read_text()
v("fetch(`snd/tanuki-v1/${id}.mp3`)", "fetch(id.includes('/') ? `snd/${id}.mp3` : `snd/tanuki-v1/${id}.mp3`)")
v("  const id = (k === 'premio' || k === 'mayor') && ultimas.get(base) === base ? base + '2' : base;",
  """  const tv = t => (lang === 'es' ? 'voces5-es' : 'voces5') + '/tanuki/' + t;
  const banco = { premio: [base, base + '2', tv('grito1'), tv('grito2')], veamos: [base, tv('tira2'), tv('tira3')],
    bien: [base, tv('recupera1'), tv('risa1')], mayor: [base, base + '2', tv('risa2')] }[k] || [base];
  const libres = banco.filter(x => x !== ultimas.get(base));
  const giro = (ultimas.get('#' + base) || 0) + 1; ultimas.set('#' + base, giro);
  const id = libres[giro % libres.length] || base;  // sin gastar el azar del tablero""")
v("  for (const k of ['premio', 'premio2', 'veamos', 'mayor', 'mayor2', 'bien', 'casi']) getV(lang + '-' + k, a);",
  "  for (const k of ['premio', 'premio2', 'veamos', 'mayor', 'mayor2', 'bien', 'casi']) getV(lang + '-' + k, a);\n"
  "  for (const k of ['grito1', 'grito2', 'tira2', 'tira3', 'recupera1', 'risa1', 'risa2']) getV((lang === 'es' ? 'voces5-es' : 'voces5') + '/tanuki/' + k, a);")
p.write_text(t)
print('voces5:', len(tomas), 'tomas con boca')
