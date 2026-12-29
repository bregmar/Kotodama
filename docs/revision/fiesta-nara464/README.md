# A la altura del rocío en Nara

Entre todos entregad tres galletas. En la siguiente ronda el grupo se encoge y juega entre las raíces durante tres rondas o hasta el final. La posición del parque, las galletas que aún se llevan, la reversa pendiente y los objetos se conservan. El dado mueve al escarabajo o permite recoger rocío. Se muestra el premio del último salto antes de elegir.

## Del tablero a la decisión

Las imágenes de la izquierda muestran el tablero anterior en la versión 3.1, sin el nuevo secreto. Las de la derecha muestran el viaje activado. Son capturas de Chromium con estados de partida preparados y tamaños de pantalla simulados.

| Pantalla | Antes | Durante la elección |
|---|---|---|
| iPad horizontal | ![Tablero](base-1180.jpg) | ![Elección](elige-1180.jpg) |
| iPhone vertical | ![Tablero](base-390.jpg) | ![Elección](elige-390.jpg) |

[Entrada](entra.jpg) · [iPhone horizontal](elige-844.jpg) · [Resolución de la elección](fin.jpg)

## Comprobaciones

Se probaron 5.652 recorridos y 441 cuadros. El director compartido conserva los datos en el guardado normal y libera el lienzo al salir. Con `localStorage.kFzSecretos="0"` se puede desactivar.

Ejecutar `node tools/fiesta-secreto-nara.js` y `node tools/fiesta-secretos.js`. La segunda prueba usa las secciones de tirada y guardado del juego con dados y decisiones controlados. Las capturas no miden la tasa de cuadros en iOS.

En un dispositivo físico, revisar con tacto y mando, abrir el mapa y la pausa durante la elección y recuperar el turno. Comprobar que el premio se aplica una sola vez y que no quedan botones o imágenes tras regresar al tablero.
