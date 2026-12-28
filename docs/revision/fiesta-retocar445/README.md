# Fiesta · Diez retos para jugar en familia

## Qué se puede hacer ahora

| Prueba | Acción y señal | Archivo |
| --- | --- | --- |
| Gran Sumo | La persona en la trayectoria ve «¡Esquiva!» y se enciende su botón. Con la palanca suelta da un paso de lado ante el primer atacante. Cerca del borde se inclina el paso hacia el centro. Un roce bien esquivado permite contraatacar de inmediato. | `fiesta-minis-sumo.js` |
| Ceremonia del Matcha | Parar antes del verde interrumpe el agua una vez. Retoma desde el mismo nivel. El cucharón desacelera al pasar sobre la taza. Los puntos parciales usan los mismos pesos del resultado final. | `fiesta-minis-matcha.js` |
| Bola Loca | Al acercarse a la cornisa, soltar la dirección y usar el impulso devuelve la bola hacia la cumbre. Las órdenes explícitas tienen prioridad. | `fiesta-minis-bola.js` |
| Galope Loco | «¡Listo!» confirma que se registró el salto ligeramente anticipado. El despegue espera a la franja. Tras un tropiezo se puede reanudar el galope con cualquiera de los lados. | `fiesta-minis2.js` |
| Humo de la Suerte | Tras recuperarse de un golpe o una caída, el jugador dispone de medio segundo de escudo para salir del alcance. El aro se contrae y el letrero avisa. | `fiesta-minis4.js` |
| Guerra de Nieve | Al soltar detrás de la barrera se conserva la mira hasta poder disparar. «Tiro listo» confirma la orden. Cancelar un contacto táctil ya no lanza una bola por accidente. | `fiesta-minis-somen.js` |
| Trompos de Festival | Pulsar hacia el centro cuando el trompo sale hacia la zona naranja permite frenar a cambio de 3,5 puntos porcentuales de giro. Hay que volver al centro para usarlo de nuevo. | `fiesta-minis-vs.js` |
| El Gigante del Kanabō | La cruz blanca marca dónde correr, la franja naranja dónde saltar y el aro que se cierra indica el instante del golpe. La colisión tiene en cuenta el último paso y la altura de ese fotograma. | `fiesta-eq-kanabo.js` |
| Ninjas en el Castillo | El humo usado al quedar expuesto al foco da un impulso de escape durante 0,62 segundos. El aro dorado lo señala. El destello mantiene su capacidad de eliminar. | `fiesta-eq-ninja.js` |
| Protege al Daruma | Una proyección en el suelo sigue al abanico. Se ilumina al poder devolver bolsas. Tocar en vacío conserva la ráfaga y evita perder 4,5 segundos. | `fiesta-eq-daruma.js` |

Las instrucciones y pistas de las diez pruebas cambian en `fiesta-como.js`. En los juegos que usan el marcador flotante común de `fiesta-minis.js`, se penalizan ubicaciones detrás de los controles táctiles. Sus dimensiones se vuelven a medir al cambiar de panel o de tamaño de pantalla.

## Antes y después

Capturas del juego en Chromium con un puesto humano simulado, tres rivales CPU y mandos simulados. El montaje avanza el reloj sin dibujar los fotogramas intermedios, omite el audio y las sombras en tiempo real y dibuja la escena elegida con WebGL. Base `ddd7322a9`.

| Juego y tamaño | Antes | Después |
| --- | --- | --- |
| Sumo 1180 × 820 | [Antes](sumo-antes-1180.jpg) | [Después](sumo-despues-1180.jpg) |
| Sumo 820 × 1180 | [Antes](sumo-antes-820.jpg) | [Después](sumo-despues-820.jpg) |
| Sumo 390 × 844 | [Antes](sumo-antes-390.jpg) | [Después](sumo-despues-390.jpg) |
| Matcha 1180 × 820 | [Antes](matcha-antes-1180.jpg) | [Después](matcha-despues-1180.jpg) |
| Matcha 820 × 1180 | [Antes](matcha-antes-820.jpg) | [Después](matcha-despues-820.jpg) |
| Matcha 390 × 844 | [Antes](matcha-antes-390.jpg) | [Después](matcha-despues-390.jpg) |
| Kanabō 1180 × 820 | [Antes](kanabo-antes-1180.jpg) | [Después](kanabo-despues-1180.jpg) |
| Daruma 1180 × 820 | [Antes](mamoru-antes-1180.jpg) | [Después](mamoru-despues-1180.jpg) |

En las capturas iniciales de Daruma el control central ocultaba a un lanzador. Se corrigió el encuadre apaisado con un único puesto humano en Daruma y Kanabō. En Sumo el borde del botón de esquiva se dibuja por fuera del medallón para que el estilo general de los mandos no anule la señal.

## Qué se comprobó

- En Chromium, 74 finales válidos en dos tandas de 64 y 10 títulos. Se ejecutaron los bucles de juego con cuatro puestos de grupo o de equipo, dos de duelo o uno individual, a dificultad normal (`lvl = 1`), con semilla inicial 121117 en una ventana de 390 × 844. Hubo 38 pruebas de grupo, 16 duelos, 6 enfrentamientos de equipos y 14 individuales. El resultado coincide con el formato de cada modalidad. Ninguna excepción, error de consola ni controles de juego pendientes al devolver el resultado.
- El simulador técnico usó un reloj acelerado en pasos de 50 ms, personajes de prueba sin malla y sin renderizado ni audio. En Pum-Mochi, el primer ensayo se detuvo en la tarjeta que requiere «Seguir». Se añadió el toque al simulador. En la repetición se obtuvo 11 a 10 y se cerró la tarjeta. Se reinició Chromium para los diez últimos títulos para evitar la ralentización del entorno de ensayo. Las imágenes se obtuvieron en ejecuciones separadas con los personajes reales.
- Se ejecutaron los 78 programas `tools/fiesta-*.js`. Se repitieron las pruebas afectadas por los ajustes. `node tools/fiesta-retos.js` verifica las diez reglas avanzadas y el reposicionamiento del marcador al girar. `node tools/fiesta-equipos-ia.js` comprueba 126 casos de IA. `node tools/fiesta-sumo.js` reproduce ocho torneos y `node tools/fiesta-matcha.js` prueba entradas mixtas y cierres en cada fase.
- Pendientes la prueba física en familia, las mediciones de rendimiento en iPad y la comprobación con mandos reales. Una sola partida por título permite comprobar el cierre y el formato de la clasificación. Para evaluar el equilibrio hace falta alternar puestos y repetir las pruebas con personas.

## Dónde probar primero

En seis partidas se compartió el primer puesto. Hubo tres empates a tres entre las CPU en Agua Pura, Agua, Mano, ¡Boca! y Farol de Humo. Además, en seis de las catorce actividades individuales la CPU alcanzó el máximo. Merece la pena comprobar si a un principiante también le resultan accesibles y si se entiende el reparto de premios en los empates. Se conservan los desempates y la economía existentes.

## Resultados de la revisión individual

J1 a J4 son posiciones en la mesa. El signo + une a quienes comparten el primer puesto. En los equipos se indica el bando vencedor según el orden del juego y en los individuales el porcentaje del resultado devuelto, redondeado al entero más próximo. La última columna propone qué observar en una partida real.


### Diez retos avanzados

| Juego | Resultado | Qué observar con la familia |
| --- | --- | --- |
| ¡Hakkeyoi! Gran Sumo | J4 | Esquivar a quien amenaza aunque haya un rival al lado |
| Bola Loca | J3 | Soltar la dirección y usar el impulso al borde |
| Ceremonia del Matcha | J3 | Parar demasiado pronto y aprovechar la segunda ocasión |
| El Gigante del Kanabō | Bando 2 | Distinguir dónde saltar y dónde hay que correr |
| Galope Loco | J1 | Confirmar el salto anticipado y recuperar el ritmo al tropezar |
| Humo de la Suerte | J1 | Volver a la nube durante el medio segundo de escudo |
| Ninjas en el Castillo | Bando 2 | Usar el humo al cruzar la luz y evitar el destello |
| Protege al Daruma | Bando 1 | Devolver dos bolsas y conservar la ráfaga si no hay ninguna |
| Trompos de Festival | J2 | Activar el contragiro y volver al centro para recuperarlo |
| Yukigassen: Guerra de Nieve | J3 | Soltar la bola a cubierto y conservar el blanco hasta salir |

### Grupo

| Juego | Resultado | Qué observar con la familia |
| --- | --- | --- |
| ¡A Separar la Basura! | J2 + J3 | Distinguir orgánico y reciclaje antes de acelerar |
| ¡Al Cojín! | J2 | Buscar un segundo asiento al perder el primero |
| ¡Frena el Shinkansen! | J1 | Percibir la zona de frenado durante la lluvia |
| ¡Gooong! | J3 | Acertar el sexto cierre con el sonido bajo |
| ¡Gran Suerte! | J1 | Distinguir gato de nube desde el otro extremo del iPad |
| ¡Infla-ruma! | J2 | Identificar quién está más cerca de completar el globo |
| ¡Pica, Koi! | J3 | Distinguir la señal buena de la falsa |
| ¿Dónde está Tanuki? | J3 | Seguir la pieza al cruzarse dos sombreros |
| Abanico Veloz | J2 | Leer los pliegues sin tapar el abanico |
| Agua Pura | J1 + J2 + J3 | Reconocer que llenar y parar son dos toques |
| Agua, Mano, ¡Boca! | J1 + J2 + J3 | Ver el cambio del letrero iluminado |
| Aguanta en el Onsen | J4 | Salir del baño antes de perder el turno |
| Columpio del Gong | J3 | Relacionar balanceo y precisión al tocar la campana |
| Cometa en el Viento | J1 | Volver a la corriente sin invertir los controles |
| Cuenta Hanabi | J3 | Evitar contar un fuego con otro símbolo del mismo color |
| Don-Don Taiko | J1 | Corregir el siguiente golpe tras un adelanto |
| Farol de Humo | J1 + J2 + J3 | Parar con tiempo por la inercia del humo |
| Farolitos Gemelos | J1 | Recordar posiciones cuando aumenta la secuencia |
| Kendama Hop | J2 | Distinguir aterrizaje y cadena de aciertos |
| Kusudama Pasa-Pasa | J2 | Ver quién lleva el objeto antes de que estalle |
| Lluvia de Luces | J1 | Distinguir una luz aprovechable de un obstáculo |
| Muñeco Gigante | J1 | Distinguir el tamaño de las bolas al apilarlas |
| Nagashi Sōmen | J2 + J4 | Reconocer ambos recipientes al entrar en la racha rápida |
| Nube Saltarina | J2 | Leer altura y racha cerca del techo |
| Nube Veloz | J2 | Entender a quién pertenece cada marcador |
| Ojito de Daruma | J3 | Comprobar la alineación final de los dos ojos |
| Pachinko Neko | J4 | Relacionar carril de caída y puntos |
| Rastrillo Zen | J1 | Leer qué parte queda por rastrillar |
| Salta los Barriles | J2 | Reconocer la altura del salto antes de una pareja de barriles |
| Trepa-Daruma | J2 | Leer el tercer acierto y el seguro de caída |
| Turbo Carritos | J1 | Comparar el orden de llegada tras el último giro |
| Un, Dos, ¡Buda! | J2 | Detectar la orden de quedarse quieto sin sonido |

### Equipos

| Juego | Resultado | Qué observar con la familia |
| --- | --- | --- |
| ¡Wasshoi! Carrera de Mikoshi | Bando 2 | Ver cuándo la pareja pierde el paso |
| Arrozal en Equipo | Bando 2 | Distinguir propiedad del terreno y recuperar parcelas |
| Kemari en Pareja | Bando 2 | Mantener la racha de pases entre dos personas |

### Duelos

| Juego | Resultado | Qué observar con la familia |
| --- | --- | --- |
| ¡Arriba la Roja! | J1 | Cambiar de bandera sin soltar antes de tiempo |
| ¡El Gato Distinto! | J1 | Elegir con la cruceta en las nueve posiciones |
| ¡Fuera, Oni! | J1 + J2 | Mantener la máscara azul fuera de los golpes |
| ¡MEN! | J1 | Leer la apertura con poco tiempo de reacción |
| Avioncitos de Papel | J2 | Comparar distancias en un aterrizaje ajustado |
| Diez Segundos Zen | J1 | Poder seguir contando al desaparecer el reloj |
| El Tronco del Estanque | J2 | Percibir el aviso antes del siguiente tronco |
| Hane-Hane | J2 | Ver el alcance del golpe junto al borde |
| Kaiten Sushi | J1 | Distinguir platos adyacentes al cambiar la velocidad |
| Karuta Rayo | J1 | Reconocer la carta con poca lectura |
| Martillazo | J2 | Identificar la pieza en riesgo de caída |
| Molinetes al Viento | J1 | Avanzar con la cruceta sin girar en falso |
| Onigokko: ¡Las Traes! | J2 | Leer el cambio entre quien persigue y quien escapa |
| Pum-Mochi | J1 | Entender el segundo aro y confirmar la tarjeta al terminar |
| Tira-Tira | J2 | Coordinar fuerza y ritmo al tirar |

### Individuales

| Juego | Resultado | Qué observar con la familia |
| --- | --- | --- |
| ¡Lluvia de Mochis! | 76 % | Ignorar el primer tirón sin perder la captura |
| ¡Suzu-Suzu! | 80 % | Diferenciar el ruido del cascabel de una distracción |
| Cucharón Travieso | 100 % | Repetir el orden de purificación |
| Farolito Río Abajo | 67 % | Mantener el farol en la corriente al cambiar de lado |
| Flecha Veloz | 75 % | Soltar una flecha con margen tras dos fallos |
| Grulla Express | 40 % | Distinguir el pliegue correcto en una pantalla pequeña |
| Omikuji Relámpago | 50 % | Reconocer el premio correcto en la última aparición |
| Pesca-Pez | 100 % | Distinguir el pez a tiempo al entrar en la red |
| Pincel Maestro | 100 % | Seguir el inicio y final de cada trazo |
| Taco-Volteo | 100 % | Distinguir dorado y quemado |
| Té sin Derramar | 92 % | Cambiar de lado sin confundir equilibrio y velocidad |
| Tijeras de Bonsái | 86 % | Elegir el momento de cortar antes del último brote |
| Tiro de Feria | 100 % | Ver el blanco activo durante el movimiento |
| Torre Helada | 100 % | Distinguir ritmo regular de pulsaciones muy rápidas |
