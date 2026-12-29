# Miyajima · El tesoro de la bajamar

Al volver del altar, la grulla sigue el retroceso de las olas. Surgen cinco rocas de una lengua de arena con conchas y estrellas de mar. La cámara acerca al viajero al cofre bajo el torii. La tapa se abre y la joya de jade, inspirada en el magatama, flota sobre la laca antes de cruzar el portal.

El primer regreso entrega un amparo personal ante una casilla roja. Si ya estaba en reserva, el premio pasa a ser un impulso de dos pasos para el próximo dado normal. Si ya se tienen las dos ayudas o se termina la partida, solo se muestra la joya. La visita queda registrada con la ficha, no consume lugar en la mochila y no concede monedas ni sellos extra. Cada persona puede recibir el premio una sola vez, compre o no el goshuin. Las visitas posteriores conservan la travesía en barco.

Se reutilizan el mar, la cámara, la iluminación y el personaje de cada visitante. El relieve, las rocas, el cuerpo del cofre, la tapa, el jade y sus destellos ocupan seis mallas. El modo de ahorro disminuye la cantidad de conchas. Las partidas antiguas sin número de rondas conservan el barco. Para comparar se puede desactivar la marea con `localStorage.kFzMarea='0'`.

## Camino al torii

| Vista | Antes | Después |
|---|---|---|
| Tableta | ![Barco](bajamar-antes-1180.jpg) | ![Bajamar](bajamar-despues-1180.jpg) |
| Teléfono | ![Barco](bajamar-antes-390.jpg) | ![Bajamar](bajamar-despues-390.jpg) |

## Encuentro bajo el torii

| Vista | Antes | Después |
|---|---|---|
| Tableta | ![Vuelta](cofre-antes-1180.jpg) | ![Joya](cofre-despues-1180.jpg) |
| Teléfono | ![Vuelta](cofre-antes-390.jpg) | ![Joya](cofre-despues-390.jpg) |

Las capturas se realizaron en Chromium con el tercer turno preparado. Las pruebas `node tools/fiesta-isla.js` y `node tools/fiesta-isla465.js` revisan las rutas, la recompensa al volver, el cierre, las dos fichas en fases distintas, el movimiento reducido y la liberación de recursos. En las 40 entradas y reanudaciones de la segunda prueba se liberaron 2.496 recursos y el contador de recursos pendientes volvió a cero tras cada salida. Queda medir la estabilidad en Safari con mandos y sonido.
