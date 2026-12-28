# Festival de Fiesta

Esta revisión cubre ocho duelos y cinco juegos de grupo. Conserva los identificadores, las tablas de premios y el formato de los resultados. Las nuevas ilustraciones se dibujan en código y las señales usan el sintetizador del juego.

## Duelos

| Juego | Cambio | Qué comprobar jugando |
|---|---|---|
| Avioncitos de Papel | En `fiesta-minis-vs.js` las tres dianas pasan de cerca a lejos. La barra muestra los anillos de puntuación, ralentiza la carga al pasar por el blanco y señala el regreso si se rebasa. | Mantener, dejar pasar el centro y soltar al volver. La banda de máxima puntuación corresponde a 30 cm a cada lado. |
| Hanetsuki | En `fiesta-minis-hane.js` una flor de seis pétalos anticipa la recepción. El cuarto intercambio baja y el octavo sube en globo. La mano y la pala mantienen el punto de contacto. | Llegar a ocho devoluciones y comparar las alturas. El aro dorado indica cuándo tocar. |
| ¡Arriba la Roja! | En `fiesta-minis-hata.js` la bandera completa abre la señal y el reloj. Dos aciertos separados por un máximo de 34 ms cuentan como simultáneos. Se indica el tiempo de reacción. | Probar un amago y pulsar ambos colores correctos a la vez en la señal siguiente. Comprobar que se retira la pose especial al terminar. |
| Molinetes al Viento | En `fiesta-minis-vs2.js` los dos participantes comparten cinco figuras progresivas. Hay giros, inversiones y repeticiones. El gesto repetido tiene una indicación propia y el bloqueo se acorta al avanzar en una figura. | Completar la tercera figura soltando la dirección entre gestos. Probar mando y deslizamiento corto. |
| Trompos de Festival | En `fiesta-minis-vs.js` la salida comienza en la misma fase. El roce y el choque fuerte consumen distinto giro. El aviso, la estrategia de la CPU y el rescate manual comparten la proyección del borde. | Contravirar en ámbar, volver al centro y recuperar el rescate. |
| ¡Fuera, Oni! | En `fiesta-minis-vs.js` tres sellos muestran la racha. Disparar al vacío la interrumpe antes de ganar el amuleto. La máscara blanca consume el amuleto y reduce la pérdida a un punto. | Comparar dos y tres aciertos antes de golpear a Otafuku. Observar el aviso al cambiar de cara. |
| ¡El Gato Distinto! | En `fiesta-minis-vs2.js` se revela qué rasgo mirar en los últimos cinco segundos. Al final se destacan un modelo y el distinto. Se equilibra la distancia desde el cursor inicial y se ordenan las respuestas de la CPU por tiempo. | Buscar con la cruceta en las dos mitades, esperar la pista y comparar el rasgo al descubrir las casillas. |
| Pum-Mochi | En `fiesta-minis-mochi.js` el aviso sigue la retirada visible de la mano. Si se toca antes de tiempo el mazo frena en el aire. Los amagos dejan margen antes de la ventana válida. | Pulsar al ver la señal de mano y esperar al siguiente aro. Confirmar que el mazo no golpea al ayudante. |

## Juegos de grupo

| Juego | Cambio | Qué comprobar jugando |
|---|---|---|
| Bola Loca | En `fiesta-minis-bola.js` un aro anticipa la pérdida de hielo. El frenado toma en cuenta ese límite. La CPU anuncia su carga, fija dirección y descarta premios inseguros. Nuevas nubes dibujadas y montañas en tres planos bajo el Buda. | Observar a los 13, 23 y 33 segundos. Contravirar hacia el centro y esquivar una carga. |
| Columpio del Gong | En `fiesta-minis-gong.js` todos parten del mismo ángulo. Se anticipa el próximo farol con luz y sonido. La CPU distingue acierto, doble y fallo. Si el último golpe quedó preparado antes de los 30 segundos, se espera su contacto manteniendo congelados los demás resultados. | Completar cuatro faroles justo al terminar. Verificar campanada y desempate por carga. |
| Ceremonia del Matcha | En `fiesta-minis-matcha.js` el medidor señala el caudal ideal. Cada pasada admite una sola cucharada y la CPU espera antes de verter. Cada pareja de movimientos abre un pétalo en la espuma. Se separan la esterilla, la terraza y el termómetro del maestro. | Revisar las cuatro fases y la flor tras doce movimientos. Girar la pantalla durante el vertido. |
| Shinkansen | En `fiesta-minis-shinkansen.js` se conserva un toque hasta 75 ms antes del verde y se aplica en su borde. La marca del piloto queda sobre la escala. La diana se recoge al llegar y cada tarjeta comunica la distancia. Se interpola el cruce del rival entre cuadros. | Probar la entrada temprana, la lluvia y la ronda doble. Comparar dónde se fijó cada marca con los puntos recibidos. |
| Gran Sumo | En `fiesta-minis-sumo.js` se proyecta la dirección de carga sobre el suelo. La esquiva con la palanca suelta valora espacio libre y distancia al borde. En los cinco segundos finales, una diana muestra quién conserva el centro y la CPU intenta disputarlo. | Esquivar con y sin dirección junto al borde y comprobar el desempate por distancia al agotarse el tiempo. |

## Verificación reproducible

Desde la raíz del proyecto, ejecutar en Node los once programas siguientes.

```sh
for prueba in festival451 duelos duelos-limites duelos-planos familias ritmo-duelos grupo-justo shinkansen matcha sumo retos
do
  node "tools/fiesta-$prueba.js" || exit 1
done
```

La prueba nueva ejecuta las reglas de los trece juegos directamente desde los archivos activos. Las pruebas existentes incluyen 45 partidas de duelos, 180 encuadres de duelo, 72 encuadres de grupo, 5616 frenadas, ocho torneos de sumo y las cuatro interrupciones de Matcha. Se comprobó también la sintaxis de los diez archivos del juego.

En Chromium se completaron 39 partidas automatizadas de los trece juegos a tres dificultades en un visor de 390 × 844. Se revisaron los indicadores de fin de partida, errores de consola, avisos y elementos de interfaz residuales. Las capturas muestran instantes de juego. La simulación en Chromium usa un reloj acelerado y el sonido desactivado. Quedan pendientes la sensación de respuesta en una mesa con varios jugadores, la mezcla de sonido, el funcionamiento con mandos físicos y el rendimiento prolongado en Safari de iPad.

## Galería de juego

Capturas directas de Chromium. Cada pareja compara el mismo tamaño de pantalla y momento de referencia en la partida. El reloj avanza por pasos y se dibuja el fotograma de muestra con WebGL. En las reglas de precisión y velocidad el cambio puede apreciarse solo en movimiento.

|Juego|Antes|Después|
|---|---|---|
|Avioncitos de Papel|[Ver](d-avion-antes-1180.jpg)|[Ver](d-avion-despues-1180.jpg)|
|Hane-Hane|[Ver](d-hane-antes-390.jpg)|[Ver](d-hane-despues-390.jpg)|
|¡Arriba la Roja!|[Ver](d-hata-antes-820.jpg)|[Ver](d-hata-despues-820.jpg)|
|Molinetes al Viento|[Ver](d-kaze-antes-1180.jpg)|[Ver](d-kaze-despues-1180.jpg)|
|Trompos de Festival|[Ver](d-koma-antes-390.jpg)|[Ver](d-koma-despues-390.jpg)|
|¡Fuera, Oni!|[Ver](d-mame-antes-820.jpg)|[Ver](d-mame-despues-820.jpg)|
|¡El Gato Distinto!|[Ver](d-maneki-antes-1180.jpg)|[Ver](d-maneki-despues-1180.jpg)|
|Pum-Mochi|[Ver](d-mochi-antes-390.jpg)|[Ver](d-mochi-despues-390.jpg)|
|Columpio del Gong|[Ver](g-campana-antes-820.jpg)|[Ver](g-campana-despues-820.jpg)|
|Bola Loca|[Ver](g-bola-antes-1180.jpg)|[Ver](g-bola-despues-1180.jpg)|
|¡Frena el Shinkansen!|[Ver](g-shinkansen-antes-390.jpg)|[Ver](g-shinkansen-despues-390.jpg)|
|Ceremonia del Matcha|[Ver](g-matcha-antes-820.jpg)|[Ver](g-matcha-despues-820.jpg)|
|¡Hakkeyoi! Gran Sumo|[Ver](g-sumo-antes-1180.jpg)|[Ver](g-sumo-despues-1180.jpg)|
