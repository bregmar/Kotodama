# Shibuya, prioridad para las fichas

| Prueba | v447 | Con semáforos |
| --- | --- | --- |
| Ficha quieta en el carril norte | [Horizontal](paso-antes-1180.jpg) · [Vertical](paso-antes-820.jpg) · [Móvil](paso-antes-390.jpg) | [Horizontal](paso-despues-1180.jpg) · [Vertical](paso-despues-820.jpg) · [Móvil](paso-despues-390.jpg) |
| Dos salidas del cruce central | [Horizontal](centro-antes-1180.jpg) · [Vertical](centro-antes-820.jpg) · [Móvil](centro-antes-390.jpg) | [Horizontal](centro-despues-1180.jpg) · [Vertical](centro-despues-820.jpg) · [Móvil](centro-despues-390.jpg) |
| Siguiente turno | | [Verde al este](este-despues-1180.jpg) · [Vista superior del tablero](plano-despues-1180.jpg) |

Los vehículos frenan delante de la ficha, incluso al aproximarse a la siguiente casilla. En las imágenes del carril norte se colocó deliberadamente el taxi encima de la casilla 40 para reproducir lo que puede ocurrir al abrir la partida o cambiar de posición de golpe. En ese caso el coche que ya ha invadido el espacio de la ficha queda oculto hasta despejar la zona.

En el centro, la doble flecha indica el paso libre y la doble barra indica alto. La salida verde alterna con el orden de juego y cada ronda invierte la primera luz. En reversa se aplica a las dos vías de salida opuestas. El semáforo permanece estable mientras se consulta el plano y al retomar el turno. La multitud solo puede ofrecer un trayecto por la salida abierta. Las bifurcaciones exteriores mantienen su propia elección.

## Comprobaciones

* `node tools/fiesta-cruce.js` recorre 450 turnos simulados con dos, tres y cuatro asientos durante 25 rondas en ambos sentidos. Usa el actualizador del tráfico de los 12 vehículos y comprueba 1.888 fotogramas con fichas quietas, compartiendo casilla y en desplazamiento. También comprueba CPU, renuncia, cierre, marcas, peajes y el tren.
* `node tools/fiesta-dado-mapa-test.js` comprueba la proyección de las tiradas, las tarifas y la guía de rutas.
* Capturas en Chromium con reloj controlado, calidad de render limitada y audio desactivado. En ambas versiones se cerró el tablero sin errores en consola y con los contadores de geometrías y texturas a cero. Queda pendiente jugar en Safari de iPad físico con mando y sonido.
