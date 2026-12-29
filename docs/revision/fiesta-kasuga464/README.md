# El río de las constelaciones en Kasuga

Al encender tres linternas distintas se abre en la siguiente ronda un puente que dura hasta tres rondas. Se puede sumar dos o tres pasos a la tirada o encender el farol inferior para recibir un dado doble. La bolsa llena, las visitas repetidas y la última ronda dan fichas en su lugar. La luna señala el amanecer.

## Del tablero a la decisión

Las imágenes de la izquierda muestran el tablero anterior en la versión 3.1, sin el nuevo secreto. Las de la derecha muestran el viaje activado. Son capturas de Chromium con estados de partida preparados y tamaños de pantalla simulados.

| Pantalla | Antes | Durante la elección |
|---|---|---|
| iPad horizontal | ![Tablero](base-1180.jpg) | ![Elección](elige-1180.jpg) |
| iPhone vertical | ![Tablero](base-390.jpg) | ![Elección](elige-390.jpg) |

[Entrada](entra.jpg) · [iPhone horizontal](elige-844.jpg) · [Resolución de la elección](fin.jpg)

## Comprobaciones

Se comprobaron 18 tiradas, 24 turnos con recuperación, 84 cuadros, bolsa llena y liberación de la capa estática con y sin ahorro.

Ejecutar `node tools/fiesta-secreto-kasuga.js` y `node tools/fiesta-secretos.js`. La segunda prueba usa las secciones de tirada y guardado del juego con dados y decisiones controlados. Las capturas no miden la tasa de cuadros en iOS.

En un dispositivo físico, revisar con tacto y mando, abrir el mapa y la pausa durante la elección y recuperar el turno. Comprobar que el premio se aplica una sola vez y que no quedan botones o imágenes tras regresar al tablero.
