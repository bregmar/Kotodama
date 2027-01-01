"""Las dos nuevas reglas conservan nombres, duración, equipos e interfaz de mando."""
from pathlib import Path
import sys

raiz = Path(sys.argv[1])
pista = raiz / 'fiesta-arcade-pista.js'
sala = raiz / 'fiesta-arcade-sala.js'
s = pista.read_text()
m = sala.read_text()
arte = Path(__file__).with_suffix('.js').read_text()

def cambia(texto, antes, despues):
    if texto.count(antes) != 1:
        raise SystemExit('Revisar las instrucciones del arcade de TV junto a ' + antes[:60])
    return texto.replace(antes, despues)

s = cambia(s, 'function feria(A){', arte + '\nfunction feria(A){')
s = cambia(s, "'Mantén para subir el nivel y suelta en el centro dorado. Un intento por tanda.','Carga','alba',24,feria)",
           "idiomaTV('Mantén y suelta en dorado. Espera para guardar o pulsa al ver «¡Toca!» para sumar dos. Fallar el extra resta uno del golpe.', 'Hold and release on gold. Wait to bank, or press on “Tap!” for two extra. A miss costs one from this hit.'),idiomaTV('Carga','Hold'),'alba',24,bronceTV)")
s = cambia(s, "'Respeta el primer salto rojo. Toca al empezar el segundo salto, justo cuando aparece «¡Tú!».','Responde','cosmos',21,feria,",
           "idiomaTV('Escucha sin pulsar. Responde con un toque por cada conejo turquesa. Si son dos, suelta entre los toques.', 'Listen first. Tap once per teal rabbit. Release between taps if there are two.'),idiomaTV('Responde','Tap'),'cosmos',21,ecoTV,")
m = cambia(m, "campanas:['Mantén para cargar','Suelta en dorado']", "campanas:window.KFJ&&KFJ.en?['Release on gold','Wait or tap for +2']:['Suelta en dorado','Guarda o toca en +2']")
m = cambia(m, "eco:['Toca solo en «¡Tú!»','Al empezar +3']", "eco:window.KFJ&&KFJ.en?['Tap on teal','Two rabbits, two taps']:['Pulsa en turquesa','Dos conejos, dos toques']")
m = cambia(m, "eco:['El segundo salto'", "eco:[window.KFJ&&KFJ.en?'Echo jump':'Salto de los ecos'")
pista.write_text(s)
sala.write_text(m)
