// Partituras de juego. En mesa tranquila el porcentaje regula sólo el
// tiempo de simulación. En arcade, la última cifra es pausa extra de la CPU
// principiante en ms, no velocidad, puntería ni derechos del jugador.
(function(G){
'use strict';
const perfiles=Object.create(null);
function grupo(tipo,filas){
  for(const fila of filas.trim().split('\n')){
    const [id,plano,ritmo,es,en]=fila.split('|');
    perfiles[tipo+':'+id]={id,plano,ritmo:+ritmo,es,en};
  }
}
grupo('g',[
'carritos|pista|85|Acelera antes de la rampa|Speed up before the ramp',
'daruma|alto|87|Muchos toques cortos|Use quick taps',
'arbol|alto|79|Solo ramas con daruma|Only branches with dolls',
'matcha|mesa|79|10 toques y luego al verde|Tap 10 times then aim for green',
'buda|pista|80|Ojos abiertos, quietos|Eyes open? Freeze!',
'pesca|mesa|80|Espera a que se hunda|Wait for the float to sink',
'taiko|pista|82|Tu color en el aro|Match your colour to the ring',
'caballitos|pista|81|Alterna y salta a la señal|Alternate and jump on cue',
'linternas|alto|80|Doradas valen tres|Gold lanterns score three',
'memoria|mesa|87|Repite las cuatro luces|Repeat the four lights',
'sumo|ruedo|81|Empuja hacia el borde|Push toward the edge',
'nubes|alto|81|Busca rayos, esquiva nubes|Chase bolts, dodge clouds',
'kane|mesa|80|Seis golpes cada vez más rápidos|Six strikes get faster',
'temizu|mesa|79|Izquierda, derecha y boca|Left, right, mouth',
'incienso|ruedo|80|Otro toque en el aire|Tap again in midair',
'farolhumo|ruedo|84|Busca el humo del templo|Follow the incense smoke',
'cucharon|mesa|80|Primero carga agua|Scoop water first',
'campana|mesa|78|Tu aro en la marca dorada|Your ring on the gold mark',
'ojos|mesa|82|Suelta para mover sin pintar|Release to move the brush',
'omikuji|alto|81|Espera si aparece 凶|Wait when you see 凶',
'toriicielo|alto|82|Mantén para ganar altura|Hold to climb',
'sensu|mesa|85|Pliega en zigzag|Fold in a zigzag',
'kendama|alto|79|Fíjate en la copa|Watch the cup',
'hanabi|alto|84|Cuenta los estallidos|Count the bursts',
'shinkansen|pista|78|Una vez al ver la señal|Brake once on cue',
'yukidaruma|ruedo|82|Rueda sobre los montones|Roll over snow piles',
'tako|alto|80|Sigue la franja de viento|Follow the wind band',
'onsen|mesa|86|Vigila el calor|Watch the heat',
'pachinko|alto|83|Sigue la patita del gato|Watch the waving paw',
'kusudama|ruedo|81|No te quedes con la mecha|Pass the burning fuse',
'taru|pista|79|Salta al llegar el barril|Jump as the barrel arrives',
'somen|mesa|78|Fideos a la izquierda|Noodles go left',
'yukigassen|ruedo|83|Apunta antes de lanzar|Aim before you throw',
'bola|ruedo|79|Evita el borde al temblar|Stay in when the ice shakes',
'zen|ruedo|85|Cierra el contorno|Close a loop to fill it',
'kasa|mesa|80|Sigue un solo sombrero|Follow just one hat',
'gomi|mesa|81|Separa lo que cae|Sort each falling item',
'zabuton|ruedo|83|Escucha la música|Listen for the music',
'filo|alto|79|Diez tandas de fruta|Ten waves of fruit',
'patio|ruedo|86|Tres tiros al farol de oro|Three shots at the gold lantern',
'pulso|alto|78|Un toque y deja caer|Tap once, then drift down',
'shuriken|mesa|82|Un tiro por pasada|One shot per pass',
'impulso|pista|80|Acelera en turquesa|Boost on turquoise',
'kumadoriTV|mesa|82|Centra las tres capas|Centre all three layers',
'gunbaiTV|ruedo|80|Ocho señales del árbitro|Watch eight referee calls',
'abanicosTV|ruedo|81|Aprovecha las dos ráfagas|Make both gusts count'
].join('\n'));
grupo('e',[
'mikoshi|pista|78|Solo pulsa en tu turno|Only tap on your turn',
'kemari|alto|82|Que no toque el suelo|Keep the ball in the air',
'taue|ruedo|85|Pisa para plantar|Step to plant rice',
'ninja|ruedo|83|Un ninja basta|One ninja can win it',
'kanabo|ruedo|81|Mira la zona de impacto|Watch the impact zone',
'mamoru|alto|80|Protege las tres entradas|Watch all three paths',
'estrellas|mesa|81|Mismo abanico, dos extra|Same fan earns two extra',
'ecos|mesa|87|Una carta por persona|One card each',
'estatuas|pista|79|Basta con que llegue uno|Just one needs to finish',
'esquinas|ruedo|86|Elige y suelta en secreto|Choose secretly and release',
'temari|ruedo|80|No pierdas de vista la seda|Watch the silk balls',
'guino|mesa|88|Solo tú puedes ver tu papel|Read your own role in secret',
'cometaGol|pista|82|Tres goles en seis tiros|Three goals in six shots',
'muroFuji|pista|84|Cuatro tiros, tres zonas|Four shots, three zones',
'farolFalso|mesa|80|Memoriza dibujo y color|Remember pattern and colour',
'diamante|pista|78|Actúa al juntar los aros|Act when the rings meet'
].join('\n'));
grupo('d',[
'kendo|mesa|80|Espera al tambor|Wait for the drum',
'cuerda|pista|86|Tira con toques rápidos|Pull with fast taps',
'mochi|mesa|79|Haz coincidir los aros|Line up the rings',
'hane|alto|80|Un toque por volante|One tap per return',
'karuta|mesa|82|Una oportunidad por palabra|One chance per word',
'otoshi|alto|78|Martillo en zona verde|Hammer in the green',
'avion|pista|84|Mantén para cargar|Hold for power',
'mame|ruedo|81|Evita la máscara blanca|Avoid the white mask',
'tronco|pista|81|Equilibra los pasos|Balance your steps',
'sushi|mesa|79|Espera el aro dorado|Wait for the gold ring',
'koma|ruedo|81|Lanza cuando esté en verde|Launch in the green',
'hata|alto|82|Cuidado con los amagues|Watch for fake moves',
'kaze|mesa|85|Haz girar el molinete|Spin the pinwheel',
'zen|mesa|88|Cuenta en silencio|Count silently',
'oni|ruedo|81|Muévete con la cruceta|Move with the D-pad',
'maneki|mesa|84|Solo un gato es distinto|Just one cat is different',
'janken|mesa|87|Elige en secreto|Choose in secret',
'filo|alto|78|Mira la fruta, no al rival|Watch the fruit, not your rival'
].join('\n'));
grupo('s',[
'shateki|mesa|81|Espera al centro de la mira|Wait for the crosshairs',
'kingyo|mesa|78|Calcula el giro de la red|Time the spinning net',
'takoyaki|mesa|79|Sigue la luz para voltear|Follow the light to flip',
'kakigori|alto|80|Alinea cada piso|Align each layer',
'yabusame|pista|82|Una flecha por tabla|One arrow per target',
'suzu|mesa|85|Haz sonar el cascabel|Ring the shrine bell',
'temizu|mesa|80|Pulsa al llegar al agua|Tap at the water',
'mochimaki|alto|83|Busca los pastelitos|Catch the rice cakes',
'omikuji|mesa|84|Empareja el signo del cajón|Match the drawer symbol',
'toro|pista|82|Cruza los arcos rojos|Pass through red gates',
'grulla|mesa|84|Pliega paso a paso|Fold one step at a time',
'bonsai|mesa|79|Recorta los brotes verdes|Trim green shoots',
'shodo|mesa|80|Sigue la tinta con el pincel|Follow the ink trail',
'bandeja|pista|81|Mantén la dirección iluminada|Hold the lit direction',
'filo|alto|81|21 para premio, 42 para el mayor|21 to win, 42 for top prize'
].join('\n'));
grupo('a',[
'palas|ruedo|33|Defiende tu borde|Cover your edge',
'parejas|ruedo|30|Una mitad para cada pala|Each paddle covers half',
'cuatro|ruedo|37|Cuatro bordes, mira el tuyo|Four edges, defend yours',
'cometa|alto|42|Estrella para tiro triple|Star grants triple fire',
'astros|alto|36|El cometa dorado vale cinco|Gold comet scores five',
'murales|mesa|24|Pinta pisando baldosas|Step on tiles to paint',
'coronas|ruedo|47|Conserva la gema central|Hold the centre gem',
'bomba|ruedo|45|Pasa el tambor por contacto|Tag to pass the drum',
'paquetes|pista|30|Lleva tres a casa para sumar 12|Bank three for 12',
'foco|ruedo|35|Busca el centro dorado|Find the golden centre',
'estanques|mesa|31|Lanza con el aro dorado|Cast on the gold ring',
'futbol|pista|55|Mantén para tirar, toca para robar|Hold to shoot, tap to steal',
'dupla|pista|50|Toca para pasar o robar|Tap to pass or steal',
'tejas|alto|27|Mantén para saltar dos|Hold to clear two',
'tunel|pista|28|No saltes bajo el techo rojo|Stay low under red roofs',
'cometas|alto|38|Suelta para bajar|Release to descend',
'perlas|alto|32|Mantén para bucear|Hold to dive',
'estacion|pista|25|Sigue frenando hasta parar|Keep braking until stopped',
'velas|pista|26|Suelta antes del rojo|Release before red',
'bici|pista|32|Cambia de carril por la gema|Switch lanes for gems',
'merienda|pista|34|Salta las cruces rojas|Jump over red crosses',
'cesta|alto|35|Gema dorada vale tres|Gold gem scores three',
'torre|alto|26|Centra cada viga|Centre each beam',
'arco|mesa|31|Dispara en el oro|Shoot for gold',
'setas|mesa|29|Espera a que se abra|Wait for the cap to open',
'faros|mesa|34|Pulsa solo con gema|Tap only on a gem',
'campanas|mesa|22|Suelta en dorado y decide|Release on gold, then decide',
'pulso|mesa|21|Golpea al llegar el círculo|Hit as the circle arrives',
'fuegos|mesa|24|I izquierda, II arriba, III derecha|I left, II up, III right',
'espejos|mesa|38|Invierte y vuelve al centro|Mirror, then centre',
'bancos|mesa|29|Guarda antes del rayo|Bank before lightning',
'eco|mesa|28|Un toque por conejo turquesa|One tap per turquoise rabbit',
'sendas|mesa|36|Repite las puertas en orden|Repeat doors in order',
'pozo|ruedo|44|Cava bajo el saco y apártate|Dig under the bag, then move',
'veta|ruedo|42|Abre un túnel junto a tu pareja|Dig a tunnel with your partner',
'ambar|ruedo|46|Deja caer el saco y recoge|Drop the bag, then collect'
].join('\n'));
// Dos tiempos para la demostración. En el segundo se conserva el objetivo
// individual de cada ficha. Los símbolos los resuelve el mando de la sala.
const inicios=Object.create(null);
function claves(tipo,filas){
  for(const linea of filas.trim().split('\n')){
    const [id,es,en]=linea.split('|');
    inicios[tipo+':'+id]=[es,en];
  }
}
claves('g',`
carritos|Pulsa rápido {A}|Tap {A} fast
daruma|Golpea {A}|Strike {A}
arbol|Salta {LR}|Jump {LR}
matcha|Calienta {A}|Heat {A}
buda|Avanza {A}|Advance {A}
pesca|Vigila el flotador|Watch the float
taiko|Golpea {A}|Drum {A}
caballitos|Galopa {LR}|Gallop {LR}
linternas|Sigue la sombra {P}|Follow shadows {P}
memoria|Mira el orden|Watch the order
sumo|Empuja {A}|Push {A}
nubes|Gira {LR}|Steer {LR}
kane|Sigue tu aro|Watch your ring
temizu|Vierte {A}|Pour {A}
incienso|Sigue el humo {P}|Follow smoke {P}
farolhumo|Mantén {A}|Hold {A}
cucharon|Mira el cucharón|Watch the ladle
campana|Pulsa al cerrar {A}|Time it {A}
ojos|Pinta {P} {A}|Paint {P} {A}
omikuji|Pulsa con el gato {A}|Match the cat {A}
toriicielo|Sube con {A}|Rise with {A}
sensu|Sigue la flecha {LR}|Follow arrows {LR}
kendama|Espera el verde|Wait for green
hanabi|Cuenta tu símbolo|Count your symbol
shinkansen|Espera tres verdes|Wait for three greens
yukidaruma|Rueda {P}|Roll {P}
tako|Sigue la flecha {LR}|Follow arrows {LR}
onsen|Cuenta los avisos|Count the cues
pachinko|Suelta {A}|Release {A}
kusudama|Espera el pase|Wait for the pass
taru|Salta {A}|Jump {A}
somen|Fideos ← · Picante →|Noodles ← · Spicy →
yukigassen|Apunta {B}|Aim {B}
bola|Acércate {P} · Impulso {A}|Move close {P} · Dash {A}
zen|Pinta {P}|Paint {P}
kasa|Sigue a Tanuki|Follow Tanuki
gomi|Clasifica {A} {B}|Sort {A} {B}
zabuton|Busca tu aro {P}|Find a ring {P}
filo|Corta {A}|Slice {A}
patio|Apunta al oro|Aim for gold
pulso|Sube {A}|Rise {A}
shuriken|Lanza {A}|Throw {A}
impulso|Baja con {A}|Dive with {A}
kumadoriTV|Sigue la guía|Watch the guide
gunbaiTV|Sol ←   → Luna|Sun ←   → Moon
abanicosTV|Apunta {P}|Aim {P}
`);
claves('e',`
mikoshi|Mira tu botón|Watch your button
kemari|Mira tu aro|Watch your ring
taue|Recorre el campo {P}|Cross the field {P}
ninja|Foco y ninjas {P}|Light and ninjas {P}
kanabo|Apunta o huye {P}|Aim or escape {P}
mamoru|Vigila los caminos|Scan the paths
estrellas|Observa los abanicos|Watch the fans
ecos|Elige {P} {A}|Pick {P} {A}
estatuas|Frena en rojo|Stop on red
esquinas|Pulsa una dirección|Tap a direction
temari|Apunta o esquiva|Aim or dodge
guino|Mira cuando te toque|Look on your turn
cometaGol|Elige en secreto|Pick in secret
muroFuji|Oculta tu elección|Hide your choice
farolFalso|Mira antes del apagón|Look before lights out
diamante|Mira el círculo|Watch the circle
`);
claves('d',`
kendo|Espera la señal|Wait for the cue
cuerda|Pulsa rápido {A}|Tap {A} fast
mochi|Martillo {A}|Hammer {A}
hane|Espera el aro|Wait for the ring
karuta|Lee la palabra|Read the word
otoshi|Apunta {A}|Time it {A}
avion|Suelta en verde|Release on green
mame|Mira las ventanas|Watch the windows
tronco|Corrige {LR}|Balance {LR}
sushi|Busca tu pieza|Find yours
koma|Lanza {LR}|Spin {LR}
hata|Roja {A} blanca {B}|Red {A} white {B}
kaze|Sigue la flecha {DP}|Follow arrows {DP}
zen|Pulsa {A} a tiempo|Press {A} on target
oni|Busca la máscara|Find the mask
maneki|Elige {DP} {A}|Pick {DP} {A}
janken|Elige {A} {B} {X}|Pick {A} {B} {X}
filo|Corta {A}|Slice {A}
`);
claves('s',`
shateki|Dispara {A}|Fire {A}
kingyo|Espera la señal|Wait for the cue
takoyaki|Voltea {A}|Flip {A}
kakigori|Suelta {A}|Release {A}
yabusame|Dispara {A}|Fire {A}
suzu|Pulsa en verde {A}|On green {A}
temizu|Mira el cucharón|Watch the ladle
mochimaki|Cambia de flor {LR}|Switch flowers {LR}
omikuji|Busca el signo {DP}|Find the sign {DP}
toro|Sigue las ondas {LR}|Follow ripples {LR}
grulla|Recuerda el orden|Remember the order
bonsai|Selecciona {DP}|Select {DP}
shodo|Mantén {A} y traza {P}|Hold {A} and draw {P}
bandeja|Equilibra {LR}|Balance {LR}
filo|Corta {A}|Slice {A}
`);
claves('a',`
palas|Localiza tu pala|Find your paddle
parejas|Busca a tu pareja|Find your partner
cuatro|Busca tu borde de color|Find your coloured edge
cometa|Gira y acelera|Turn and accelerate
astros|Aléjate de las rocas|Keep clear of rocks
murales|Elige una zona libre|Find clear tiles
coronas|Busca el brillo|Look for the glow
bomba|Si llevas el tambor, persigue|Chase if you have the drum
paquetes|Recoge y vuelve|Collect and return
foco|Sigue la luz|Follow the light
estanques|Espera que cierre el aro|Wait for the ring to close
futbol|Oro al pie, ya puedes tirar|Gold at your feet? Shoot!
dupla|Oro al pie, mantén para tirar|Gold at your feet? Hold to shoot
tejas|Mira el hueco|Watch the gap
tunel|Mira el techo|Watch the ceiling
cometas|Ajusta la altura|Adjust your height
perlas|Busca un hueco|Find a gap
estacion|Mira la zona de parada|Watch the stop zone
velas|Observa la barra|Watch the gauge
bici|Mira el próximo carril|Watch the next lane
merienda|Busca un camino seguro|Find a safe path
cesta|Anticipa la caída|Watch where things fall
torre|Espera al centro|Wait for the centre
arco|Apunta antes del disparo|Aim before shooting
setas|Observa el sombrero|Watch the cap
faros|Busca el destello|Look for the flash
campanas|Deja que suba|Let it rise
pulso|No te adelantes|Wait for the beat
fuegos|Mira el número|Read the number
espejos|Fíjate en el reflejo|Watch the reflection
bancos|Vigila el cielo|Watch the sky
eco|Espera el turquesa|Wait for turquoise
sendas|Memoriza las luces|Memorise the lights
pozo|Busca el saco|Find the bag
veta|Busca a tu compañero|Find your teammate
ambar|Abre un pasadizo|Dig a passage
`);
function ejemplo(id,en){
  const f=perfiles[id],par=inicios[id];
  return f&&par?[par[en?1:0],en?f.en:f.es]:null;
}
const cache=new WeakMap();
function perfil(m){
  if(!m||typeof m!=='object')return;
  if(cache.has(m))return cache.get(m);
  for(const [t,reg] of [['g',G.FZ_MINI],['e',G.FZ_TEAM],['d',G.FZ_DUEL],['s',G.FZ_SOLO]]){
    if(!reg)continue;
    for(const k in reg)if(reg[k]===m){
      const f=perfiles[t+':'+k];if(f)cache.set(m,f);return f;
    }
  }
}
const rotulo=f=>f&&(window.KFJ?.en?f.en:f.es);
const margen={ruedo:[.901,.799,.83],pista:[.905,.82,.838],alto:[.922,.776,.84],mesa:[.93,.82,.86]};
G.FZ_PISTAS={perfiles,perfil,rotulo,margen,ejemplo};
})(K.games);
