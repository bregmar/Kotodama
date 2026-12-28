# Fiesta en familia · Las 74 pruebas

## Qué cambia al jugar

- **El Gato Distinto** permite recorrer las nueve figuras con palanca o cruceta y confirmar con el botón principal. El marco sale del centro. Cada ronda coloca las dos respuestas a la misma distancia en pasos de cruceta y conserva las mismas cortinas para ambas. Si las dos CPU ya fallaron, se pasa a la revelación sin agotar el reloj.
- **Molinetes al Viento** reconoce palanca y cruceta. La señal se adapta al mando de la persona que juega. En el borde superior de una pantalla compartida se gira una sola vez el gesto táctil. Antes, la pista local podía indicar lo contrario de la secuencia.
- **Nube Saltarina** usa la altura prevista del personaje para el marcador si no hay malla medible.
- **Hanetsuki** omite la pincelada si la malla no está disponible. El primer ensayo con personajes vacíos encontró dimensiones infinitas al pintar la cara. Se repitió ese caso con la protección activa.
- **Ayuda infantil opcional** conserva la elección de cada perfil. Elimina las pulsaciones extra aleatorias que podían estropear un golpe de precisión o iniciar otro paso de Matcha. Los rivales automáticos bajan un nivel si pueden. En Infla-ruma, Tira-Tira y Turbo Carritos se modera además la frecuencia de la CPU un 18 % para 8 o 9 años y un 30 % para menores de 8. Es un primer ajuste por probar. Los compañeros de equipo mantienen su nivel. Si hay ayuda en ambos bandos se conserva la dificultad de todos los aliados.
- **Las 74 presentaciones** explican la habilidad, la dificultad inicial y una pista concreta por juego. La pista sustituye el espacio vacío durante la carga o si falla el clip. Durante la reproducción se sitúa debajo, salvo en pantallas de poca altura o al ampliar. En vertical se reservan los botones de inicio y se desplazan los pasos largos dentro de su panel. Se aclaran metas como repetir una secuencia en Farolitos Gemelos y las diferencias entre los dos Omikuji.

## Comparativas

Capturas de Chromium con el mismo encuadre y controles simulados. Las fichas muestran el estado con movimiento reducido y el ejemplo disponible bajo demanda. El resto son capturas de la escena de juego con Three.js.

| Vista | Base v442 | Con los cambios |
| --- | --- | --- |
| Ficha 1180 × 820 | [Antes](pista-antes-1180.jpg) | [Después](pista-despues-1180.jpg) |
| Ficha 820 × 1180 | [Antes](pista-antes-820.jpg) | [Después](pista-despues-820.jpg) |
| Ficha 390 × 844 | [Antes](pista-antes-390.jpg) | [Después](pista-despues-390.jpg) |
| El Gato Distinto 390 × 844 | [Antes](maneki-antes-390.jpg) | [Después](maneki-despues-390.jpg) |
| Molinetes al Viento 390 × 844 | [Antes](kaze-antes-390.jpg) | [Después](kaze-despues-390.jpg) |

## Verificación técnica

- Se abrieron las 74 fichas en Chromium a los tres tamaños en modo táctil y con indicaciones de PlayStation, Nintendo, Xbox y genérico. En las 1.110 combinaciones se revisaron el consejo, las marcas de botones resueltas, el ancho de los paneles y el acceso al botón de inicio, tanto en espera como con la distribución de controles del vídeo. Se verificó el espacio del reproductor sin reproducir los 74 archivos. En los tres juegos de un jugador contra el equipo se midieron por separado las dos columnas en horizontal.
- En las dos escenas de duelo se simularon entradas de un mando PlayStation. El cursor recorrió 4, 1, 0, 3, 6, 7, 8, 5, 2, 1 y 4, con confirmación y penalización por respuesta errónea. En Molinetes se enviaron 21 direcciones. Otra prueba envió 20 gestos táctiles por cada uno de los dos bordes opuestos y el último gesto desde arriba. Todas terminaron sin botones residuales ni errores registrados.
- En una tanda acelerada de CPU fácil finalizaron **74 de 74** títulos sin excepción, errores de consola ni restos de controles en la salida. Se adelantó el reloj por pasos de 50 ms, con sonido, modelos de personajes y dibujo por fotograma desactivados. La columna CPU solo indica que terminó la lógica de la ronda. El ensayo de premios individuales usa la lógica del jugador automático. Estas pruebas detectan bloqueos y fallos de entrada. No miden la tasa de imágenes, la memoria de un iPad, la experiencia de menores ni la equidad estadística.
- Con Node se ejecutaron `tools/fiesta-familias.js`, `tools/fiesta-duelos-planos.js`, `tools/fiesta-duelos-limites.js`, `tools/fiesta-toma.js` y `tools/fiesta-saldo.js`. Cubren asignación de mandos, reconexión, diagonal y zona neutra, ayudas, fichas, 180 encuadres, 45 duelos, 25 tomas y reparto de premios.

## Evaluación individual y prueba familiar pendiente

Se estimó la dificultad para una primera partida según las acciones simultáneas, la memoria y el tiempo de reacción. Hay 22 de entrada fácil, 42 de nivel medio y 10 avanzados. Es independiente del nivel configurado de la CPU.

Para probar en familia, conviene jugar primero sin explicar la regla en voz alta. Después se intercambian posiciones o roles y se prueba otro control. Observar si cada persona sabe qué acción le dio puntos y preguntar si desea repetir. Comparar una ronda con ayuda y otra sin ella si se usa un perfil apto. La última columna recoge una pregunta específica pendiente para cada título. La diversión queda por validar en casa.

### Grupo

| Juego | Reto | Pista de juego | CPU | Prueba familiar |
| --- | --- | --- | --- | --- |
| ¡A Separar la Basura! | Fácil · Clasificar | La comida se quema. Las latas se reciclan. | Fin | ¿Distinguen caja de cartón y papel usado sin leer? |
| ¡Al Cojín! | Medio · Reflejos | Busca dos cojines por si te quitan el primero. | Fin | ¿Entienden la señal con el volumen bajo? |
| ¡Frena el Shinkansen! | Medio · Puntería | Guarda la calma en el último tren. Vale doble. | Fin | ¿Con lluvia queda margen para elegir el centro? |
| ¡Gooong! | Fácil · Ritmo | Mira tu aro, no el tronco. Cada golpe llega antes. | Fin | ¿Logran anticipar el sexto cierre sin adivinar? |
| ¡Gran Suerte! | Fácil · Reflejos | Solo toca al gato. Llegar segundo también suma. | Fin | ¿Identifican la nube sin entender el kanji? |
| ¡Hakkeyoi! Gran Sumo | Avanzado · Combate | Vuelve al centro para recargar después de empujar. | Fin | ¿Un principiante consigue esquivar al ver la flecha? |
| ¡Infla-ruma! | Fácil · Rapidez | Pulsa con un ritmo que puedas mantener hasta el final. | Fin | ¿Con ayuda la carrera sigue reñida? |
| ¡Pica, Koi! | Fácil · Reflejos | Ignora los tirones pequeños. Espera a «¡PICA!». | Fin | ¿El flotador distrae demasiado al empezar? |
| ¿Dónde está Tanuki? | Medio · Memoria | Sigue un solo sombrero incluso cuando se crucen. | Fin | ¿Se puede seguir el último cruce? |
| Abanico Veloz | Medio · Rapidez | Busca el color de tu mesa antes de mirar la flecha. | Fin | ¿Se lee el progreso tras cinco pliegues? |
| Agua Pura | Fácil · Puntería | Prepara la segunda pulsación al entrar en verde. | Fin | ¿Distinguen abrir y cerrar de mantener pulsado? |
| Agua, Mano, ¡Boca! | Medio · Atención | Busca el letrero brillante después de cada cambio. | Fin | ¿El primer cambio de sentido se ve a tiempo? |
| Aguanta en el Onsen | Fácil · Decisión | Si sube mucho el vapor, sal para conservar tus puntos. | Fin | ¿Perciben el aviso antes de hervir? |
| Bola Loca | Avanzado · Equilibrio | Aléjate del hielo. Al final conviene estar en el centro. | Fin | ¿Pueden responder si la burbuja los hace pequeños? |
| Ceremonia del Matcha | Avanzado · Secuencia | Tras calentar, el agua cae sola. Para en verde. | Fin | ¿Recuerdan cuándo pasan de verter a batir? |
| Columpio del Gong | Medio · Ritmo | Espera al dorado. Un golpe fallido apaga un farol. | Fin | ¿Se perciben los dos faroles del golpe perfecto? |
| Cometa en el Viento | Medio · Movimiento | Corrige poco a poco para no salir del viento dorado. | Fin | ¿Se entiende la pérdida de altura al salir? |
| Cuenta Hanabi | Medio · Atención | Cuenta tu símbolo. Ignora las aspas aunque coincida el color. | Fin | ¿Pueden confirmar sin perder la cuenta? |
| Don-Don Taiko | Medio · Ritmo | Si lees «Antes», espera un poco más en la siguiente nota. | Fin | ¿La palabra de corrección ayuda en la siguiente nota? |
| Farol de Humo | Medio · Puntería | Suelta cuando el aro azul llegue a la línea dorada. | Fin | ¿Entienden cuánto subirá el humo al soltar? |
| Farolitos Gemelos | Medio · Memoria | Di las direcciones en voz baja y luego repítelas. | Fin | ¿Repiten posiciones sin buscar parejas? |
| Galope Loco | Avanzado · Ritmo | Al ver «¡Salta!», prioriza la valla sobre el galope. | Fin | ¿Recuperan la alternancia tras el primer tropiezo? |
| Humo de la Suerte | Avanzado · Combate | Quédate dentro del humo y salta si intentan sacarte. | Fin | ¿Los golpes impiden entender dónde puntúan? |
| Kendama Hop | Medio · Puntería | Mira la punta de la línea. Espera al verde. | Fin | ¿La copa pequeña se ve en cuatro plazas? |
| Kusudama Pasa-Pasa | Fácil · Reflejos | Vigila a quien te pasa la bola para anticiparte. | Fin | ¿Identifican quién sostiene la bola? |
| Lluvia de Luces | Fácil · Movimiento | Busca las sombras. Las doradas valen tres. | Fin | ¿La lluvia oculta las últimas sombras? |
| Muñeco Gigante | Fácil · Movimiento | Rodea las hogueras aunque haya nieve al otro lado. | Fin | ¿Se aprecia cuánto derrite el fuego? |
| Nagashi Sōmen | Medio · Clasificar | Fideos a la izquierda. Picante a la derecha. | Fin | ¿Pueden recuperar el ritmo después del aturdimiento? |
| Nube Saltarina | Medio · Movimiento | Suelta un poco antes de llegar al centro de la puerta. | Fin | ¿Distinguen una puerta dorada de su centro? |
| Nube Veloz | Medio · Movimiento | Deja libre un carril de escape junto a cada tormenta. | Fin | ¿Se entiende por qué se bloquea el cambio? |
| Ojito de Daruma | Medio · Precisión | Rellena primero el centro y deja el borde para el final. | Fin | ¿Pintan sin salirse usando palanca y dedo? |
| Pachinko Neko | Fácil · Puntería | Suelta cerca del centro. Los rebotes pueden desviarte. | Fin | ¿Se entiende qué parte depende del azar? |
| Rastrillo Zen | Fácil · Movimiento | Pinta encima de tu rival para quitarle terreno. | Fin | ¿Distinguen el color que están recuperando? |
| Salta los Barriles | Medio · Ritmo | Busca que la parte más alta del salto quede sobre el barril. | Fin | ¿Distinguen un salto normal de uno perfecto? |
| Trepa-Daruma | Medio · Rapidez | Busca el daruma antes de elegir la siguiente rama. | Fin | ¿Se ve el aviso de protección contra caídas? |
| Turbo Carritos | Fácil · Rapidez | Sigue pulsando al aterrizar para aprovechar el impulso. | Fin | ¿Una salida lenta permite remontar con ayuda? |
| Un, Dos, ¡Buda! | Medio · Reflejos | Frena al oír la campana. Esperar a los ojos es arriesgado. | Fin | ¿Pueden detenerse también sin sonido? |
| Yukigassen: Guerra de Nieve | Avanzado · Combate | Al ver «¡Cúbrete!», usa el escudo antes de volver a apuntar. | Fin | ¿Es fácil pasar del tiro a la defensa? |

### Equipos

| Juego | Reto | Pista de juego | CPU | Prueba familiar |
| --- | --- | --- | --- | --- |
| ¡Wasshoi! Carrera de Mikoshi | Medio · Equipo | Digan «yo» y «tú» para turnarse sin tropezar. | Fin | ¿Se entiende el turno de una pareja con CPU? |
| Arrozal en Equipo | Medio · Equipo | Cubran zonas distintas y salpiquen sobre el color rival. | Fin | ¿Se distinguen ambos equipos con agua en movimiento? |
| El Gigante del Kanabō | Avanzado · Esquiva | El gigante apunta al centro del grupo. Corran separados. | Fin | ¿Distinguen el golpe directo de la onda que se salta? |
| Kemari en Pareja | Medio · Equipo | Avisa a tu pareja cuando le pases la pelota. | Fin | ¿Se distingue el aro de cada compañero? |
| Ninjas en el Castillo | Avanzado · Estrategia | El humo oculta del foco. El destello atraviesa el humo. | Fin | ¿Saben cuándo conviene reservar el destello? |
| Protege al Daruma | Avanzado · Estrategia | Ataquen desde lados distintos. El guardián tiene ráfagas. | Fin | ¿Se reconoce qué lado cubre el abanico? |

### Duelos

| Juego | Reto | Pista de juego | CPU | Prueba familiar |
| --- | --- | --- | --- | --- |
| ¡Arriba la Roja! | Medio · Atención | Espera a que suba la bandera entera. Tanuki finge. | Fin | ¿Ambos ven el amago antes de perder el punto? |
| ¡El Gato Distinto! | Medio · Atención | Compara por filas. Busca un cambio de color o de forma. | Fin | ¿Llegan igual de rápido a esquinas con mando y dedo? |
| ¡Fuera, Oni! | Medio · Atención | Si ves una máscara blanca, espera a que se vaya. | Fin | ¿Confunden un giro de máscara con otra ventana? |
| ¡MEN! | Fácil · Reflejos | Espera a leer «¡MEN!» aunque el rival se mueva. | Fin | ¿Se distingue el inicio válido del amago? |
| Avioncitos de Papel | Fácil · Puntería | Busca de nuevo el verde. El viento mueve la marca. | Fin | ¿Se entiende que soltar lanza el avión? |
| Diez Segundos Zen | Medio · Ritmo | Cuenta en silencio al mismo ritmo que el reloj. | Fin | ¿Recuerdan que la meta cambia entre rondas? |
| El Tronco del Estanque | Medio · Equilibrio | Compensa la ráfaga poco a poco sin pasarte del centro. | Fin | ¿La pista de viento se entiende antes de caer? |
| Hanetsuki | Medio · Ritmo | Espera al aro dorado aunque el volante se acerque rápido. | Fin | ¿Al acelerar aún distinguen el turno? |
| Kaiten Sushi | Medio · Atención | Mira solo la próxima pieza que falta en tu tabla. | Fin | ¿Tras el bloqueo recuerdan qué pieza sigue? |
| Karuta Rayo | Medio · Memoria | Localiza las cuatro cartas antes de escuchar la palabra. | Fin | ¿Coinciden las posiciones de cartas y botones? |
| Martillazo | Fácil · Puntería | Tras fallar, espera al verde antes de volver a intentar. | Fin | ¿Se percibe por qué se pierde una pieza? |
| Molinetes al Viento | Medio · Rapidez | Haz un movimiento por flecha y vuelve al centro. | Fin | ¿Pueden repetir la misma dirección dos veces? |
| Onigokko: ¡Las Traes! | Medio · Estrategia | Al escapar, rodea las linternas para cambiar de dirección. | Fin | ¿Reconocen el cambio de perseguidor? |
| Pum-Mochi | Medio · Ritmo | Si aparece la pata, espera aunque coincidan los aros. | Fin | ¿Se percibe el peligro durante el golpe extra? |
| Tira-Tira | Fácil · Rapidez | Mantén el ritmo aunque la cinta pase a tu lado. | Fin | ¿La ayuda reduce la diferencia sin decidir el duelo? |
| Trompos de Festival | Avanzado · Combate | Lanza en verde y recupera el centro después de chocar. | Fin | ¿Separan la fase de lanzar de la de conducir? |

### Premios individuales

| Juego | Reto | Pista de juego | CPU | Prueba familiar |
| --- | --- | --- | --- | --- |
| ¡Lluvia de Mochis! | Medio · Movimiento | Busca la flor del suelo. Evita las cruces rojas. | Fin | ¿Se ve el aro cuando caen varios mochis? |
| ¡Suzu-Suzu! | Fácil · Ritmo | Tras un acierto, espera al extremo contrario. | Fin | ¿Pueden hacer tres sin pulsar de más? |
| Cucharón Travieso | Medio · Secuencia | Vuelve al agua entre una mano y otra. | Fin | ¿Distinguen este ritual del de Agua Pura? |
| Farolito Río Abajo | Medio · Movimiento | Sigue el oro para puntuar y el turquesa para pasar. | Fin | ¿Interpretan la indicación doble a tiempo? |
| Flecha Veloz | Medio · Puntería | El dorado ya acierta. El centro verde da un extra. | Fin | ¿Queda tiempo de apuntar a las tablas pequeñas? |
| Grulla Express | Medio · Memoria | Si fallas, sigue desde la flecha que te muestran. | Fin | ¿Entienden la segunda oportunidad sin reiniciar? |
| Omikuji Relámpago | Medio · Atención | Compara los trazos de arriba antes de mirar el resto. | Fin | ¿Reconocen el símbolo después de retirar la pista? |
| Pesca-Pez | Fácil · Puntería | Tienes seis intentos. Espera al pez que cruce la red. | Fin | ¿La red mojada indica bien los intentos restantes? |
| Pincel Maestro | Medio · Precisión | Sigue el trazo desde el punto rojo hasta el verde. | Fin | ¿Saben levantar el dedo entre trazos? |
| Taco-Volteo | Fácil · Atención | Voltea solo las doradas. Las quemadas se cambian solas. | Fin | ¿Se reconoce el dorado sin confundir la luz? |
| Té sin Derramar | Medio · Equilibrio | Mira las hojas para saber cuándo viene el viento. | Fin | ¿Entienden cuándo soltar tras la ráfaga? |
| Tijeras de Bonsái | Medio · Atención | Prioriza el brote del aro. No cortes las flores rosas. | Fin | ¿Llegan antes de que se vacíe usando cruceta? |
| Tiro de Feria | Fácil · Puntería | Espera a que el premio entre en la mira antes de tirar. | Fin | ¿Se ve el centro de la mira en objetos pequeños? |
| Torre Helada | Fácil · Puntería | Alinea los bordes para conservar todo el hielo posible. | Fin | ¿Comprenden por qué se estrecha la torre? |
