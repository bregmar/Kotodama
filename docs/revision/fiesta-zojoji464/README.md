# El invierno de las mil bufandas en Zōjō-ji

Al abrigar tres jizō distintos, la próxima ronda descubre el trineo. Elegid entre sumar pasos o entregar bufandas para obtener fichas y más impulso en la siguiente bajada. Las entregas de todos visten la carpa que sobrevuela la Torre de Tokio en la última bajada. Dura hasta tres rondas.

## Del tablero a la decisión

Las imágenes de la izquierda muestran el tablero anterior en la versión 3.1, sin el nuevo secreto. Las de la derecha muestran el viaje activado. Son capturas de Chromium con estados de partida preparados y tamaños de pantalla simulados.

| Pantalla | Antes | Durante la elección |
|---|---|---|
| iPad horizontal | ![Tablero](base-1180.jpg) | ![Elección](elige-1180.jpg) |
| iPhone vertical | ![Tablero](base-390.jpg) | ![Elección](elige-390.jpg) |

[Entrada](entra.jpg) · [iPhone horizontal](elige-844.jpg) · [Resolución de la elección](fin.jpg)

## Comprobaciones

Se comprobaron las 4.096 secuencias de entregas con cuatro jugadores, 49.152 decisiones, 12 turnos con reanudación y 84 cuadros en dos calidades.

Ejecutar `node tools/fiesta-secreto-jizo.js` y `node tools/fiesta-secretos.js`. La segunda prueba usa las secciones de tirada y guardado del juego con dados y decisiones controlados. Las capturas no miden la tasa de cuadros en iOS.

En un dispositivo físico, revisar con tacto y mando, abrir el mapa y la pausa durante la elección y recuperar el turno. Comprobar que el premio se aplica una sola vez y que no quedan botones o imágenes tras regresar al tablero.
