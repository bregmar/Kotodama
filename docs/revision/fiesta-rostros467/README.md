# Fiesta · La respuesta de quien escucha

En la cabecera reacciona quien acaba de acertar o de fallar. Quien está a su lado mira en esa dirección hasta que le ocurre algo propio. Al compartir casilla hay tiempo para un saludo y una respuesta dentro de la pausa existente. Los sellos y las derrotas tienen prioridad.

## La ceremonia del matcha

En 3.3, con el bocadillo de Neko visible en el teléfono, los retratos de Tengu, Fénix y Kappa medían cero píxeles de ancho. Ahora los cuatro siguen visibles. En vertical estrecho desaparece la frase para dejar espacio a las caras y al tanteo. Por debajo de 366 px, con tres o cuatro participantes sin marcador numérico, se forman dos filas. Los botones laterales conservan sus 44 px. Cuando sólo caben los tanteos en una pantalla inferior a 359 px se siguen priorizando los puntos.

| Formato | Antes | Después |
| --- | --- | --- |
| Tableta | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| Vertical | ![Antes](antes-820.jpg) | ![Después](despues-820.jpg) |
| Teléfono | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |
| Compacto | ![Antes](antes-320.jpg) | ![Después](despues-320.jpg) |
| Apaisado | ![Antes](antes-844.jpg) | ![Después](despues-844.jpg) |

Los encuadres de Matcha aíslan la cabecera. Se dispara la misma señal de triunfo de J1 y pena de J3 con cuatro personajes reales en la prueba. Las franjas negras fuera de la interfaz corresponden al lienzo WebGL al cambiar el tamaño sin volver a dibujar la escena. La comparación es de las caras, no del resultado ni del tiempo de juego.

## Kinkaku-ji

| Formato | Antes | Después |
| --- | --- | --- |
| Tableta | ![Antes](charla-antes-1180.jpg) | ![Después](charla-despues-1180.jpg) |
| Teléfono | ![Antes](charla-antes-390.jpg) | ![Después](charla-despues-390.jpg) |
| Vertical | ![Antes](charla-antes-820.jpg) | ![Después](charla-despues-820.jpg) |

La captura fija una conversación de prueba en los dos marcadores superiores. El aro dorado sigue al hablante. Los acentos se leen en el reloj de salida del audio. Sin sonido queda una animación con llamada y respuesta. En los modelos, 17 personajes combinan sus propios ritmos de mirada, cejas y sonrisa. Hakuryū usa la inclinación del hocico y la inercia de los bigotes.

## Pruebas y coste

- Con el juego servido en local, abrir `tools/fiesta-dialogo467.html` para escuchar las reacciones, combinar interlocutores y ver los 108 fotogramas. El ensayo permite repetir enseguida. En partida se dejan seis segundos entre exclamaciones de jugada.
- `node tools/fiesta-dialogo467.js` verifica a los 18 personajes a 30, 60 y 120 Hz, con movimiento normal y reducido. Son 2.700 conversaciones simuladas más 108 llegadas, con interrupción y liberación del marcador.
- `node tools/fiesta-graderia460.js` comprueba las 253 plazas en 83 modalidades de mesa. En los 35 cartuchos el dibujo de la cara conserva su tratamiento en píxeles.
- Seis cuadros de 128 × 128 obtenidos por personaje a partir de los modelos y la luz del estudio de resultados. Las 18 tiras ocupan menos de 600 kB. La caché de la escena conserva hasta cuatro tiras adicionales, unos 1,5 MiB de píxeles RGBA. Sin segundo contexto WebGL. Si falta una tira se mantienen los gestos anteriores. Con movimiento reducido no se piden tomas nuevas.
- Capturas en Chromium, sin medición física de los altavoces, el retardo Bluetooth ni la memoria de Safari. Queda revisar una partida en iPad y otra en iPhone con esos dispositivos.

[Ensayo en teléfono](ensayo.jpg)
