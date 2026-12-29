# Una parada para gastar, una decisión para la vuelta

En Nara y Shibuya, Tanuki ofrece dos paradas adicionales en partidas largas. En una partida de 25 rondas son la 11 y la 19. Solo participan quienes ganaron algún minijuego, tienen al menos 40 fichas y pueden conservar el coste de las galletas o del sello. Si alguien va en cabeza en solitario, tampoco recibe esa oferta. Se mantiene el dado gratuito. El doble admite empate y el triple requiere ir por detrás en sellos. La compra pasa por la misma pantalla y las mismas condiciones para personas y CPU.

Las cinco excursiones de doce casillas ahora entregan un máximo de ocho fichas por persona y viaje, por debajo de la primera plaza de un minijuego de grupo. En la meta se puede escoger entre avanzar más en el tablero y recibir fichas. La opción de fichas puede proteger de una roja tras reunir suficiente rocío, faroles o un premio alto. En caso de desventaja en sellos, puede aportar hasta dos fichas que falten para la siguiente compra, dentro del tope. Si la mochila ya está llena, el impulso aporta dos pasos al próximo dado normal. No se ofrecen beneficios para después si se está jugando la última ronda.

## Modelo de economía

Ejecutar `node tools/fiesta-economia.js --paradas`. Por cada escenario se simulan 500 partidas con cuatro rivales de igual habilidad y las mismas semillas. Se incluyen los resultados de minijuegos, tiendas, tiradas y ruleta. No se simulan todas las actividades del tablero ni las cinco excursiones, que se prueban aparte.

Porcentaje de participantes que terminan con 40 fichas o más en partidas de 25 rondas.

| Tablero | Uso del reparto | 3.2 | Con las paradas |
|---|---|---:|---:|
| Nara | Nunca | 81,00 % | 81,00 % |
| Nara | Alterno | 45,05 % | 39,10 % |
| Nara | Siempre | 17,05 % | 15,85 % |
| Shibuya | Nunca | 78,90 % | 78,90 % |
| Shibuya | Alterno | 33,80 % | 27,25 % |
| Shibuya | Siempre | 11,50 % | 10,05 % |

Sin compras voluntarias no hay cambios por las paradas. Al incluir ruleta, el punto de partida difiere de la simulación sencilla de 3.2. En el supuesto alterno, la media de sellos pasó de 2,91 a 2,93 en Nara y de 1,75 a 1,78 en Shibuya. En este último tablero quedaron dos personas de 2.000 sin sello, frente a una con el calendario anterior. Conviene contrastar en una familia qué opción eligen y si se entiende la reserva.

Pasaron `tools/fiesta-paradas466.js`, `tools/fiesta-zonas465.js`, `tools/fiesta-reparto.js`, `tools/fiesta-enlace.js` y `tools/fiesta-ventaja455.js`. Incluyen 1.080 excursiones y 8.640 turnos con guardado y consultas repetidas.

## Última elección de Nara

Vista de Chromium con la tercera etapa preparada, cuatro gotas y el mismo dado de cuatro puntos.

| Vista | Antes | Después |
|---|---|---|
| Tableta | ![Antes](antes-1180.jpg) | ![Después](despues-1180.jpg) |
| Teléfono | ![Antes](antes-390.jpg) | ![Después](despues-390.jpg) |
