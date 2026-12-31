// fiesta-como.js — «Cómo se juega» de cada minijuego, paso a paso y con el botón dibujado (pedido de Mario 2026-12-20:
// «no solo la explicación, sino un texto que explique cómo se juega… presionar A para que empiece a llenarse y A para parar»).
// Cada entrada: [meta (una frase), paso 1, paso 2, …]. Marcas que se cambian por el dibujo del botón:
//   {A} {B} {X} {Y} = botones del control (en la pantalla: 1.º, 2.º, 3.º y 4.º botón)   {P} = palanca
//   {LR} = izquierda / derecha (cruceta, palanca o los botones ◀ ▶ de la pantalla)   {DP} = cruceta (4 flechas)   {DEDO} = con el dedo en la pantalla
(() => {
  const G = K.games = K.games || {};
  const C = G.FZ_COMO = Object.assign({
    // ---------- grupo ----------
    'g:bola': ['Saca a los demás de la cabeza del Gran Buda y sé el último arriba.', 'Muévete con {P}.', 'Pulsa {A} para dar un empujón hacia donde apuntas.', 'Si ves «¡Al centro!», suelta la dirección y pulsa {A} para regresar.', 'Las burbujas de pregunta te hacen gigante (empujas más) o mini (sales volando).'],
    'g:carritos': ['Llega primero a la meta con tu carrito.', 'Pulsa {A} muy rápido, una y otra vez, para acelerar.', 'Pulsa al bajar para conseguir turbo. Espera a «¡Ahora!» para el súper turbo.'],
    'g:daruma': ['Infla tu daruma más que los demás.', 'Pulsa {A} lo más rápido que puedas hasta que se acabe el tiempo.', 'Cada diez pulsaciones se llena otro tramo dorado. Sigue hasta el final.'],
    'g:arbol': ['Trepa el árbol más alto que todos.', 'Pulsa {LR} para saltar a la rama de ese lado.', 'Salta al daruma. Tres aciertos te salvan de una caída.'],
    'g:matcha': ['Prepara el mejor té matcha en cuatro pasos.', 'Pulsa {A} 10 veces para calentar el agua a 80°.', 'El agua cae sola. Pulsa {A} en verde. Puedes adelantarte una vez.', 'Pulsa {A} con la cuchara sobre la taza. Acierta dos veces.', 'Bate 12 veces siguiendo la flecha {LR} que se ilumina.'],
    'g:buda': ['Cruza el torii sin que el Buda te vea avanzar.', 'Pulsa {A} varias veces mientras tenga los ojos cerrados.', 'Al oír la campana, pulsa {B} una vez para parar.', 'Quédate quieto hasta que vuelva a cerrar los ojos.'],
    'g:pesca': ['Pesca más koi en cinco rondas.', 'Espera a ver «¡PICA!». El flotador puede moverse antes.', 'Pulsa {A} enseguida. Si te adelantas, pierdes esa ronda.', 'Si reaccionan al mismo tiempo, ambos suman. En el empate final cuenta la rapidez.'],
    'g:taiko': ['Toca al ritmo de los darumas.', 'Pulsa {A} cuando el aro se cierre y el daruma toque el centro.', 'Cuando veas «¡Doble!», toca dos veces al ritmo de los darumas.', 'Encadena cuatro «Casi» o «Perfecto» para que tu próximo perfecto valga más.'],
    'g:caballitos': ['Llega primero. El caballo avanza solo al trote.', 'Alterna {LR} (o L y R) con ritmo para ganar velocidad.', 'Al ver «¡Salta!», pulsa {A}. Cada salto seguido te da más impulso.'],
    'g:linternas': ['Atrapa las linternas que caen.', 'Usa {P} para colocarte sobre su sombra.', 'Las doradas valen tres puntos. Al final caen varias a la vez.', 'La lluvia te frena. Una dorada te devuelve la velocidad.', 'Corre contra un rival para apartarlo de su linterna.'],
    'g:memoria': ['Repite las luces en orden sin fallar.', 'Espera a que Tanuki acabe la secuencia.', 'Cuando leas «¡Tu turno!», repítela con los botones en la misma posición.', '{Y} arriba, {B} derecha, {A} abajo y {X} izquierda. Cada ronda añade un paso.'],
    'g:sumo': ['Saca a tus rivales. Si se acaba el tiempo, gana quien esté más cerca del centro.', 'Pulsa {A} para empujar al rival más cercano. Apunta con {P}.', 'Para el golpe fuerte mantén {A} y suelta al leer «¡Suelta!».', 'Al ver «¡Esquiva!», pulsa {B}. Si te rozan, contraataca con {A}.', 'En el borde, toca {A} al ver «¡Empuja!» para girar y sacar a tu rival.'],
    'g:nubes': ['Atrapa más rayos dorados que nadie.', 'Muévete a los lados con {LR}.', 'Esquiva las tormentas. Carga el escudo con tres rayos. El bloqueo durará la mitad.'],
    'g:kane': ['Haz sonar la gran campana lo mejor posible en 6 golpes.', 'Mira el círculo de tu color que se va cerrando.', 'Pulsa {A} justo cuando se cierre: ¡PERFECTO!', 'Cada luz marca un golpe. El oro es perfecto y el rojo es un fallo.'],
    'g:temizu': ['Completa el ritual en tres pasos.', 'Primero la mano izquierda, luego la derecha y al final la boca.', 'Pulsa {A} para verter el agua. Busca las dos flechas.', 'Al ver «¡Para!» en verde, vuelve a pulsar {A}. Tienes un intento por paso.'],
    'g:incienso': ['Quédate dentro del humo de la suerte más tiempo que todos.', 'Muévete con {P} y sigue la nube de humo.', 'Pulsa {B} para empujar. Tras un golpe tienes un breve escudo.', 'Pulsa {A} para saltar; en el aire, {A} otra vez para caer aplastando.'],
    'g:farolhumo': ['Llena tu farol de humo justo hasta la línea dorada. Son 3 turnos.', 'Mantén {A} para llenar el farol.', 'Suelta {A} cuando el aro azul toque el oro y brille en verde.'],
    'g:cucharon': ['Haz más purificaciones que todos en 30 segundos.', 'El cucharón pasa sobre los letreros.', 'Pulsa {A} cuando esté sobre el letrero que brilla.', 'Los letreros cambian de lugar y el cucharón cambia de velocidad.'],
    'g:campana': ['Haz más ¡GONG! que nadie en 30 segundos.', 'Pulsa {A} justo cuando el círculo de tu color se cierre sobre el tronco.', 'Un acierto enciende un farol, un doble enciende dos. Con 4 suena el gong.', 'Si fallas por poco, conservas los faroles. Si te alejas más, se apaga uno.'],
    'g:ojos': ['Pinta el ojo de tu daruma lo más completo y limpio posible.', 'Apoya {DEDO} fuera del ojo y arrastra para pintar.', 'Con control: mueve el pincel con {P} y mantén {A} para pintar.', '¡No te salgas de la línea!'],
    'g:omikuji': ['Atrapa la buena suerte. Gana quien sume más puntos.', 'Gato con 大吉, pulsa {A}. Sumas 1 punto o 2 si estás entre los primeros.', 'Nube con 凶, espera. Si pulsas pierdes 2 puntos.'],
    'g:toriicielo': ['Pasa por dentro de más toriis que nadie.', 'Mantén {A} para subir.', 'Suelta {A} para bajar.', 'El dorado vale 3 puntos. Por el centro vale 4.'],
    'g:sensu': ['Dobla y termina más abanicos que nadie.', 'Sigue la flecha grande. La pequeña anuncia el siguiente doblez.', 'Pulsa {LR} del mismo lado que la flecha.', 'Con 6 dobleces bien, tu abanico se abre.'],
    'g:kendama': ['Atrapa la bola en las copas y suma más puntos.', 'La línea punteada enseña dónde caería la bola.', 'Pulsa {A} al ver «¡Ya!» o cuando la línea llegue a la copa verde.', 'Copa grande 1, chica 2 y punta 3. El último lanzamiento cuenta aunque se agote el reloj.'],
    'g:hanabi': ['Cuenta los fuegos con tu símbolo.', 'Mira la figura sobre tu personaje. Cuenta solo las explosiones con esa figura.', 'Ignora las aspas. Aunque exploten varios juntos, cada uno cuenta por separado.', 'Empiezas en 10. Ajusta con {LR} y confirma con {A}, incluso si contaste 10.'],
    'g:shinkansen': ['Deja el tren justo en la zona dorada de tu vía. Son 3 trenes.', 'Espera a que las tres luces se pongan verdes.', 'Al ver ¡FRENA!, pulsa {A} una vez con la aguja en el dorado.', 'Con lluvia la señal llega antes. El último tren vale doble.'],
    'g:yukidaruma': ['Haz el muñeco de nieve más grande.', 'Rueda con {P}. La nieve suma 7 y el cristal azul suma 14.', 'Aléjate de las fogatas: derriten tu bola.'],
    'g:tako': ['Haz volar tu cometa en la corriente dorada.', 'Síguela con {LR}. La flecha te indica hacia dónde corregir.', 'Cada segundo en el viento vale cinco puntos. También cuenta la altura final.'],
    'g:onsen': ['Aguanta en el agua caliente sin que hierva. Son tres rondas.', 'Cuanto más esperes, más puntos sumas.', 'Vigila el vapor. Tras el tercer aviso, pulsa {A} enseguida para salir.'],
    'g:pachinko': ['Consigue más puntos con cinco canicas en 60 segundos.', 'La flecha indica por dónde sale la canica. Los clavos la hacen rebotar.', 'Pulsa {A} para soltar la canica. El centro vale diez.', 'Si se acaba el tiempo, las canicas en el aire aún cuentan.'],
    'g:kusudama': ['Evita que la bola de papel se abra en tus manos.', 'Al ver «¡Recibe!», pulsa {A} para preparar el pase.', 'Los pases preparados a tiempo se completan. Si la bola se abre en tus manos, quedas fuera.'],
    'g:taru': ['Salta más barriles que nadie en 30 segundos.', 'Pulsa {A} al ver «¡Salta!» para caer al otro lado del barril.', 'Bien alto encima del barril es salto perfecto: +2.'],
    'g:somen': ['Separa 30 alimentos cada vez más rápidos.', 'Elige con {LR}. Antes del rombo puedes corregir una vez.', 'Izquierda para los fideos. Derecha para el chile y el wasabi.', 'Acierto +1, dorado +2, fallo 2 s de espera. Cuatro aciertos seguidos dan un escudo.'],
    'g:yukigassen': ['Pega más bolas de nieve que nadie.', 'Mantén {B}: tu mira recorre a los rivales.', 'Suelta {B} para lanzar. Si estás a cubierto, disparas al salir.', 'Pulsa {A} para cubrirte. Si paras la bola justo a tiempo, recargas antes.'],
    'g:zen': ['Pinta más arena de tu color que nadie.', 'Muévete con {P}: donde pasas, la arena se pinta de tu color.', 'Puedes pintar encima del color de los demás.', 'Rodea un trozo con tu color y se llena todo por dentro.'],
    'g:kasa': ['Encuentra a Tanuki más veces que nadie. Son 4 rondas.', 'Mira bajo qué sombrero se esconde y no le quites el ojo.', 'Cuando paren, elige: {X} izquierda, {A} centro, {B} derecha.'],
    'g:gomi': ['Separa bien más basura que nadie en 30 segundos.', 'Si se quema (cáscaras, hojas, papel), pulsa {A}: bote rojo.', 'Si se recicla (botellas, latas, cajas), pulsa {B}: bote azul.', 'Bien +1, mal −1. Los objetos que falles vuelven para repasar.'],
    'g:zabuton': ['Sé el último sentado en un cojín.', 'Mientras suena la música, todos caminan.', 'Al parar la música, corre con {P} a un aro verde. La flecha señala el más cercano.', 'Hay un cojín menos que jugadores.'],
    // ---------- duelos ----------
    'd:kendo': ['Golpea primero. Gana quien llegue a 2.', 'Ignora los amagos. Espera «¡MEN!».', 'Pulsa {A} en cuanto lo veas.', 'Si pulsas antes, pierdes el punto. Si empatan, repiten.'],
    'd:cuerda': ['Jala la cuerda hacia tu lado.', 'Pulsa {A} muchas veces. Cada toque suma un tirón.', 'Al leer «¡Aguanta!», suelta el botón. Si tiras, resbalas.', 'En «¡AHORA!», el primero que tira da un gran jalón.'],
    'd:mochi': ['Golpea el mochi más veces en 20 segundos.', 'Pulsa {A} en «¡Golpea!» o «¡Centro!». Si ves «¡Otra!», repite.', 'Si el círculo está rojo, ¡no pulses! La mano de Tanuki está dentro.'],
    'd:hane': ['Gana 3 puntos devolviendo el volante.', 'Espera el aro dorado. Al ver «¡Golpea!», pulsa {A} una vez.', 'Si te adelantas o llegas tarde, el punto es del rival.'],
    'd:karuta': ['Junta 4 cartas antes que tu rival.', 'Escucha la palabra y mírala junto a tus cartas.', 'Fila de arriba, {A} y {B}. Fila de abajo, {X} y {Y}.'],
    'd:otoshi': ['Saca las 5 piezas del daruma primero.', 'Pulsa {A} en verde. El último golpe dice «¡Remata!».', 'Si fallas dos veces, pierdes una pieza.'],
    'd:avion': ['Acerca tu avión a la diana en tres lanzamientos.', 'Mantén {A} para cargar la fuerza.', 'Suelta {A} en la franja verde. Si te pasas, espera a que vuelva.'],
    'd:mame': ['Acierta al rojo o azul. Evita la máscara blanca.', 'Elige su ventana con {X} izquierda, {A} centro o {B} derecha.', 'A veces solo verás media cara. Tres aciertos seguidos te protegen.'],
    'd:tronco': ['No te caigas del tronco al estanque.', 'Equilíbrate con {LR} contra el viento.', 'La flecha anuncia el viento. Tu botón indica cómo corregir.'],
    'd:sushi': ['Sirve más tablas en 32 segundos. En empate cuentan las piezas en curso.', 'Busca la pieza resaltada en tu pedido.', 'Pulsa {A} cuando el aro se dore.', 'Un fallo te frena 2 s. Con dos piezas solo pierdes 1,4 s.'],
    'd:koma': ['Saca al otro trompo del plato.', 'Primero pulsa {LR} cuando la barra esté en lo verde para lanzar fuerte.', 'Choca con {LR}. En naranja, pulsa hacia el centro para frenar a cambio de giro.'],
    'd:hata': ['Gana con 6 puntos o por ventaja tras 14 rondas.', 'Si Tanuki sube la bandera ROJA, pulsa {A} (o izquierda).', 'Si sube la BLANCA, pulsa {B} (o derecha).', 'Si solo amaga y pulsas, pierdes un punto.'],
    'd:janken': ['Enciende tus 5 luces antes que tu rival. Los empates no cuentan.', 'Elige en secreto: {A} piedra, {B} papel, {X} tijera.', 'La piedra rompe la tijera, la tijera corta el papel y el papel envuelve la piedra.'],
    'd:kaze': ['Haz girar tus 5 molinetes primero.', 'Sigue la flecha de tu zona.', 'Desliza {DEDO} en esa dirección. Si fallas, espera y reintenta.'],
    'd:zen': ['Acércate más al número de la ronda. Son 3 rondas.', 'El reloj se oculta tras el 3. Tu botón indica el número que debes alcanzar.', 'Cuenta y pulsa {A} en la meta. Si ambos aciertan por 0,05 s o menos, los dos suman.'],
    'd:oni': ['Aguanta más tiempo sin que te atrapen.', 'Corre con {P} por el jardín.', 'Con máscara, persigue. Sin ella, esquiva de lado para ganar velocidad.'],
    'd:maneki': ['Gana con 3 aciertos o por ventaja tras 6 búsquedas.', 'Encuentra al distinto en 11 s. Las cortinas se abren al final.', 'Tócalo con {DEDO}. Si tocas uno igual, tu cuadro se apaga un momento.'],
    // ---------- premios (uno solo) ----------
    's:shateki': ['Tumba todos los premios que puedas en 20 segundos.', 'Pulsa {A} al apuntar a un premio. Si aciertas en el centro, recargas antes.'],
    's:kingyo': ['Atrapa peces en 40 segundos. Tienes seis intentos.', 'Los puntos marcan el camino de la red.', 'Espera la señal «¡Atrapa!» y pulsa {A}.'],
    's:takoyaki': ['Voltea las bolitas doradas en 20 segundos.', 'La luz espera más sobre las doradas.', 'Pulsa {A} cuando ilumine una dorada. Crudas no sirven y quemadas restan.'],
    's:kakigori': ['Apila capas de hielo durante 45 segundos.', 'Dos capas exactas frenan la siguiente.', 'Pulsa {A} para soltar el hielo sobre la torre. Lo que sobresale se pierde.'],
    's:yabusame': ['Rompe las ocho tablas. Tienes una flecha por tabla.', 'Pulsa {A} en dorado o verde. El verde marca el centro.', 'Apunta al centro para ganar un cuarto de punto extra.'],
    's:suzu': ['Haz sonar el cascabel muchas veces en 20 segundos.', 'Pulsa {A} cuando la aguja esté en lo verde.', 'Suena con 3 aciertos. El aro dorado te salva de un fallo.'],
    's:temizu': ['Haz el ritual 3 veces: mano izquierda, mano derecha y boca.', 'Pulsa {A} cuando el cucharón esté sobre el agua para llenarlo.', 'Pulsa {A} al pasar por el destino. El aro anticipa el siguiente.'],
    's:mochimaki': ['Atrapa muchos mochis en 25 segundos.', 'Cambia de flor con {LR}. Si lees «Derecha ×2», pulsa dos veces.', 'Las monedas doradas valen doble. Esquiva las castañas con espinas marcadas con una cruz roja.'],
    's:omikuji': ['Abre el cajón correcto 8 veces.', 'Busca el mismo signo del palito. Al final se ilumina su fila.', 'Toca el cajón con {DEDO}. Puedes elegirlo en la madera o en el panel.'],
    's:toro': ['Pasa por debajo de muchos toriis.', 'Guía tu farolito con {LR}. Sigue las ondas doradas hasta el arco.', 'Las ondas turquesa te guían entre las rocas. Con doce arcos llenas la barra.'],
    's:grulla': ['Dobla muchas grullas de papel.', 'Recuerda las flechas. Al final verás una pista.', 'Repítelas en el mismo orden con {DP}.'],
    's:bonsai': ['Corta los brotes locos en 22 segundos.', 'Toca con {DEDO} los brotes verdes.', 'Evita las flores. Tres verdes te dan más tiempo.'],
    's:shodo': ['Escribe cinco kanji con el pincel.', 'Empieza en el punto rojo y sigue la guía gris con {DEDO}.', 'Termina en verde y levanta el dedo. Si te pierdes, repite.'],
    's:bandeja': ['Lleva el té sin derramarlo.', 'Mantén {LR} para enderezar la bandeja.', 'Que la burbuja se quede en lo verde. El cobre indica hacia dónde irá.'],
  }, G.FZ_COMO || {});

  const keyOf = (M) => { for (const [t, R] of [['g', G.FZ_MINI], ['e', G.FZ_TEAM], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]]) { const k = R && Object.keys(R).find(q => R[q] === M); if (k) return t + ':' + k; } return ''; };
  // Una sola edición desde el anuncio hasta el resultado, incluidas las
  // prácticas. La rotación viaja con mec en las partidas guardadas.
  const estaciones = {
    'd:avion': {
      nombre:'Corrientes ascendentes', luz:'#73f5ed',
      meta:'Acércate a la diana en tres vuelos. El remolino alarga cada vuelo.',
      pista:'Sigue la franja verde. Dos vuelos seguidos de 3 o 5 puntos dan uno extra.'
    },
    'g:caballitos': {
      nombre:'Galope de luna', luz:'#ffe193',
      meta:'Llega primero. Salta alto sobre cada valla para atrapar su farol.',
      pista:'Dos faroles alargan el impulso. ¿Tropezaste? Alterna cuatro pasos a ritmo para recuperar velocidad.'
    },
    'g:sumo': {
      nombre:'Festival de los arces', luz:'#ffbd73',
      meta:'Saca a tus rivales. Cuando el arce se ilumina, empuja desde el centro para ganar fuerza.',
      pista:'Al brillar el arce, empuja o suelta la palanca en el centro para resistir un golpe.'
    },
    'g:shinkansen': {
      nombre:'Expreso de nieve', luz:'#a7edff',
      meta:'Frena en dorado. Con hielo hay que frenar mucho antes.',
      pista:'Pulsa con tres luces. En el hielo, si pulsas en el primer verde, vuelve a tocar en dorado.'
    }
  };
  Object.assign(estaciones, G.FZ_EDICIONES?.fichas);
  G.FZ_ESTACION = {
    elegir(s,M) {
      const id = keyOf(M), variante = estaciones[id];
      s.st.edicion = null;
      if (!variante) return;
      let modo;
      try { modo = localStorage.kFzVariantes; } catch (_) {}
      if (modo === '0') return;
      const mec = s.mec || (s.mec = {});
      const anteriores = mec.estaciones || (mec.estaciones = {});
      const especial = modo==='1' || (id in anteriores ? !anteriores[id] : Math.random()<.5);
      anteriores[id] = especial;
      if (especial) s.st.edicion = id;
    },
    actual(M) {
      const id = G._fz?.()?.st?.edicion;
      if (id && keyOf(M)===id) return estaciones[id];
    }
  };
  // Dificultad de la primera partida según las acciones que hay que coordinar.
  // Independiente del nivel de CPU y de la ayuda de cada jugador.
  const pistas = {
    'g:pulso': [2, 'Vuelo', 'Un toque corto antes del hueco evita subir de más.'],
    'g:filo': [2, 'Reflejos', 'Espera a ver dos frutas junto a la línea de corte.'],
    'd:filo': [2, 'Reflejos', 'Si ves el amuleto, no cortes hasta que se aparte.'],
    's:filo': [2, 'Precisión', 'En la misma pasada puedes cortar varias frutas.'],
    'g:gomi': [1, 'Clasificar', 'En el repaso se abre la tapa del cubo correcto.'],
    'g:zabuton': [2, 'Reflejos', 'Busca dos cojines por si te quitan el primero.'],
    'd:hata': [2, 'Atención', 'Espera a que suba la bandera entera. Tanuki finge.'],
    'd:janken': [1, 'Astucia', 'Fíjate en lo que tu rival repite.'],
    'd:maneki': [2, 'Atención', 'Compara por filas. Los dibujos grises ya están descartados.'],
    'g:shinkansen': [2, 'Puntería', 'Guarda la calma en el último tren. Vale doble.'],
    'd:mame': [2, 'Atención', 'El aro anuncia un giro. Espera a ver la nueva cara.'],
    'g:kane': [1, 'Ritmo', 'La lámpara da dos avisos. Golpea al cerrarse el aro.'],
    'g:omikuji': [1, 'Reflejos', 'Solo toca al gato. Llegar segundo también suma.'],
    'g:sumo': [3, 'Combate', 'Si te apuntan, suelta la dirección y esquiva de lado.'],
    'g:daruma': [1, 'Rapidez', 'Pulsa con un ritmo que puedas mantener hasta el final.'],
    's:mochimaki': [2, 'Movimiento', 'Busca la flor del suelo. Evita las cruces rojas.'],
    'd:kendo': [1, 'Reflejos', 'Espera a leer «¡MEN!» aunque el rival se mueva.'],
    'g:pesca': [1, 'Reflejos', 'Ignora los tirones pequeños. Espera a «¡PICA!».'],
    's:suzu': [1, 'Ritmo', 'Tras un acierto, espera al extremo contrario.'],
    'e:mikoshi': [2, 'Equipo', 'Cuatro pasos por turnos dan un impulso al equipo.'],
    'g:kasa': [2, 'Memoria', 'Sigue un solo sombrero incluso cuando se crucen.'],
    'g:sensu': [2, 'Rapidez', 'Busca el color de tu mesa antes de mirar la flecha.'],
    'g:temizu': [1, 'Puntería', 'Prepara la segunda pulsación al entrar en verde.'],
    'g:cucharon': [2, 'Atención', 'Busca el letrero brillante después de cada cambio.'],
    'g:onsen': [1, 'Decisión', 'Si sube mucho el vapor, sal para conservar tus puntos.'],
    'e:taue': [2, 'Equipo', 'Cada cuadro rival que recuperes suma uno y le quita otro.'],
    'd:avion': [1, 'Puntería', 'Cuando la línea de la pista se ponga verde, suelta.'],
    'g:bola': [3, 'Equilibrio', 'Al borde, suelta la dirección antes de usar el impulso.'],
    'g:matcha': [3, 'Secuencia', 'Si paras muy pronto, deja que vuelva a caer. Para en verde.'],
    'g:campana': [2, 'Ritmo', 'Espera al dorado. Un golpe fallido apaga un farol.'],
    'g:tako': [2, 'Movimiento', 'Corrige poco a poco para no salir del viento dorado.'],
    's:temizu': [2, 'Secuencia', 'Vuelve al agua entre una mano y otra.'],
    'g:hanabi': [2, 'Atención', 'Cuenta tu símbolo. Ignora las aspas aunque coincida el color.'],
    'd:zen': [2, 'Ritmo', 'Cuenta en silencio al mismo ritmo que el reloj.'],
    'g:taiko': [2, 'Ritmo', 'Si lees «Antes», espera un poco más en la siguiente nota.'],
    'e:kanabo': [3, 'Esquiva', 'Sal de la cruz blanca antes de saltar la onda naranja.'],
    'd:tronco': [2, 'Equilibrio', 'Compensa la ráfaga poco a poco sin pasarte del centro.'],
    'g:farolhumo': [2, 'Puntería', 'Suelta cuando el aro azul llegue a la línea dorada.'],
    's:toro': [2, 'Movimiento', 'Sigue el oro para puntuar y el turquesa para pasar.'],
    'g:memoria': [2, 'Memoria', 'Di las direcciones en voz baja y luego repítelas.'],
    's:yabusame': [2, 'Puntería', 'El dorado ya acierta. El centro verde da un extra.'],
    'g:caballitos': [3, 'Ritmo', 'Si ves «¡Listo!», el caballo ya va a saltar. Sigue galopando.'],
    's:grulla': [2, 'Memoria', 'Si fallas, sigue desde la flecha que te muestran.'],
    'd:hane': [2, 'Ritmo', 'Espera al aro dorado aunque el volante se acerque rápido.'],
    'g:incienso': [3, 'Combate', 'Aplasta justo encima de alguien: rebotas y puedes aplastar otra vez.'],
    'd:sushi': [2, 'Atención', 'El aro naranja avisa. Atrapa cuando se ponga dorado.'],
    'd:karuta': [2, 'Memoria', 'Localiza las cuatro cartas antes de escuchar la palabra.'],
    'e:kemari': [2, 'Equipo', 'El cuarto pase sube más. Un toque perfecto vale tres.'],
    'g:kendama': [2, 'Puntería', 'Mira la punta de la línea. Espera al verde.'],
    'g:kusudama': [1, 'Reflejos', 'Vigila a quien te pasa la bola para anticiparte.'],
    'g:linternas': [1, 'Movimiento', 'Embiste a la carrera para quitarle el sitio a un rival.'],
    'd:otoshi': [1, 'Puntería', 'Tras fallar, el verde dura más. Espera antes de repetir.'],
    'd:kaze': [2, 'Rapidez', 'Haz un movimiento por flecha y vuelve al centro.'],
    'g:yukidaruma': [1, 'Movimiento', 'La bola grande empuja a la chica: úsala para echarla hacia el fuego.'],
    'g:somen': [2, 'Clasificar', 'Fideos a la izquierda. Picante a la derecha.'],
    'e:ninja': [3, 'Estrategia', 'Usa humo dentro del foco para escapar con un impulso.'],
    'g:toriicielo': [2, 'Movimiento', 'Suelta un poco antes de llegar al centro de la puerta.'],
    'g:nubes': [2, 'Movimiento', 'Deja libre un carril de escape junto a cada tormenta.'],
    'g:ojos': [2, 'Precisión', 'Al levantar el dedo, el pincel se queda en su sitio.'],
    's:omikuji': [2, 'Atención', 'Compara los trazos de arriba antes de mirar el resto.'],
    'd:oni': [2, 'Estrategia', 'Al escapar, rodea las linternas para cambiar de dirección.'],
    'g:pachinko': [1, 'Puntería', 'Suelta cerca del centro. Los rebotes pueden desviarte.'],
    's:kingyo': [1, 'Puntería', 'Tienes seis intentos. Espera al pez que cruce la red.'],
    's:shodo': [2, 'Precisión', 'Sigue el trazo desde el punto rojo hasta el verde.'],
    'e:mamoru': [3, 'Estrategia', 'La ráfaga devuelve las bolsas de la zona verde.'],
    'd:mochi': [2, 'Ritmo', 'Si aparece la pata, espera aunque coincidan los aros.'],
    'g:zen': [1, 'Movimiento', 'Cierra un cuadro con tu color y te quedas con todo lo de dentro.'],
    'g:taru': [2, 'Ritmo', 'Busca que la parte más alta del salto quede sobre el barril.'],
    's:takoyaki': [1, 'Atención', 'Voltea solo las doradas. Las quemadas se cambian solas.'],
    's:bandeja': [2, 'Equilibrio', 'Mira las hojas para saber cuándo viene el viento.'],
    's:bonsai': [2, 'Atención', 'Prioriza el brote del aro. No cortes las flores rosas.'],
    'd:cuerda': [1, 'Rapidez', 'Para en «¡Aguanta!» y tira el primero en «¡AHORA!».'],
    's:shateki': [1, 'Puntería', 'Espera a que el premio entre en la mira antes de tirar.'],
    's:kakigori': [1, 'Puntería', 'Alinea los bordes para conservar todo el hielo posible.'],
    'g:arbol': [2, 'Rapidez', 'Busca el daruma antes de elegir la siguiente rama.'],
    'd:koma': [3, 'Combate', 'Tras frenar, regresa al centro para recuperar el freno.'],
    'g:carritos': [1, 'Rapidez', 'En el aire, guarda el primer toque para justo antes de aterrizar.'],
    'g:buda': [2, 'Reflejos', 'Frena al oír la campana. Esperar a los ojos es arriesgado.'],
    'g:yukigassen': [3, 'Combate', 'Suelta a cubierto para lanzar en cuanto bajes el escudo.']
  };
  G.FZ_PISTA = M => {
    const p = pistas[keyOf(M)];
    if (p) return { nivel:p[0], habilidad:p[1], consejo:G.FZ_ESTACION.actual(M)?.pista || p[2] };
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // dibujo de cada marca (usa los dibujos de gamepad-ayuda.js; si no está, una pastilla de texto)
  const svgUrl = (s) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s).replace(/'/g, '%27')}")`;
  const CACHE = {};
  const ico = (cls, key, f, alt) => { let u = CACHE[key]; if (!u) { try { u = CACHE[key] = svgUrl(f()); } catch (e) { u = ''; } } return u ? `<span class="fzm-g ${cls}" role="img" aria-label="${alt}" style='background-image:${u}'></span>` : `<b class="fzm-t">${alt}</b>`; };
  const DEDO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bd"/><stop offset=".5" stop-color="#e4ab3c"/><stop offset="1" stop-color="#7c4c0f"/></linearGradient></defs><circle cx="30" cy="30" r="27" fill="#2a1506"/><circle cx="30" cy="29" r="26" fill="url(#g)"/><circle cx="30" cy="29" r="20" fill="#fffaf0"/><path d="M25 40V19a3.4 3.4 0 0 1 6.8 0v11l7 1.6c2.4.6 3.8 2.8 3.3 5.2L40.6 44H27.5z" fill="#fff" stroke="#3a2410" stroke-width="2.4" stroke-linejoin="round"/><circle cx="28.4" cy="14" r="6" fill="none" stroke="#e4ab3c" stroke-width="2" opacity=".8"/></svg>`;
  const LET = ['A', 'B', 'X', 'Y'];
  // {A}{B}{X}{Y} = 1.º, 2.º, 3.º y 4.º botón de G.FZ_GPMODEL(M).b; se dibuja el botón del control que está en el MISMO LUGAR que ese botón
  // en pantalla (gamepad-ayuda G.FZ_GPPOS: izquierda = Y, centro/abajo = B, derecha = A, arriba = X en Switch). Sin botones en la tabla = lugar estándar.
  const STD = ['D', 'R', 'L', 'U'];
  const glyph = (t, M) => { const S = G.FZ_GPSVG, f = G.FZ_GPFAM && G.FZ_GPFAM();
    if (!f && M && M === G.FZ_SOLO?.yabusame && t === 'A') return glyph('DEDO', M);
    if (!f && M && M === G.FZ_MINI?.caballitos) {
      if (t === 'A') return '<svg class="fzm-g" viewBox="0 0 32 32" role="img" aria-label="salto central"><circle cx="16" cy="16" r="15" fill="#007455" stroke="#eaffae" stroke-width="2"/><path d="M8 23Q8 10 23 10M17 6L23 10L18 16" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      if (t === 'LR') return '<b class="fzm-t fzm-alterna" aria-label="izquierda y derecha"><i></i><i></i></b>';
    }
    const j = LET.indexOf(t); if (j >= 0) { if (!S) return `<b class="fzm-t">${t}</b>`; let P = null; try { const L = M && G.FZ_GPPOS ? G.FZ_GPPOS(M) : null; P = L && L.length ? L[j] || null : G.FZ_GPMODEL && (G.FZ_GPMODEL(M) || {}).p4 ? STD[j] : '*'; /* sin botones propios (cuadro amarillo): el principal */ } catch (e) { }
      const positions = { U: 'arriba', D: 'abajo', L: 'izquierda', R: 'derecha', '*': 'tu botón' };
      if (!f) {
        const center = P === 'D' && ['d:mame','g:kasa'].includes(keyOf(M));
        const label = center ? 'centro' : positions[P] || t;
        return `<b class="fzm-t">${label}</b>`;
      }
      const order = f === 'ns' ? ['R','D','U','L'] : STD;
      const index = P === '*' ? 0 : P ? order.indexOf(P) : j;
      const label = f === 'ps' ? ['cruz','círculo','cuadrado','triángulo'][index]
        : f === 'gen' ? positions[order[index]] : LET[index];
      return S.pos && P ? ico('fzm-b', 'p' + f + P, () => S.pos(P, f), label) : ico('fzm-b', 'b' + f + j, () => S.one(j, f), label); }
    if (t === 'P') return S ? ico('fzm-s', 'st', S.stickSvg, 'palanca') : '<b class="fzm-t">palanca</b>';
    if (t === 'LR') return S ? ico('fzm-s', 'lr', () => S.dpadSvg('LR'), 'izquierda o derecha') : '<b class="fzm-t">◀ ▶</b>';
    if (t === 'DP') return S ? ico('fzm-s', 'dp', () => S.dpadSvg('UDLR'), 'cruceta') : '<b class="fzm-t">cruceta</b>';
    if (t === 'DEDO') return ico('fzm-s', 'dedo', () => DEDO, 'el dedo');
    return esc(t); };
  const fill = (s, M) => esc(s).replace(/\{(A|B|X|Y|P|LR|DP|DEDO)\}/g, (_, t) => glyph(t, M));
  // El bando 1 juega solo. El 0 puede tener dos o tres compañeros.
  // Las metas son comunes al equipo, pero cada tarjeta enseña la acción de un jugador.
  G.FZ_COMO_BANDOS = (M, tp) => {
    if (!tp || tp.teams[1].length !== 1) return null;
    const n = tp.teams[0].length;
    const variante = G.FZ_ESTACION.actual(M);
    const card = (side, role, goal, move, button, action) => {
      const key = (G.FZ_GPFAM?.() ? glyph('A', M) : '') + `<b class="fz-bando-btn">${button}</b>`;
      return { side, role, html: `<strong>${goal}${variante?.regla ? ' ' + esc(variante.regla) : ''}</strong>
        <div>${glyph('P', M)}<span>${move}</span></div>
        <div>${key}<span>${action}</span></div>` };
    };
    const reglas=G.FZ_MASCARAS?.instrucciones[M?.festival];
    if(reglas)return [1,0].map(side=>{
      const [rol,meta,mover,boton,accion]=reglas[side];
      const t=card(side,rol,meta,mover,boton,accion);
      if(!M.festival)t.html=t.html.replace(glyph('P', M),'');
      return t;
    });
    switch (keyOf(M)) {
      case 'e:kanabo': return [
        card(1, 'Gigante', 'Saca a todos de la plaza en 30 s.',
          'Apunta a donde van a correr.', 'GOLPE', 'Fija la mira roja. ¡Cae el mazo!'),
        card(0, 'Corredores', 'Si uno aguanta 30 s, gana el equipo.',
          'Sal del centro blanco. Ahí saltar no sirve.', 'SALTO', 'Salta la franja naranja para acelerar.')
      ];
      case 'e:mamoru': return [
        card(1, 'Guardián', 'Protege al daruma durante 30 s.',
          'Gira el abanico. Con el centro dorado recargas.', 'RÁFAGA', 'Devuelve las bolsas del sector verde.'),
        card(0, 'Lanzadores', `Entre todos, acierten ${n === 3 ? 15 : 10} veces en 30 s.`,
          'Avanza a la izquierda o a la derecha.', 'LANZAR', 'Tira por el lado sin abanico.')
      ];
      case 'e:ninja': return M.capturaUnica ? [
        card(1, 'Guardia', 'Defiende el pergamino durante 15 s.',
          'Mantén la luz sobre un ninja.', 'DESTELLO', 'Elimina a todos en la luz, aun con humo.'),
        card(0, 'Ninjas', 'Si uno llega al pergamino, ganan.',
          'Esquiva la luz. Las flechas te aceleran.', 'HUMO', 'Dentro del foco acelera. El destello te atrapa.')
      ] : [
        card(1, 'Guardia', 'Protege los pergaminos durante 35 s.',
          'Devuélvelos al inicio con la luz.', 'DESTELLO', 'Agranda el círculo de luz.'),
        card(0, 'Ninjas', `Consigan ${n} pergaminos entre todos.`,
          'Llega al pergamino sin entrar en la luz.', 'HUMO', 'Escóndete en el humo para pasar.')
      ];
      default: return null;
    }
  };
  // si falta la entrada: frases del propio minijuego (M.how) para no dejarlo vacío
  const auto = (M) => { let h = ''; try { h = String(M.how(0, [{ kind: 'human' }, { kind: 'human' }]) || ''); } catch (e) { } h = h.replace(/<[^>]*>/g, ''); const ps = h.split(/\s*·\s*/).map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1) + '.'); return [String(M.d || '').replace(/<[^>]*>/g, '').split(/(?<=[.!?])\s/)[0] || M.n, ...ps]; };
  // Solo enseñamos el modo de mando si el minijuego ha instalado sus controles.
  const padSteps = {
    'd:kaze': ['Sigue la flecha de tu zona con {DP} o {P}.', 'Suelta entre flechas iguales. Si fallas, espera y sigue donde ibas.'],
    'd:maneki': ['Encuentra al distinto en 11 s. Las cortinas se abren al final.', 'Mueve el marco con {DP} o {P}. Pulsa {A} para elegir. Si fallas, espera un segundo.'],
    's:omikuji': ['Busca el mismo signo del palito. Al final se ilumina su fila.', 'Mueve el cuadro con {DP} y pulsa {A} para abrir.'],
    's:bonsai': ['Elige un brote verde con {DP} o {P}.', 'Pulsa {A} para cortarlo. Tres verdes te dan más tiempo. Evita las flores.'],
    's:shodo': ['El pincel parte del punto rojo. Avanza hasta el verde.', 'Mantén {A} y sigue la guía con {P} o {DP}. Suelta el botón al terminar cada trazo.'],
    'g:ojos': ['Apunta con {P} y mantén {A} para pintar.', 'Rellena el círculo blanco sin salirte de la línea.']
  };
  const instructions = M => {
    const key = keyOf(M), especial = G.FZ_ESTACION.actual(M);
    const lines = (C[key] || auto(M)).slice();
    if (especial?.regla) {
      lines[0] += ' ' + especial.regla;
      if (key === 'g:arbol') lines[2] = 'Salta hacia el daruma para asegurar el apoyo.';
      if (key === 'g:daruma') lines[2] = 'Cada diez pulsaciones aparece «¡Aire!». El siguiente toque vale tres, aunque tardes.';
      if (key === 'g:pachinko') lines[2] = 'Pulsa {A} para soltar la canica cuando la flecha se ponga dorada.';
      if (key === 'g:gomi') lines[3] = 'Los fallos restan un punto y vuelven para repasar.';
      if (key === 'd:cuerda') lines[1] = 'Pulsa {A} muchas veces. Reserva energía para el final.';
      if (key === 'e:kemari') lines[1] = 'Pulsa {A} al cerrarse el aro. Un pase perfecto da dos puntos.';
    }
    if (especial?.meta) {
      lines[0] = especial.meta;
      if (key === 'g:shinkansen') lines[3] = 'Hay tres trenes. El último vale doble.';
      if (key === 'g:sumo') lines[4] = 'En el borde, toca {A} al ver «¡Empuja!». Si se acaba el tiempo, gana el más cercano al centro.';
      if (key === 'g:caballitos') lines[2] = 'Cuando leas «¡Salta!», pulsa {A}. Si coges el farol, aceleras.';
    }
    const mando = G.FZ_GPMAP?.[key];
    if (padSteps[key] && G.FZ_GPFAM?.() && (mando?.b?.length || mando?.nav || mando?.a)) return [lines[0], ...padSteps[key]];
    if (key === 's:yabusame' && !G.FZ_GPFAM?.()) return [
      lines[0], 'Espera en azul. En dorado o verde toca tu botón {A}. El verde marca el centro.', lines[2]
    ];
    if (key === 'g:caballitos' && !G.FZ_GPFAM?.()) return [
      lines[0], especial ? 'Alterna las flechas {LR} para acelerar.' : 'Alterna las dos flechas {LR} al ritmo del galope para acelerar.',
      especial ? 'Al ver «¡Salta!», toca el botón del centro {A}. El farol acelera.' :
        'Al ver «¡Salta!», toca el botón del centro {A}. Encadena saltos para acelerar.'
    ];
    if (key === 'd:karuta' && !G.FZ_GPFAM?.()) return [
      lines[0], lines[1], 'Toca {DEDO} la carta que coincide. Si tardas, dos cartas se oscurecen.'
    ];
    if (key === 'g:ojos') return [lines[0], lines[1], lines[3]];
    return lines;
  };
  // Los controles de la demostración salen de las mismas marcas que los pasos.
  G.FZ_COMO_CONTROLES = M => {
    const lines = instructions(M);
    const tokens = [...new Set(lines.join(' ').match(/\{(?:A|B|X|Y|P|LR|DP|DEDO)\}/g))];
    const pad = G.FZ_GPFAM && G.FZ_GPFAM();
    const touchOnly = tokens.length === 1 && tokens[0] === '{DEDO}';
    const label = touchOnly ? 'Solo táctil' : pad && G.GP?.familyName ? G.GP.familyName[pad] : 'Pantalla';
    const keys = tokens.filter(t => t !== '{DEDO}' || touchOnly || !pad);
    return `<b>${esc(label)}</b>${keys.map(t => fill(t, M)).join('')}`;
  };
  // El primer gesto y su consecuencia deben caber durante los tres pulsos.
  // Se usan las mismas posiciones físicas de la guía y de la demostración.
  const gestos = {
    'e:estatuas': ['Suelta en dorado','Frena en rojo'],
    'e:esquinas': ['Elige un farol','Confirma en secreto'],
    'e:temari': ['Apunta o esquiva','Salta a tiempo'],
    'e:guino': ['Elige con {P}','Confirma en secreto'],
    'e:ecos': ['Toca una carta', 'Busca la pareja'],
    'g:bola': ['Acércate con {P}', '{A} para empujar'],
    'g:carritos': ['Pulsa {A} rápido', 'Acelera al bajar'],
    'g:daruma': ['Pulsa {A} sin parar', 'Infla tu daruma'],
    'g:arbol': ['Salta con {LR}', 'Busca el daruma'],
    'g:matcha': ['Pulsa {A} 10 veces', 'Calienta a 80°'],
    'g:buda': ['Avanza con {A}', 'Solo si cierra los ojos'],
    'g:pesca': ['Espera «¡PICA!»', 'Pulsa {A} al verlo'],
    'g:taiko': ['Pulsa {A} en el centro', 'Doble = dos toques'],
    'g:caballitos': ['Alterna {LR}', 'Salta con {A}'],
    'g:linternas': ['Sigue la sombra {P}', 'Dorada +3'],
    'g:memoria': ['Mira las luces', 'Repite en orden'],
    'g:sumo': ['Empuja con {A}', 'Cuida el centro'],
    'g:nubes': ['Muévete con {LR}', 'Tres rayos dan escudo'],
    'g:kane': ['Sigue tu aro', 'Pulsa {A} al cerrar'],
    'g:temizu': ['Vierte con {A}', 'Repite en verde'],
    'g:incienso': ['Sigue el humo {P}', 'Quédate dentro'],
    'g:farolhumo': ['Mantén {A}', 'Suelta en la línea'],
    'g:cucharon': ['Mira el cucharón', 'Pulsa {A} al pasar'],
    'g:campana': ['Pulsa {A} al cerrar', '4 faroles dan un gong'],
    'g:ojos': ['Arrastra {DEDO}', 'Desde un lado del ojo'],
    'g:omikuji': ['Pulsa {A} con el gato', 'Con la nube espera'],
    'g:toriicielo': ['Mantén {A} para subir', 'Arco dorado +3'],
    'g:sensu': ['Sigue la flecha {LR}', '6 pliegues por abanico'],
    'g:kendama': ['Pulsa {A} en verde', 'Punta +3'],
    'g:hanabi': ['Cuenta tu símbolo', 'Ignora las aspas'],
    'g:shinkansen': ['Espera tres verdes', 'Frena con {A} en oro'],
    'g:yukidaruma': ['Rueda con {P}', 'Cristal azul +14'],
    'g:tako': ['Sigue la flecha {LR}', 'Busca la corriente'],
    'g:onsen': ['Cuenta tres avisos', 'Sal con {A}'],
    'g:pachinko': ['Suelta con {A}', 'Centro +10'],
    'g:kusudama': ['Espera «¡Recibe!»', 'Prepara el pase {A}'],
    'g:taru': ['Salta con {A}', 'Supera el barril'],
    'g:somen': ['Fideos a la izquierda', 'Picante a la derecha'],
    'g:yukigassen': ['Apunta con {B}', 'Suelta para lanzar'],
    'g:zen': ['Pinta con {P}', 'Rodea para llenar'],
    'g:kasa': ['Sigue a Tanuki', 'Elige cuando paren'],
    'g:gomi': ['{A} Se quema', '{B} Se recicla'],
    'g:zabuton': ['Escucha la música', 'Al parar busca un aro {P}'],
    'g:impulso': ['Mantén {A} al bajar', 'Suelta en dorado'],
    'g:shuriken': ['Lanza con {A}', 'Centro +3'],
    'g:patio': ['Pulsa {A} en dorado', 'Farol de oro +5'],
    'g:pulso': ['Sube con {A}', 'Centro +3'],
    'g:filo': ['Corta con {A}', 'Doble +6'],
    'd:kendo': ['Espera «¡MEN!»', 'Golpea con {A}'],
    'd:cuerda': ['Pulsa {A} rápido', 'Para en «¡Aguanta!»'],
    'd:mochi': ['Mazo con {A}', 'Para si ves manos'],
    'd:hane': ['Espera el aro de oro', 'Devuelve con {A}'],
    'd:karuta': ['Escucha la palabra', 'Busca su carta'],
    'd:otoshi': ['Pulsa {A} en verde', 'Saca 5 piezas'],
    'd:avion': ['Mantén {A}', 'Suelta en verde'],
    'd:mame': ['Mira las ventanas', 'Golpea solo al oni'],
    'd:tronco': ['Equilibra con {LR}', 'Resiste el viento'],
    'd:sushi': ['Busca tu pieza', 'Pulsa {A} en dorado'],
    'd:koma': ['Lanza con {LR}', 'Busca el verde'],
    'd:hata': ['Roja {A}', 'Blanca {B}'],
    'd:janken': ['Elige con {A} {B} {X}', 'Gana con 5'],
    'd:kaze': ['Desliza {DEDO}', 'Sigue la flecha'],
    'd:zen': ['Cuenta los segundos', 'Pulsa {A} en tu número'],
    'd:oni': ['Corre con {P}', 'Con máscara atrapa'],
    'd:maneki': ['Toca al distinto {DEDO}', 'Gana con 3'],
    'd:filo': ['Corta con {A}', 'Amuleto −3'],
    's:shateki': ['Dispara con {A}', 'Apunta al centro'],
    's:kingyo': ['Espera «¡Atrapa!»', 'Lanza la red {A}'],
    's:takoyaki': ['Voltea con {A}', 'Solo las doradas'],
    's:kakigori': ['Suelta con {A}', 'Alinea las capas'],
    's:yabusame': ['Dispara con {A}', 'Verde en el centro'],
    's:suzu': ['Pulsa {A} en verde', '3 aciertos por cascabel'],
    's:temizu': ['Pulsa {A} en el agua', 'Llena el cucharón'],
    's:mochimaki': ['Cambia de flor {LR}', 'Recoge los mochis'],
    's:omikuji': ['Busca el signo', 'Toca su cajón {DEDO}'],
    's:toro': ['Sigue las ondas {LR}', 'Pasa bajo el arco'],
    's:grulla': ['Memoriza las flechas', 'Repite con {DP}'],
    's:bonsai': ['Toca brotes verdes', 'Evita las flores'],
    's:shodo': ['Traza con {DEDO}', 'Del rojo al verde'],
    's:bandeja': ['Equilibra con {LR}', 'Burbuja en verde'],
    's:filo': ['Corta con {A}', 'Dos frutas juntas +6'],
    'e:mikoshi': ['Pulsa el botón indicado', 'Alternen pasos'],
    'e:kemari': ['Mira tu aro', 'Pulsa {A} al cerrar'],
    'e:taue': ['Planta con {P}', 'Cubre al rival'],
    'e:ninja': ['Foco {P} atrapa', 'Ninjas {P} al pergamino'],
    'e:kanabo': ['Gigante {P} apunta', 'Equipo {P} esquiva'],
    'e:mamoru': ['Equipo {A} lanza', 'Guardián {P} protege'],
    'e:estrellas': ['Lancen con {A}', 'Dos aciertos dan +2']
  };
  const gestosMando = {
    'e:ecos': ['Mueve la mano con {P}', 'Elige con {A}'],
    'g:ojos': ['Mueve {P} y mantén {A}', 'Pinta el círculo'],
    'd:kaze': ['Sigue la flecha {DP}', 'Suelta al acertar'],
    'd:maneki': ['Busca al distinto {DP}', 'Elige con {A}'],
    's:omikuji': ['Busca el signo {DP}', 'Abre con {A}'],
    's:bonsai': ['Elige verde {DP}', 'Corta con {A}'],
    's:shodo': ['Mantén {A} y traza {P}', 'Del rojo al verde']
  };
  G.FZ_PRIMER_GESTO = M => {
    if (!M) return '';
    const id = keyOf(M), mando = G.FZ_GPMAP?.[id];
    const conMando = G.FZ_GPFAM?.() && (mando?.b?.length || mando?.nav || mando?.a);
    const par = conMando && gestosMando[id] || gestos[id];
    if (!par) return '';
    return `<div class="fz-gesto"><strong>${fill(par[0], M)}</strong><span>${fill(par[1], M)}</span></div>`;
  };
  G.FZ_COMO_KEY = keyOf;
  const somen = M => {
    const photo = (file, alt = '') => `<img src="img/fiesta/somen/${file}.webp" alt="${alt}">`;
    const dish = (way, title, bowl, foods, names) => `
      <div class="som-card">
        <b>${way}</b>
        <div>${photo(bowl, title)}<span>${foods.map(k => photo(k)).join('')}</span></div>
        <strong>${names}</strong>
      </div>`;
    return `<div class="som-guide">
      <div>Usa ${glyph('LR', M)} o toca una flecha antes de que caiga la comida.</div>
      <div class="som-dishes">
        ${dish('Izquierda', 'Vasija azul', 'azul', ['men','oro'], 'Fideos blancos y dorados')}
        ${dish('Derecha', 'Vasija roja', 'roja', ['chile','wasabi'], 'Chile y wasabi')}
      </div>
      <div class="som-gains"><span><b>+1</b> Acierto</span><span><b>+2</b> Dorado</span><span><b>2 s</b> Aturdido al fallar</span></div>
      <div>30 piezas. Antes del rombo puedes corregir una vez. Cuatro aciertos seguidos dan un escudo. ${esc(G.FZ_ESTACION.actual(M)?.regla || '')}</div>
    </div>`;
  };
  G.FZ_COMO_HTML = (M) => {
    if (M && M === G.FZ_MINI?.somen) return somen(M);
    const [meta, ...pasos] = instructions(M);
    // Si los símbolos ya llevan su lugar escrito, no duplicar «izquierda izquierda».
    const step = p => fill(G.FZ_GPFAM && G.FZ_GPFAM() ? p : p.replace(/\{[ABXY]\} (?=izquierda|derecha|arriba|abajo|centro)/g, ''), M);
    return `<div class="fzm-meta"><i>Meta</i><span>${fill(meta, M)}</span></div><ol class="fzm-steps">${pasos.map((p, n) => `<li><b class="fzm-n">${n + 1}</b><span>${step(p)}</span></li>`).join('')}</ol>`; };
  // Rodajes de la versión 427, a 24 fotogramas/s. El cambio de ritmo
  // está en la película, la simulación de la partida no se modifica.
  const ejemplos = {
    'g:caballitos': [
      [0, 1, 'ritmo', 'Alterna', 'LR'],
      [88, 2, 'espera', 'Prepárate'],
      [108, 2, 'accion', '¡Salta!', 'A'],
      [118, 2, 'vuelo', 'Sobre la valla'],
      [139, 2, 'premio', '¡Impulso!']
    ],
    's:yabusame': [
      [0, 1, 'ritmo', 'Busca la tabla'],
      [74, 1, 'espera', 'Oro o verde'],
      [96, 1, 'accion', '¡Dispara!', 'A'],
      [110, 2, 'vuelo', 'Flecha en vuelo'],
      [144, 2, 'premio', '¡Centro! +1,25']
    ]
  };
  G.FZ_CLIP = M => {
    const k = keyOf(M);
    if (!k) return '';
    const v2 = k === 'g:matcha' || ejemplos[k];
    return 'img/fiesta/clips/' + k.replace(':','-') + (v2 ? '-v2' : '') + '.mp4';
  };
  // Se vuelve a montar al cambiar de mando, sin tocar el vídeo ni el foco.
  G.FZ_ENSAYO = M => {
    const tomas = ejemplos[keyOf(M)];
    if (!tomas || M.clip) return null;
    return tomas.map(([cuadro,paso,estado,texto,tecla]) => ({
      inicio:cuadro / 24, paso, estado,
      html: (tecla ? glyph(tecla,M) : '') + '<span>' + texto + '</span>'
    }));
  };
})();

// El mismo juego conserva su clave de controles y renueva solo la grabación.
(() => {
  const G = K.games, clip = G.FZ_CLIP;
  G.FZ_CLIP = M => M && M === G.FZ_TEAM?.kanabo ? 'img/fiesta/clips/e-kanabo-v2.mp4' : clip(M);
})();
