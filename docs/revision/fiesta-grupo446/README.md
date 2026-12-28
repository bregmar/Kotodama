# Fiesta · 22 pruebas de grupo

## Qué probar durante una partida

| Minijuego | Cambio y señal visible | Archivo |
| --- | --- | --- |
| ¡Al Cojín! | Al parar la música, la dirección del asiento libre aparece tras 170 ms. El último cojín se sitúa en el centro, a la misma distancia de ambos finalistas. | `fiesta-minis-grupo2.js` |
| ¡Gran Suerte! | Un gato pide pulsar y la nube pide esperar. Cada señal dura al menos un segundo. El cierre impide puntuar o penalizar durante la despedida. La CPU decide con el reloj de juego. | `fiesta-minis5.js` |
| ¡Infla-ruma! | El aro de latón avanza con cada diez bombeos, hasta cien. Se oculta al levantar la tela y todos los toques siguen puntuando. | `fiesta-minis.js` |
| ¡Pica, Koi! | Entre el último amago y la picada hay margen para distinguirlos. La salpicadura marca la captura. Las reacciones de la CPU y la ventana de pesca usan el reloj de juego. | `fiesta-minis2.js` |
| ¿Dónde está Tanuki? | El sombrero de atrás se eleva durante el cruce. Los cruces largos duran más y hay una pausa de 145 ms cada tres intercambios. | `fiesta-minis-grupo.js` |
| Abanico Veloz | El primer abanico alterna manos. Después cada pareja de pliegues puede empezar por cualquiera de los dos lados. La segunda flecha es más grande y desaparece en el último pliegue. Se filtra el rebote de una misma tecla durante 75 ms. | `fiesta-minis6.js` |
| Agua Pura | «Prepara» da tiempo a levantar el dedo. El caudal baja un 22 % dentro de la última zona verde, también para la CPU. | `fiesta-minis4.js` |
| Agua, Mano, ¡Boca! | Una flecha guía a la tablilla activa. Fallar por poco detiene el cucharón 320 ms y un fallo mayor 680 ms. | `fiesta-minis5.js` |
| Aguanta en el Onsen | Tres intervalos de aviso según la ronda, de 720, 630 y 560 ms. El botón acompaña el vapor y señala cuándo salir. | `fiesta-minis7.js` |
| Columpio del Gong | Un roce de hasta 50 ms conserva los faroles y orienta el siguiente intento. En los ciclos rápidos sigue habiendo al menos 98 ms a cada lado del centro. El botón distingue el doble. | `fiesta-minis-gong.js` |
| Cometa en el Viento | Tirar del lado contrario corrige de inmediato la deriva. La pista toma en cuenta hacia dónde se mueve el viento en los próximos 220 ms. | `fiesta-minis7.js` |
| Don-Don Taiko | Cuatro frases de dificultad creciente con redobles señalados y un pulso que coincide con la primera nota. | `fiesta-minis2.js` |
| Farol de Humo | El llenado se ralentiza cerca del punto de suelta. Se mantiene la inercia y se explica si sobró humo. La CPU y el límite usan tiempo de juego. | `fiesta-minis5.js` |
| Farolitos Gemelos | El contador acompaña cada destello. La serie se agrupa de tres en tres y separa dos destellos del mismo farol. El tiempo de respuesta crece con cada grupo. | `fiesta-minis2.js` |
| Kusudama Pasa-Pasa | Un pase preparado antes de que se agote la mecha se completa una vez. El botón confirma quién recibe y si ya lo preparó. | `fiesta-minis7.js` |
| Lluvia de Luces | La lluvia frena y la velocidad se recupera de forma gradual. El contador muestra cuánto falta. Una dorada elimina el freno de inmediato. | `fiesta-minis2.js` |
| Muñeco Gigante | Rodar en diagonal tiene el mismo límite que ir recto. Soltar o invertir el mando permite frenar cerca del fuego. Recoger un montón muestra el aumento de siete puntos. | `fiesta-minis6.js` |
| Pachinko Neko | Una flecha bajo la pata del gato acompaña la salida. El carril se ilumina y el gato se frena al pasar por el centro. Los clavos siguen desviando la canica. En vertical la balda se retrasa para dejar visible al gato inferior. | `fiesta-minis7.js` |
| Rastrillo Zen | Los rombos señalan las parcelas libres y desaparecen al barrer. La inversión del sentido del rastrillo es más ágil. | `fiesta-minis-grupo.js` |
| Trepa-Daruma | Se admite una dirección en los últimos 70 ms de la caída. Los tres saltos limpios tienen contador hasta conseguir el seguro. | `fiesta-minis.js` |
| Turbo Carritos | La altura de salto y la velocidad al salir de la rampa dependen de la velocidad de entrada. «¡Más gas!» avisa antes de un salto corto. | `fiesta.js` |
| Un, Dos, ¡Buda! | Frenar en los 135 ms anteriores a la campana también detiene por completo. El círculo se contrae y el aviso confirma que estás a salvo. | `fiesta-minis.js` |

Se actualizaron seis instrucciones en `fiesta-como.js`. Se conservan el recuento de premios y los desempates. Arte en código sin nuevos recursos externos.

## Capturas

| Juego y pantalla | Antes | Después |
| --- | --- | --- |
| Pachinko Neko · 1180 × 820 | [Antes](pachinko-antes-1180.jpg) | [Después](pachinko-despues-1180.jpg) |
| Pachinko Neko · 820 × 1180 | [Antes](pachinko-antes-820.jpg) | [Después](pachinko-despues-820.jpg) |
| Pachinko Neko · 390 × 844 | [Antes](pachinko-antes-390.jpg) | [Después](pachinko-despues-390.jpg) |
| Rastrillo Zen · 1180 × 820 | [Antes](zen-antes-1180.jpg) | [Después](zen-despues-1180.jpg) |
| ¡Gran Suerte! · 1180 × 820 | [Antes](omikuji-antes-1180.jpg) | [Después](omikuji-despues-1180.jpg) |

Chromium con WebGL por software, una plaza humana, tres rivales CPU y mandos simulados. Se dibujó el fotograma elegido sin sombras en tiempo real ni audio. La base es `f5b1e4a8c`. Las posiciones de las canicas y las rutas de los rivales pueden variar entre capturas.

## Validación

- En Chromium a 390 × 844 los 22 juegos devolvieron una clasificación de cuatro puestos con cuatro CPU en dificultad normal. En la simulación no hubo errores de consola, controles de juego residuales ni rótulos fuera del encuadre en los muestreos. Se aceleró el reloj en pasos de 50 ms, con personajes de prueba sin malla y sin renderizado ni audio.
- `node tools/fiesta-grupo446.js` comprueba la progresión de las rampas, la reserva de un salto a la izquierda, las notas de Taiko, los pliegues de ambas manos, el frenado y las diagonales a 30 y 60 Hz, la inversión de la cometa y el pase al acabar la mecha.
- Se ejecutaron también las pruebas de encuadre, foto de meta, circuito, grupo justo, estanque, margen, medidor e instante, además de las comprobaciones de sintaxis y `git diff --check`.
- Falta comprobar en familia los tres ritmos de Onsen y las ventanas de precisión del gong. Las pruebas de CPU permiten detectar bloqueos y errores de clasificación. No miden la diversión, el equilibrio con jugadores humanos, la memoria ni los FPS en un iPad físico.
