# El teatro dentro del león de Yasaka

En la ronda del segundo rugido, las sombras recuerdan el último dado de cada jugador. Antes de tirar, elegid si mantener el decorado o girarlo para cambiar qué palanca concede pasos y cuál fichas. El siguiente jugador se encuentra el escenario que dejó el anterior. Dura hasta tres rondas.

## Del tablero a la decisión

Las imágenes de la izquierda muestran el tablero anterior en la versión 3.1, sin el nuevo secreto. Las de la derecha muestran el viaje activado. Son capturas de Chromium con estados de partida preparados y tamaños de pantalla simulados.

| Pantalla | Antes | Durante la elección |
|---|---|---|
| iPad horizontal | ![Tablero](base-1180.jpg) | ![Elección](elige-1180.jpg) |
| iPhone vertical | ![Tablero](base-390.jpg) | ![Elección](elige-390.jpg) |

[Entrada](entra.jpg) · [iPhone horizontal](elige-844.jpg) · [Resolución de la elección](fin.jpg)

## Comprobaciones

Se probaron los 19 perfiles de sombra, 144 combinaciones de premios y 1.140 cuadros. El dado anterior no incluye pasos de bonificación.

Ejecutar `node tools/fiesta-secreto-yasaka.js` y `node tools/fiesta-secretos.js`. La segunda prueba usa las secciones de tirada y guardado del juego con dados y decisiones controlados. Las capturas no miden la tasa de cuadros en iOS.

En un dispositivo físico, revisar con tacto y mando, abrir el mapa y la pausa durante la elección y recuperar el turno. Comprobar que el premio se aplica una sola vez y que no quedan botones o imágenes tras regresar al tablero.
