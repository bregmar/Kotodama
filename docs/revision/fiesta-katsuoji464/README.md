# Las siete caras del deseo en Katsuō-ji

En la ronda posterior al primer derrumbe de la torre, abre la aldea de madera. Se puede elegir entre un cofre, un impulso hacia el templo y continuar sin pintar. Cada visita completa uno o varios ojos. Al completar siete, los darumas se inclinan y todos salen. El número de ojos se adapta a las rondas disponibles y al tamaño de la mesa.

## Del tablero a la decisión

Las imágenes de la izquierda muestran el tablero anterior en la versión 3.1, sin el nuevo secreto. Las de la derecha muestran el viaje activado. Son capturas de Chromium con estados de partida preparados y tamaños de pantalla simulados.

| Pantalla | Antes | Durante la elección |
|---|---|---|
| iPad horizontal | ![Tablero](base-1180.jpg) | ![Elección](elige-1180.jpg) |
| iPhone vertical | ![Tablero](base-390.jpg) | ![Elección](elige-390.jpg) |

[Entrada](entra.jpg) · [iPhone horizontal](elige-844.jpg) · [Resolución de la elección](fin.jpg)

## Comprobaciones

Se comprobaron 72 mesas de dos a cuatro jugadores, 207 cuadros, cierre, bolsa llena y premios de la última ronda.

Ejecutar `node tools/fiesta-secreto-katsuoji.js` y `node tools/fiesta-secretos.js`. La segunda prueba usa las secciones de tirada y guardado del juego con dados y decisiones controlados. Las capturas no miden la tasa de cuadros en iOS.

En un dispositivo físico, revisar con tacto y mando, abrir el mapa y la pausa durante la elección y recuperar el turno. Comprobar que el premio se aplica una sola vez y que no quedan botones o imágenes tras regresar al tablero.
