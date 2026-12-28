# Fiesta · Seda, pelaje y reflejos en el estanque

La luz de la celebración de cada tablero rebota en el contorno de los personajes. Al entrar en un minijuego se borra esa contribución y el retrato utiliza su propia iluminación.

- Nekomata y Kitsune tienen pelo corto peinado en remolinos, con una raíz fría y puntas ámbar. La campanilla de Nekomata y el casco del samurái reflejan el horizonte.
- Las mangas de la geisha y el yukata reciben olas bordadas en tres arcos, el motivo japonés seigaiha. La trama permanece en la pose de reposo y sigue la prenda al animarse. Las plumas y escamas conservan su propio relieve.
- La bruma concentra su color en los valles. Las fachadas altas conservan más contraste. El agua pasa de índigo a verde jade y muestra trazos claros filtrados según el tamaño de píxel.
- El estanque principal del Kinkaku-ji refleja la silueta de los pinos de sus tres islotes. Se proyectan franjas de copa sobre las olas y una sombra rodea la roca. El dibujo es una aproximación geométrica calculada en la superficie del agua. Las posiciones y radios corresponden a los islotes de `fiesta-scene2.js`.

La trama usa la misma muestra RGBA de 256 × 256. El efecto del agua conserva la textura de la cúpula de la escena. Estos cambios no crean luces, cámaras, pasadas ni texturas adicionales. Se mantienen las opciones de apagado `kFzPlush`, `kFzAgua` y `kFzLook`.

## Comparativas

Capturas en Chromium con SwiftShader a escala 1. La referencia es la versión 2.41 en el commit 446da5bf5. Los retratos usan una cámara de estudio y la pose de victoria de los modelos del juego. En el tablero se ocultaron los indicadores y se colocó la cámara para comparar los materiales. El reloj y la semilla de cada toma se controlaron para repetir el encuadre.

| Tamaño | Escena | Antes | Después |
| --- | --- | --- | --- |
| 1180 × 820 | Retratos | [Ver antes](reparto-antes-1180.jpg) | [Ver después](reparto-despues-1180.jpg) |
| 820 × 1180 | Retratos | [Ver antes](reparto-antes-820.jpg) | [Ver después](reparto-despues-820.jpg) |
| 390 × 844 | Retratos | [Ver antes](reparto-antes-390.jpg) | [Ver después](reparto-despues-390.jpg) |
| 1180 × 820 | Nekomata en el puente | [Ver antes](puente-antes-1180.jpg) | [Ver después](puente-despues-1180.jpg) |
| 820 × 1180 | Nekomata en el puente | [Ver antes](puente-antes-820.jpg) | [Ver después](puente-despues-820.jpg) |
| 390 × 844 | Nekomata en el puente | [Ver antes](puente-antes-390.jpg) | [Ver después](puente-despues-390.jpg) |
| 1180 × 820 | Estanque del pabellón | [Ver antes](estanque-antes-1180.jpg) | [Ver después](estanque-despues-1180.jpg) |
| 820 × 1180 | Estanque del pabellón | [Ver antes](estanque-antes-820.jpg) | [Ver después](estanque-despues-820.jpg) |
| 390 × 844 | Estanque del pabellón | [Ver antes](estanque-antes-390.jpg) | [Ver después](estanque-despues-390.jpg) |

## Comprobaciones

1. Desde la raíz ejecutar `node tools/fiesta-materiales.js` y `node tools/fiesta-luz.js`. Cubren la repetición de la trama sin costuras, la textura compartida y el cambio de iluminación al pasar del tablero a un retrato y a un minijuego.
2. Para las variantes de escenario ejecutar `node tools/fiesta-estaciones.js`, `node tools/fiesta-planos-luz.js`, `node tools/fiesta-panorama.js`, `node tools/fiesta-planta.js`, `node tools/fiesta-barniz.js` y `node tools/fiesta-claros.js`.
3. Servir el repositorio con `python3 -m http.server` y abrir [el ensayo WebGL](../../../tools/fiesta-acabado.html) en el servidor. En el ensayo aislado con Chromium, las seis familias de materiales, la cúpula y las cinco variantes de agua mantuvieron 12 geometrías, 3 texturas, 12 programas y 12 llamadas de dibujo durante 25 cambios de cámara.

En las tomas de 1180 × 820 del Kinkaku-ji se mantuvieron los recuentos de Three antes y después. Las imágenes del tablero se capturaron en Chromium con el audio desactivado y sin errores de consola en estos planos.

| Escena | Llamadas de dibujo | Geometrías | Texturas |
| --- | --- | --- | --- |
| Nekomata sobre el puente rojo | 763 | 547 | 71 |
| Pabellón al fondo del estanque | 702 | 555 | 75 |

Al cerrar el tablero tras las seis capturas de cada versión, Three indicó cero geometrías y cero texturas. En las vistas verticales los recuentos de geometrías y texturas también coincidieron. Las llamadas de dibujo variaron en el puente a 390 × 844 de 689 a 685.

Falta comprobar en Safari del iPad el movimiento de los reflejos al girar, el detalle de la trama a distancia y el coste por fotograma. El recuento de llamadas no mide la duración de un fotograma ni sustituye una partida completa.
