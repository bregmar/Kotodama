# Ginkaku-ji, el jardín de plata

En la primera compra del templo el color se retira desde el jugador. El tablero conserva los precios, la dirección, los minijuegos y las reglas normales. Lo que cambia es el valor de visitar un tramo nuevo. Tanuki explica el incentivo antes de salir.

- El jardín tiene 23 zonas invisibles con varias casillas cercanas. Se puntúa una vez por zona y ciclo, también al llegar por portal. Un salto pinta el destino. Al intercambiar posiciones puntúa quien usó el artículo.
- Después de 15 zonas, las ocho más difíciles recuperan el color en dos oleadas de cuatro sin sumar puntos. El premio es un goshuin por líder con puntos. Una compra durante el ciclo no reinicia la cuenta. Un premio tampoco.
- El último jardín que quede a medias se liquida después del último minijuego y antes de los premios generales. Quien pinta cero zonas no recibe un sello. El guardado conserva el reparto.

## Comparación visual

Chromium WebGL con el reloj de la oleada controlado. En `antes15`, `plata15`, `despues15` y `pincel15` se ve el mismo punto del tablero a 934 × 648 antes, durante el apagado, en gris y al colorear la primera zona. En `movil15` se comprueba la posición del marcador a 390 × 844 debajo de los jugadores. `acuarela` muestra diez regiones en modo de ahorro en una toma anterior de desarrollo, cuando el contador aún indicaba las 23 zonas totales. En la entrega final el contador indica la meta de 15.

## Comprobaciones

`node tools/fiesta-color463.js` ejecuta los estados de juego y la simulación. `node tools/probar-fiesta-pigmento.js` verifica las capas, el cambio de escena y la liberación. El marcador conserva el color. En la escena de prueba se mantuvieron 551 geometrías y 53 texturas, sin crear un segundo mundo 3D. Al terminar se retiraron la capa y el marcador y el número de actualizaciones bajó de 65 a las 64 iniciales. Falta la comprobación de Safari y del sonido en dispositivo.
