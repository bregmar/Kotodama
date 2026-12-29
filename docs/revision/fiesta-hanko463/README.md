# La casilla tiene un solo dueño

El sello de la tienda se coloca sobre la casilla actual, la anterior o la siguiente. El selector muestra el nombre del dueño si se va a sustituir. Cada marca se guarda por número de casilla, con el propietario más reciente.

- Si caes en una casilla de zorro con sello rival, pagas hasta diez fichas al propietario. Nunca se ejecuta el robo del zorro ni se consume una protección contra él. Con saldo cero conservas tus artículos. Si el sello es tuyo no pagas.
- Si entras por un peaje con sello, pagas al propietario el importe anunciado, incluso si el dado te permite continuar. No se descuentan diez fichas adicionales al detenerte allí. Si el sello es tuyo, el mapa y los cruces te permiten entrar gratis incluso sin saldo.
- El sello no desactiva otros premios del tablero. Un duelo de las últimas rondas por coincidir en una casilla sigue siendo un acontecimiento independiente.
- El golpe oculta temporalmente las fichas que ocupan esa casilla y el pórtico si lo hay. Al volver, la insignia sube por encima de los jugadores. Se conserva la visibilidad de las figuras que ya estaban ocultas. La nueva marca libera el aro, la cara y la animación de la anterior sin destruir la textura que se usa en otras casillas.

## Pruebas

`node tools/fiesta-hanko463.js` comprueba el turno del jugador, 60 estampados con tres dueños, 240 fases, cartera vacía, saldo parcial, la tarifa de entrada, los costes del mapa, la interrupción de la escena y la vuelta del robo en una casilla sin sello. `node tools/fiesta-hanko456.js` controla la liberación de los objetos. `node tools/fiesta-dado-mapa-test.js` comprueba el cruce.

Las capturas se hicieron en Chromium WebGL en Kinkaku-ji con dos fichas en la misma casilla, a 854 × 575 y 390 × 844. En el fotograma del golpe ambas fichas quedaban antes dentro del volumen de madera. Se verificaron los valores de visibilidad de los dos modelos antes y después del cambio. Las tomas verticales del resultado incluyen el resto de las mejoras de la rama de integración.

| Momento | Antes | Después |
| --- | --- | --- |
| Golpe | ![Impacto anterior](golpe-antes.jpg) | ![Casilla despejada](golpe-despues.jpg) |
| Retorno | ![Antes](vuelta-antes.jpg) | ![Después](vuelta-despues.jpg) |
| Golpe vertical | ![Antes](movil-golpe-antes.jpg) | ![Después](movil-golpe-despues.jpg) |
| Retorno vertical | ![Antes](movil-vuelta-antes.jpg) | ![Después](movil-vuelta-despues.jpg) |
