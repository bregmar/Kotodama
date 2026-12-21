# Fiesta · Revisión de 74 minijuegos en partida

21 de diciembre de 2026 · Base `d7790f3` (v407) · Propuestas sin publicar

## Alcance

La prueba inicial llegó al resultado en 38 juegos de grupo, 16 duelos, 14 retos individuales y 6 juegos de equipos. Ninguno de los 74 dejó un contenedor de controles táctiles al terminar. El inventario se contrastó con las guías de los juegos, incluidas las seis fichas de equipos.

- Se combinaron temporalmente los cambios de código de [#480](https://github.com/bregmar/Kotodama/pull/480) a [#501](https://github.com/bregmar/Kotodama/pull/501) en una copia de trabajo. Se ejecutó el método de partida de cada juego de Fiesta con los modelos 3D y las reglas reales. Chromium usó un reloj controlado, pasos de 40 ms y participantes automáticos. La tabla recoge el tiempo simulado de la primera partida con ese montaje, incluida la presentación que realiza cada juego.
- Se revisaron las imágenes tomadas durante las partidas. En la serie general se dibujaron fotogramas seleccionados y se omitieron sombras y audio. Esto sirve para encontrar fallos de posición y lectura. No mide los FPS ni permite juzgar el movimiento continuo, el sonido o la dificultad para una familia.
- Se repitieron los 38 minijuegos de grupo con una combinación posterior de cambios, además de verificaciones específicas de Farol, Carritos y las cuatro cámaras de [#526](https://github.com/bregmar/Kotodama/pull/526). Los 16 duelos y 14 individuales se repitieron en sus ramas. En equipos se repitieron las seis partidas con los cambios de [#507](https://github.com/bregmar/Kotodama/pull/507) y se comprobaron la lógica y los marcadores. Cada serie usó las ramas disponibles en ese momento.
- Las 74 guías se generaron en modo táctil y con cuatro familias de mandos simuladas. Los vídeos existentes no se volvieron a grabar. Revisar los que muestran instrucciones o diseños anteriores.
- Para leer la tabla, **revisión** significa que se inspeccionó el juego, sin afirmar que se haya rediseñado por completo. Los números de PR identifican los cambios individuales o compartidos.

## Recorrido de integración

Con los cambios de [#480](https://github.com/bregmar/Kotodama/pull/480) a [#522](https://github.com/bregmar/Kotodama/pull/522) se probó un turno de Neko en Sensō-ji con cuatro participantes automáticos. En horizontal se jugó Cometa y en vertical, con movimiento reducido, Kusudama. Se siguieron dado, avance, ruleta, introducción, partida, gesto, pago, regreso y salida. Se comprobó que las monedas añadidas coincidieran con los premios. Un encuadre heredado durante la carga se corrigió en [#526](https://github.com/bregmar/Kotodama/pull/526) y se repitió el recorrido vertical. En el recorrido se registraron los eventos de audio. La escucha en dispositivo queda pendiente.

### Comprobación con las 53 ramas del [#480](https://github.com/bregmar/Kotodama/pull/480) al [#532](https://github.com/bregmar/Kotodama/pull/532)

Se repitió el recorrido completo con el código combinado tras las correcciones. Se comprobó la secuencia de turnos, los eventos de victoria y premio y las monedas de cada participante. Las cuatro fichas volvieron al tablero. Tras la salida no quedaron controles de minijuego ni interpolaciones pendientes. No se registraron errores de consola en estas pruebas.

| Vista simulada | Juego | Saldos antes del premio | Saldos después |
|---|---|---|---|
| 1180 × 820 | Cometa en el Viento | 10, 10, 10, 10 | 10, 19, 11, 13 |
| 390 × 844 con movimiento reducido | Kusudama Pasa-Pasa | 10, 10, 10, 10 | 13, 19, 11, 10 |
| 820 × 1180 | Farol de Humo | 0, 14, 14, 12 | 1, 15, 15, 21 |

El orden de los saldos es Neko, Kitsune, Kappa y Geisha. Farol produjo un empate de tres participantes. Los tiempos del arnés incluyen carga simulada y avance manual del reloj. Se revisaron fotogramas por fase y los cambios de estado, sin inferir tiempos perceptivos a partir de esta prueba.

## Juegos de grupo · 38

| Juego | Archivo | Duración simulada | Revisión y seguimiento |
|---|---|---:|---|
| Infla el Daruma (`g:daruma`) | `fiesta-minis.js` | 31,2 s | Cuatro jugadores visibles alrededor de los muñecos al inflar. Se compara el total de pulsaciones y se revelan los tamaños al final. Probar cansancio infantil en la última ronda. |
| El Árbol de los Darumas (`g:arbol`) | `fiesta-minis.js` | 42,6 s | Cuatro cámaras independientes. Se observa la pausa por rama equivocada y se conserva la mejor altura. El tiempo resuelve alturas iguales. |
| Ceremonia del Matcha (`g:matcha`) | `fiesta-minis-matcha.js` | 55,3 s | Cuatro mesas visibles. La primera fase muestra temperatura y cronómetro. Confirmar con niños el cambio de mantener a alternar durante el batido. |
| Los Ojos del Gran Buda (`g:buda`) | `fiesta-minis.js` | 53,6 s | En el plano inicial quedaban pies bajo los mandos. Se ajustaron meta, cámara y freno. Se vigila durante todo el rojo. Dos toques bastan desde máxima velocidad. [#521](https://github.com/bregmar/Kotodama/pull/521) |
| Pesca de Koi (`g:pesca`) | `fiesta-minis2.js` | 39,6 s | El flotador ya conserva el amago varios cuadros. La orilla y el puente entran en plano. Una misma marca en milisegundos da una carpa a cada participante. [#518](https://github.com/bregmar/Kotodama/pull/518) |
| Tambores Taiko (`g:taiko`) | `fiesta-minis2.js` | 30,4 s | El tanteo queda debajo del músico. El aro y el tambor se leen por separado. La racha se limpia al perder una nota. [#518](https://github.com/bregmar/Kotodama/pull/518) |
| Carrera de Caballitos (`g:caballitos`) | `fiesta-minis2.js` | 27,7 s | Se ve el siguiente obstáculo en perspectiva y el salto en la valla. Mantener una prueba con mando para la alternancia y la recepción al galope. |
| Lluvia de Linternas (`g:linternas`) | `fiesta-minis2.js` | 41,2 s | Las sombras marcan dónde caerán los objetos. La CPU sopesa distancia, altura y valor según su tiempo de decisión y deja de correr hacia objetivos retirados. [#518](https://github.com/bregmar/Kotodama/pull/518) |
| Farolitos Gemelos (`g:memoria`) | `fiesta-minis2.js` | 25,2 s | La secuencia de colores y posiciones queda sobre el escenario. La CPU respeta dificultad y turno, sin toques pendientes tras equivocarse. [#518](https://github.com/bregmar/Kotodama/pull/518) |
| ¡Hakkeyoi! Gran Sumo (`g:sumo`) | `fiesta-minis-sumo.js` | 87,6 s | Tres rondas de empujar, esquivar y recuperar el centro. Se observan la salida y el tanteo. Confirmar con jugadores nuevos si identifican cuándo soltar el empujón. [#501](https://github.com/bregmar/Kotodama/pull/501) |
| Nube Veloz (`g:nubes`) | `fiesta-minis-nubes.js` | 34,4 s | El objetivo dorado y las nubes oscuras entran en el mismo plano. En una tanda hubo igualdad intermedia. Revisar contraste del rayo con el cielo claro en iPad. |
| ¡Gooong! (`g:kane`) | `fiesta-minis4.js` | 32,9 s | En la vista partida el reloj tapaba el primer marcador. Se reserva espacio en cada cuadrante para la campana, el aro y los seis golpes. [#519](https://github.com/bregmar/Kotodama/pull/519) |
| Agua Pura (`g:temizu`) | `fiesta-minis4.js` | 14,6 s | Cada jugador tenía un ritmo diferente. Ahora hay tres fases comunes, una señal verde y un intento por paso. La cuenta atrás bloquea entradas. [#510](https://github.com/bregmar/Kotodama/pull/510) |
| Humo de la Suerte (`g:incienso`) | `fiesta-minis4.js` | 41,3 s | El humo tapaba las fichas sobre piedra clara. El sello sigue el radio real, el humo se disipa y el orden usa las mismas décimas que el tanteo. [#523](https://github.com/bregmar/Kotodama/pull/523) |
| Farol de Humo (`g:farolhumo`) | `fiesta-minis5.js` | 24,4 s | La guía indica hasta dónde seguirá subiendo el humo al soltar. Se detectó que el llenado del último turno decidía empates, incluso en desborde. Se conserva el empate por puntos y se amplía el margen inicial. [#532](https://github.com/bregmar/Kotodama/pull/532) |
| Agua, Mano, ¡Boca! (`g:cucharon`) | `fiesta-minis5.js` | 42,9 s | Los cuatro letreros muestran el paso del ritual. A igualdad de ciclos se distingue el avance parcial. Probar lectura de los pasos en el formato de teléfono más estrecho. |
| Columpio del Gong (`g:campana`) | `fiesta-minis-gong.js` | 43,7 s | La campana y el péndulo quedan en vista común. Se corrigió el solapamiento del primer contador con el reloj al apuntar al tronco. [#519](https://github.com/bregmar/Kotodama/pull/519) |
| Ojito de Daruma (`g:ojos`) | `fiesta-minis-ojos.js` | 28,6 s | El objetivo ocupa cada cuadrante. La guía de pincel distingue dedo y mando para que solo aparezcan los pasos aplicables. [#520](https://github.com/bregmar/Kotodama/pull/520) |
| ¡Gran Suerte! (`g:omikuji`) | `fiesta-minis5.js` | 45,2 s | La señal de gran suerte y los aciertos permanecen en pantalla. La simulación incluye dos puntuaciones iguales. Verificar que se distingan los kanji a distancia. |
| Nube Saltarina (`g:toriicielo`) | `fiesta-minis-nube.js` | 36,8 s | Los arcos se ven antes de que llegue la nube. El sistema de desempate considera paso centrado, racha y arcos dorados. Comprobar contraste junto a las nubes blancas. |
| Abanico Veloz (`g:sensu`) | `fiesta-minis6.js` | 39,4 s | Flecha y progreso de plegado se leen encima de cada mesa. El estado parcial distingue dos marcadores de abanicos completos iguales. |
| Kendama Hop (`g:kendama`) | `fiesta-minis-kendama.js` | 36,6 s | Se distinguen la parábola, las copas y la serie. Hubo dos resultados idénticos. Pendiente medir lo fácil que es anticipar la trayectoria en pantalla pequeña. |
| Cuenta Hanabi (`g:hanabi`) | `fiesta-minis-hanabi.js` | 55,1 s | La guía hablaba de colores mientras el juego pedía seguir una figura. Ahora explica el símbolo, las aspas y la confirmación del recuento. [#520](https://github.com/bregmar/Kotodama/pull/520) |
| ¡Frena el Shinkansen! (`g:shinkansen`) | `fiesta-minis-shinkansen.js` | 50,8 s | Se conservan los tres intentos, la distancia sobre las vías y la señal de frenada. Confirmar en niños que la ventana del último tren doble sea suficiente. |
| Muñeco Gigante (`g:yukidaruma`) | `fiesta-minis6.js` | 39,1 s | Vista alta de montones y hogueras. El tamaño decide la clasificación. Revisar la lectura de las bolas blancas sobre nieve con brillo alto. |
| Cometa en el Viento (`g:tako`) | `fiesta-minis7.js` | 38,8 s | El viento y la altura contribuyen al tanteo. Se separaron las unidades y se ajustaron impulso, cámara inicial y cierre. [#522](https://github.com/bregmar/Kotodama/pull/522) y [#526](https://github.com/bregmar/Kotodama/pull/526) |
| Aguanta en el Onsen (`g:onsen`) | `fiesta-minis7.js` | 41,5 s | El vapor avisa tres veces antes del límite. La salida salta hacia la orilla y la vista de carga ya apunta a la fuente. [#522](https://github.com/bregmar/Kotodama/pull/522) y [#526](https://github.com/bregmar/Kotodama/pull/526) |
| Pachinko Neko (`g:pachinko`) | `fiesta-minis7.js` | 32,8 s | Las cinco canicas tienen resultado visible por carril. Se corrigieron la primera caída, el recuento final de las que ya están en el aire y la cámara inicial. [#522](https://github.com/bregmar/Kotodama/pull/522) y [#526](https://github.com/bregmar/Kotodama/pull/526) |
| Kusudama Pasa-Pasa (`g:kusudama`) | `fiesta-minis7.js` | 46,3 s | La mecha anticipa el desenlace. Solo prepara el pase el receptor anunciado. Se revisó el cierre y la cámara de carga en el turno completo. [#522](https://github.com/bregmar/Kotodama/pull/522) y [#526](https://github.com/bregmar/Kotodama/pull/526) |
| Salta los Barriles (`g:taru`) | `fiesta-minis-taru.js` | 42,9 s | Cuatro pistas en pendiente. La altura de paso y el centro se reflejan en la clasificación junto con la racha. Mantener prueba de la ventana de salto en táctil. |
| Nagashi Sōmen (`g:somen`) | `fiesta-minis-somen.js` | 41,9 s | Los cuatro canales llevan aro y racha. Se distingue el fideo especial. Los aciertos perfectos intervienen al empatar. |
| Yukigassen: Guerra de Nieve (`g:yukigassen`) | `fiesta-minis-somen.js` | 42,4 s | Vista alta con cuatro frentes y obstáculos. Si hay una única victoria se permite un plano más cerrado. Probar seguimiento de la mira durante una esquiva con mando. |
| Bola Loca (`g:bola`) | `fiesta-minis-bola.js` | 21,6 s | El borde de la plataforma muestra la salida del rival y la última bola determina el orden. Revisar profundidad del borde posterior a pleno brillo. |
| Rastrillo Zen (`g:zen`) | `fiesta-minis-grupo.js` | 38,2 s | Se ven la superficie pintada y los obstáculos desde arriba. El cierre identifica al ganador o a los empatados por la zona cubierta. |
| ¿Dónde está Tanuki? (`g:kasa`) | `fiesta-minis-grupo.js` | 42,6 s | Los tres sombreros están centrados, los tanteos en las esquinas. En igualdad se comunica el tiempo de elección en segundos. |
| ¡A Separar la Basura! (`g:gomi`) | `fiesta-minis-grupo2.js` | 43,0 s | La fila de cubos y la racha permanecen visibles. Se observó igualdad en primer lugar. El cierre usa todos los primeros puestos. |
| ¡Al Cojín! (`g:zabuton`) | `fiesta-minis-grupo2.js` | 45,8 s | La cámara incluye los cojines y los cuatro jugadores al inicio. Probar con el sonido apagado si la parada se entiende a tiempo. |
| Carrera de Carritos (`g:carritos`) | `fiesta.js` | 52,5 s | La toma de carga aún no contenía la pista. En carrera se cortaba el cuarto coche. El encuadre ahora reúne a los cuatro y se distinguen salida, barro y rampas. [#530](https://github.com/bregmar/Kotodama/pull/530) |

## Duelos · 16

| Juego | Archivo | Duración simulada | Revisión y seguimiento |
|---|---|---:|---|
| Duelo de Kendo (`d:kendo`) | `fiesta-minis3.js` | 16,2 s | Los reflejos simultáneos repiten la ronda y tres señales sin respuesta cierran el duelo. |
| Tsunahiki (`d:cuerda`) | `fiesta-minis3.js` | 19,1 s | La marca del centro y el tirón se conservan. Un desempate de precisión sin pulsaciones respeta el empate. |
| Pum-Mochi (`d:mochi`) | `fiesta-minis-mochi.js` | 37,4 s | Se revisaron los avisos de la mano y el marcador en una partida que quedó 9 a 9. Se conserva el resultado igualado. |
| Hanetsuki (`d:hane`) | `fiesta-minis-hane.js` | 57,1 s | Se revisó el intercambio con velocidad creciente hasta 3 a 2. Se conserva el encuadre lateral. |
| Karuta (`d:karuta`) | `fiesta-minis3.js` | 32,0 s | Se mantienen la voz y las cartas japonesas. Tres rondas consecutivas sin respuesta cierran el duelo. |
| Daruma Otoshi (`d:otoshi`) | `fiesta-minis3.js` | 17,8 s | El desempate sin pulsaciones ya no sortea la victoria. Se conserva el indicador de precisión. |
| Avioncitos de Papel (`d:avion`) | `fiesta-minis-vs.js` | 27,4 s | La distancia anunciada y la franja verde corresponden al vuelo de 16 metros. Mejora el encuadre vertical de los lanzadores. Se elimina el medio punto aleatorio. |
| ¡Fuera, Oni! (`d:mame`) | `fiesta-minis-vs.js` | 29,2 s | Ambos jugadores ven la misma secuencia de ventanas y un empate de puntos deja de decidirse al azar. |
| El Tronco del Estanque (`d:tronco`) | `fiesta-minis-vs.js` | 25,4 s | Se revisaron viento, equilibrio y final por caída. Se conserva el aviso previo de ráfaga. |
| Kaiten Sushi (`d:sushi`) | `fiesta-minis-vs.js` | 77,5 s | El pedido prioriza la pieza activa en pantallas estrechas. Ambas cintas comparten la secuencia de azar y un empate total tras la prueba del aro se respeta. |
| Trompos de Festival (`d:koma`) | `fiesta-minis-vs.js` | 32,6 s | La barra señala el centro de la zona de fuerza. Ya no puede fijarse el giro antes de que empiece a moverse. El final no se sortea. |
| ¡Arriba la Roja! (`d:hata`) | `fiesta-minis-hata.js` | 89,8 s | A igualdad de puntos y faltas se conserva el empate. Se revisaron los amagos y la señal de bandera. |
| Molinetes al Viento (`d:kaze`) | `fiesta-minis-vs2.js` | 26,2 s | Se revisaron molinetes y secuencia de gestos. La prueba final de reacción termina si nadie pulsa. |
| Diez Segundos Zen (`d:zen`) | `fiesta-minis-vs2.js` | 56,6 s | Se revisó la desaparición del contador. El último desempate de reacción tiene límite de espera. |
| Onigokko: ¡Las Traes! (`d:oni`) | `fiesta-minis-vs2.js` | 46,7 s | Se observaron el cambio de rol y la captura. Si nadie reacciona al último desempate ambos conservan sus monedas. |
| ¡El Gato Distinto! (`d:maneki`) | `fiesta-minis-vs2.js` | 60,1 s | Se revisaron el dibujo distinto y el marcador de cinco aciertos. El desempate final deja de bloquearse sin entrada. |

## Equipos · 6

| Juego | Archivo | Duración simulada | Revisión y seguimiento |
|---|---|---:|---|
| ¡Wasshoi! Carrera de Mikoshi (`e:mikoshi`) | `fiesta-eq-mikoshi.js` | 72,2 s | Se distingue quién debe pulsar. El relevo de la CPU usa un tiempo de reacción por turno y las llegadas en el mismo cuadro se comparan en milisegundos. |
| Kemari en Pareja (`e:kemari`) | `fiesta-eq-kemari.js` | 47,3 s | El marcador destaca al ganador y conserva la mejor racha cuando decide la partida. Mantener el reloj del PR [#481](https://github.com/bregmar/Kotodama/pull/481). |
| Arrozal en Equipo (`e:taue`) | `fiesta-eq-taue.js` | 47,3 s | La CPU puede buscar la primera parcela. En igualdad los cuatro saludan y el marcador indica empate. |
| Ninjas en el Castillo (`e:ninja`) | `fiesta-eq-ninja.js` | 16,4 s | Pergaminos y descubrimientos quedan identificados. Se destaca el objetivo ganador incluso si los dos contadores muestran 3. |
| El Gigante del Kanabō (`e:kanabo`) | `fiesta-eq-kanabo.js` | 26,8 s | Se señalan supervivientes y golpes, con cierre distinto según queden jugadores en pie o todos caigan. |
| Protege al Daruma (`e:mamoru`) | `fiesta-eq-daruma.js` | 25,6 s | El cierre distingue cumplir el objetivo de golpes de salvar al Daruma, aunque el número de bloqueos sea menor. |

## Individuales · 14

| Juego | Archivo | Duración simulada | Revisión y seguimiento |
|---|---|---:|---|
| Shateki del Festival (`s:shateki`) | `fiesta-minis3.js` | 34,7 s | La mira indica cuándo disparar y cuándo recargar. Se amplía el encuadre para no dejar al tirador fuera y se resuelve el último corcho antes de celebrar. |
| Kingyo-sukui (`s:kingyo`) | `fiesta-minis3.js` | 11,0 s | El reloj de 40 s y la señal de captura acompañan los seis intentos. La CPU espera al pez con un margen de error. |
| Takoyaki al Punto (`s:takoyaki`) | `fiesta-minis3.js` | 27,5 s | La señal distingue crudo, punto de giro y quemado según la temperatura real. La cámara incluye al cocinero. |
| Torre de Kakigōri (`s:kakigori`) | `fiesta-minis3.js` | 19,3 s | Ya se ven los 45 s. El encuadre sigue el alto de la torre y la ayuda para centrar la capa conserva un margen mínimo. |
| Flecha Veloz (`s:yabusame`) | `fiesta-solo-yabusame.js` | 33,2 s | La señal dorada, la ralentización y la puntería coinciden. Una flecha por tabla, texto fijo tras el impacto y encuadre vertical con jinete y blanco. |
| ¡Suzu-Suzu! (`s:suzu`) | `fiesta-minis-premio.js` | 29,7 s | La indicación de sacudir se activa en los extremos válidos y se apaga al usarlos. Se ve cuánto falta para cada premio. |
| Cucharón Travieso (`s:temizu`) | `fiesta-minis-premio.js` | 61,0 s | Los seis pasos de cada ritual se indican al aproximarse el cucharón. La señal se bloquea durante la animación de cada paso. |
| ¡Lluvia de Mochis! (`s:mochimaki`) | `fiesta-minis-premio.js` | 36,0 s | El control espera a la salida. Se distinguen las espinas, el mochi y la moneda y el desplazamiento se suaviza según el tiempo transcurrido. |
| Omikuji Relámpago (`s:omikuji`) | `fiesta-minis-premio.js` | 57,6 s | Evita repetir el mismo cajón en rondas consecutivas. Tras el fallo queda indicado el número correcto. |
| Farolito Río Abajo (`s:toro`) | `fiesta-minis-premio.js` | 29,9 s | La guía de carril respeta la fila de rocas antes de señalar la siguiente puerta. La cámara se adapta a la cadencia de imagen. |
| Grulla Express (`s:grulla`) | `fiesta-minis-premio.js` | 56,6 s | Se distingue observar de repetir y se cuenta cada pliegue en la secuencia, incluido el repaso lento. |
| Tijeras de Bonsái (`s:bonsai`) | `fiesta-minis-premio.js` | 32,2 s | Se indica cuándo hay brotes cortables. La cámara abre el plano en vertical para mostrar el árbol y al personaje. Se añadió control con palanca o cruceta y botón principal. [#517](https://github.com/bregmar/Kotodama/pull/517) |
| Pincel Maestro (`s:shodo`) | `fiesta-minis-premio.js` | 31,0 s | Se muestran el trazo y el avance. Si se cancela el contacto se repite el trazo, y otro dedo ya no mezcla su recorrido. Se añadió control con palanca o cruceta y botón principal. [#517](https://github.com/bregmar/Kotodama/pull/517) |
| Té sin Derramar (`s:bandeja`) | `fiesta-minis-premio.js` | 36,0 s | La indicación de contrapeso distingue viento de inclinación. La reacción final depende del resultado y se mantiene la recuperación. |

## Entrega a Claude

1. Tomar los PR en orden de dependencia. Conservar todas las entradas de `CODEX-LOG.md` al resolver las adiciones concurrentes. No sustituir el archivo completo por el de una sola rama.
2. Comprobar al integrar los marcadores, la coincidencia de premios con los saldos, los empates y los botones de cada mando. En especial, probar las señales de espera durante la cuenta atrás y los cambios entre palanca y botón.
3. Medir una partida larga en iPad físico con cuatro jugadores, cambios de orientación y sonido Bluetooth. Evaluar el tiempo de cuadro, las pausas de carga, la memoria, la claridad de las consignas y la sincronización entre voz y cara. Jugar también con participantes nuevos.

### Dependencias para integrar por bloques

Las flechas indican precedencia. Cuando se ramifica un bloque hay que conservar las dos ramas de cambios. Los PR de documentación pueden incorporarse al final.

| Bloque | Orden |
|---|---|
| Personajes | [#493](https://github.com/bregmar/Kotodama/pull/493) → [#503](https://github.com/bregmar/Kotodama/pull/503) → [#513](https://github.com/bregmar/Kotodama/pull/513) → [#514](https://github.com/bregmar/Kotodama/pull/514). Después [#524](https://github.com/bregmar/Kotodama/pull/524) y [#527](https://github.com/bregmar/Kotodama/pull/527). |
| Tableros | [#484](https://github.com/bregmar/Kotodama/pull/484) → [#491](https://github.com/bregmar/Kotodama/pull/491) → [#509](https://github.com/bregmar/Kotodama/pull/509) → [#512](https://github.com/bregmar/Kotodama/pull/512) → [#528](https://github.com/bregmar/Kotodama/pull/528) → [#531](https://github.com/bregmar/Kotodama/pull/531). Añadir [#529](https://github.com/bregmar/Kotodama/pull/529) con [#512](https://github.com/bregmar/Kotodama/pull/512) y [#527](https://github.com/bregmar/Kotodama/pull/527) para el saludo recíproco. |
| Paisajes sonoros y voces | [#483](https://github.com/bregmar/Kotodama/pull/483) → [#502](https://github.com/bregmar/Kotodama/pull/502) → [#505](https://github.com/bregmar/Kotodama/pull/505) → [#525](https://github.com/bregmar/Kotodama/pull/525). En paralelo, [#494](https://github.com/bregmar/Kotodama/pull/494) → [#508](https://github.com/bregmar/Kotodama/pull/508). |
| Dado, resultados y regreso | [#504](https://github.com/bregmar/Kotodama/pull/504) → [#511](https://github.com/bregmar/Kotodama/pull/511). Conservar [#505](https://github.com/bregmar/Kotodama/pull/505) para el aplauso. |
| Cámara, reloj y rituales | [#481](https://github.com/bregmar/Kotodama/pull/481) → [#496](https://github.com/bregmar/Kotodama/pull/496). Después [#519](https://github.com/bregmar/Kotodama/pull/519) y [#521](https://github.com/bregmar/Kotodama/pull/521). En paralelo, [#481](https://github.com/bregmar/Kotodama/pull/481) → [#510](https://github.com/bregmar/Kotodama/pull/510) → [#523](https://github.com/bregmar/Kotodama/pull/523). |
| Individuales | [#506](https://github.com/bregmar/Kotodama/pull/506) → [#515](https://github.com/bregmar/Kotodama/pull/515) → [#517](https://github.com/bregmar/Kotodama/pull/517). |
| Duelos y equipos | [#492](https://github.com/bregmar/Kotodama/pull/492) → [#516](https://github.com/bregmar/Kotodama/pull/516). Añadir [#507](https://github.com/bregmar/Kotodama/pull/507) para los seis juegos por equipos. |
| Grupos | [#518](https://github.com/bregmar/Kotodama/pull/518), [#522](https://github.com/bregmar/Kotodama/pull/522) → [#526](https://github.com/bregmar/Kotodama/pull/526), [#495](https://github.com/bregmar/Kotodama/pull/495) → [#530](https://github.com/bregmar/Kotodama/pull/530) y [#532](https://github.com/bregmar/Kotodama/pull/532). |
| Guías | [#501](https://github.com/bregmar/Kotodama/pull/501) → [#520](https://github.com/bregmar/Kotodama/pull/520). Mantener los ajustes de las reglas explicadas, incluido [#517](https://github.com/bregmar/Kotodama/pull/517). |

Los PR del [#502](https://github.com/bregmar/Kotodama/pull/502) al [#532](https://github.com/bregmar/Kotodama/pull/532) pertenecen a esta tanda. Las referencias anteriores corresponden a mejoras pendientes de la misma base. La prueba de integración combinó los archivos modificados de los 53 PR de Codex desde el [#480](https://github.com/bregmar/Kotodama/pull/480) hasta el [#532](https://github.com/bregmar/Kotodama/pull/532), con los commits que figuraban en GitHub al hacer esta revisión. Se conservaron los cambios concurrentes mediante comparación con cada base. No se publicó esta copia de prueba. El registro acumulativo se debe combinar por entradas.
