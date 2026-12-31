# Formas de viajar en Fiesta

El personaje conserva sus dados, trayectoria y duración por casilla. La nube gris de penalización sigue siendo común. El selector de la tele usa una toma breve de los modelos del juego. Para aislar el coste se puede volver a las nubes anteriores con kFzMonturas a 0.

## Ventajas de viaje en Apple TV

La ficha del personaje anticipa una moneda de su reserva. Cada jugador dispone de una por bloque de cinco rondas, incluidos los rivales de la computadora. Los bloques empiezan en las rondas 1, 6, 11, 16 y 21. La condición se comprueba al terminar el turno y nunca altera la tirada, el peaje ni el precio de un sello en curso.

Si no se activa antes, el jugador recibe «Reserva +1» al terminar su tercer turno del bloque, o su último turno si la partida es más corta. El resultado es una diferencia de hasta dos turnos para disponer del mismo dinero. Una partida de 25 rondas entrega cinco fichas por persona. El espejo tampoco duplica esta moneda. El campo numérico `viajeCobrado` de cada jugador impide un segundo pago al reanudar. Las partidas antiguas empiezan en el bloque actual.

| Personaje | Movimiento | Cuándo se activa |
|---|---|---|
| Raijin | Nube morada con descargas de Nube Veloz | Al sacar seis |
| Ryū | Ola con espuma | Al cruzar un puente |
| Kappa | Lluvia y ondas | Al caer en azul |
| Tengu | Remolinos oscuros | Al elegir en un cruce |
| Grulla | Plumas plegadas | Al terminar a solas en azul |
| Fénix | Estela encendida | Tras perder monedas |
| Buda | Caminata con ondas de luz y loto dorado | Al llegar a un templo |
| Geisha | Pétalos sueltos que quedan sobre el camino | Al comprar un objeto |
| Kodama | Hojas tiernas | Al tomar un desvío |
| Monje | Nube dorada | Al sacar uno |
| Kitsune | Llamas turquesa | Al usar un portal |
| Neko | Saltos cortos | Al visitar a otro jugador |
| Samurái | Paso contenido | Al disputar un duelo en su turno |
| Zumian | Pisada de sumo | Al pagar peaje |
| Inoshishi | Trote inclinado | Al recorrer al menos cinco casillas |
| Komainu A | Galope | Al adelantar a otro jugador |
| Komainu Un | Marcha de guardia | Al caer en rojo |
| Hakuryū | Vuelo con hebras de luz tras la cola | Al pasar por una estrella |

Kappa y Ryū dejan agua visible 3,8 y 4,2 segundos. Los rayos de Raijin recorren el borde durante 3 segundos. El centro queda libre. Las huellas son la firma del viajero y no perjudican a los demás. Las marcas se omiten en modo de ahorro. Para las pruebas técnicas se pueden desactivar por separado con `kFzHuellas` y `kFzVentajas` a 0.

## Comprobaciones

`tools/fiesta-huellas-tv.js` prueba las condiciones por separado, el guardado de la carga y 1 800 recorridos de longitud variable por los diez trazados. Las compras, los encuentros y las decisiones son simulados. La diferencia entre el turno medio de cobro más temprano y el más tardío pasó de 3,50 a 1,13 al adelantar la reserva y pedir que la grulla se pose a solas en azul. Falta comprobar con familias cuánto afecta a la primera compra de un sello.
